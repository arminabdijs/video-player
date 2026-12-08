#define WIN32_LEAN_AND_MEAN
#define NOMINMAX

#include <windows.h>
#include <mpv/client.h>

#include <cstdlib>
#include <cstring>
#include <utility>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>
#include <algorithm>

namespace {

void checkpoint(const std::string &message) {
  std::cerr << message << std::endl;
  const char *logPath = std::getenv("AURA_CODEC_PROBE_LOG");
  if (logPath && *logPath) {
    std::ofstream log(logPath, std::ios::out | std::ios::app);
    if (log) {
      log << message << '\n';
      log.flush();
    }
  }
}

std::string win32Error(DWORD code) {
  LPSTR buffer = nullptr;
  const DWORD size = FormatMessageA(
    FORMAT_MESSAGE_ALLOCATE_BUFFER | FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
    nullptr, code, MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT),
    reinterpret_cast<LPSTR>(&buffer), 0, nullptr
  );
  std::string message = size && buffer ? buffer : "Unknown Win32 error";
  if (buffer) LocalFree(buffer);
  return message;
}

template <typename T>
T loadSymbol(HMODULE library, const char *name) {
  auto symbol = reinterpret_cast<T>(GetProcAddress(library, name));
  if (!symbol) {
    throw std::runtime_error(std::string("Missing libmpv export ") + name + ": " + win32Error(GetLastError()));
  }
  return symbol;
}

std::string jsonEscape(const std::string &value) {
  std::ostringstream output;
  for (unsigned char ch : value) {
    switch (ch) {
      case '"': output << "\\\""; break;
      case '\\': output << "\\\\"; break;
      case '\b': output << "\\b"; break;
      case '\f': output << "\\f"; break;
      case '\n': output << "\\n"; break;
      case '\r': output << "\\r"; break;
      case '\t': output << "\\t"; break;
      default:
        if (ch < 0x20) {
          const char *hex = "0123456789abcdef";
          output << "\\u00" << hex[(ch >> 4) & 0x0f] << hex[ch & 0x0f];
        } else {
          output << static_cast<char>(ch);
        }
    }
  }
  return output.str();
}

std::string nodeString(const mpv_node &node) {
  if (node.format == MPV_FORMAT_STRING && node.u.string) return node.u.string;
  if (node.format == MPV_FORMAT_FLAG) return node.u.flag ? "yes" : "no";
  if (node.format == MPV_FORMAT_INT64) return std::to_string(node.u.int64);
  if (node.format == MPV_FORMAT_DOUBLE) return std::to_string(node.u.double_);
  return {};
}

using CreateFn = mpv_handle *(*)();
using SetOptionStringFn = int (*)(mpv_handle *, const char *, const char *);
using InitializeFn = int (*)(mpv_handle *);
using GetPropertyFn = int (*)(mpv_handle *, const char *, mpv_format, void *);
using FreeNodeContentsFn = void (*)(mpv_node *);
using TerminateDestroyFn = void (*)(mpv_handle *);
using ErrorStringFn = const char *(*)(int);

int runProbe() {
  const char *runtimeDirectory = std::getenv("AURA_MPV_RUNTIME_DIR");
  if (!runtimeDirectory || !*runtimeDirectory) {
    throw std::runtime_error("AURA_MPV_RUNTIME_DIR is not set.");
  }

  SetDllDirectoryA(runtimeDirectory);
  const std::string libraryPath = std::string(runtimeDirectory) + "\\libmpv-2.dll";
  checkpoint("[codec-probe] entered standalone probe main");
  checkpoint("[codec-probe] loading libmpv from " + libraryPath);

  HMODULE library = LoadLibraryA(libraryPath.c_str());
  if (!library) {
    throw std::runtime_error("LoadLibrary(libmpv-2.dll) failed: " + win32Error(GetLastError()));
  }
  checkpoint("[codec-probe] libmpv DLL loaded");

  const auto create = loadSymbol<CreateFn>(library, "mpv_create");
  const auto setOptionString = loadSymbol<SetOptionStringFn>(library, "mpv_set_option_string");
  const auto initialize = loadSymbol<InitializeFn>(library, "mpv_initialize");
  const auto getProperty = loadSymbol<GetPropertyFn>(library, "mpv_get_property");
  const auto freeNodeContents = loadSymbol<FreeNodeContentsFn>(library, "mpv_free_node_contents");
  const auto terminateDestroy = loadSymbol<TerminateDestroyFn>(library, "mpv_terminate_destroy");
  const auto errorString = loadSymbol<ErrorStringFn>(library, "mpv_error_string");

  checkpoint("[codec-probe] creating libmpv handle");
  mpv_handle *mpv = create();
  if (!mpv) {
    FreeLibrary(library);
    throw std::runtime_error("mpv_create returned a null handle.");
  }

  const auto setOption = [&](const char *name, const char *value) {
    checkpoint(std::string("[codec-probe] setting option: ") + name);
    const int status = setOptionString(mpv, name, value);
    if (status < 0) {
      throw std::runtime_error(std::string("Could not set codec probe option ") + name + ": " + errorString(status));
    }
    checkpoint(std::string("[codec-probe] accepted option: ") + name);
  };

  setOption("config", "no");
  setOption("ao", "null");
  setOption("vo", "null");
  setOption("audio-display", "no");
  setOption("terminal", "no");
  setOption("input-default-bindings", "no");
  setOption("osc", "no");
  setOption("load-scripts", "no");
  setOption("force-window", "no");
  setOption("hwdec", "no");

  checkpoint("[codec-probe] calling mpv_initialize");
  const int initialized = initialize(mpv);
  checkpoint(std::string("[codec-probe] mpv_initialize returned ") + std::to_string(initialized));
  if (initialized < 0) {
    const std::string message = errorString(initialized);
    terminateDestroy(mpv);
    FreeLibrary(library);
    throw std::runtime_error("mpv_initialize failed: " + message);
  }

  checkpoint("[codec-probe] querying decoder-list");
  mpv_node result{};
  const int propertyResult = getProperty(mpv, "decoder-list", MPV_FORMAT_NODE, &result);
  if (propertyResult < 0 || result.format != MPV_FORMAT_NODE_ARRAY || !result.u.list) {
    freeNodeContents(&result);
    terminateDestroy(mpv);
    FreeLibrary(library);
    throw std::runtime_error("libmpv did not expose decoder-list; codec availability cannot be diagnosed.");
  }

  struct Decoder {
    std::string codec;
    std::string driver;
    std::string description;
  };
  std::vector<Decoder> decoders;
  const mpv_node_list *list = result.u.list;
  checkpoint(std::string("[codec-probe] decoder-list contains ") + std::to_string(list->num) + " entries");

  for (int index = 0; index < list->num; ++index) {
    const mpv_node &entry = list->values[index];
    if (entry.format != MPV_FORMAT_NODE_MAP || !entry.u.list) continue;
    Decoder decoder;
    for (int field = 0; field < entry.u.list->num; ++field) {
      const char *key = entry.u.list->keys[field];
      if (!key) continue;
      const std::string value = nodeString(entry.u.list->values[field]);
      if (std::strcmp(key, "codec") == 0) decoder.codec = value;
      else if (std::strcmp(key, "driver") == 0) decoder.driver = value;
      else if (std::strcmp(key, "description") == 0) decoder.description = value;
    }
    if (!decoder.codec.empty()) decoders.push_back(std::move(decoder));
  }

  const std::vector<std::string> required = {
    "h264", "hevc", "av1", "vp8", "vp9", "mpeg1video", "mpeg2video", "mpeg4",
    "vc1", "wmv1", "wmv2", "wmv3", "mjpeg", "prores", "dnxhd", "ffv1", "huffyuv", "theora", "dvvideo",
    "aac", "mp3", "ac3", "eac3", "truehd", "mlp", "flac", "opus", "vorbis", "alac",
    "ape", "wavpack", "wmav1", "wmav2", "pcm_s16le", "pcm_s24le"
  const std::vector<std::string> optional = { "dca" };
  };
  std::vector<std::string> missing;
  for (const auto &codec : required) {
    const bool found = std::any_of(decoders.begin(), decoders.end(), [&](const Decoder &decoder) {
      return decoder.codec == codec;
    });
    if (!found) missing.push_back(codec);
  }

  std::cout << "{\"decoders\":[";
  for (std::size_t index = 0; index < decoders.size(); ++index) {
    if (index) std::cout << ',';
    const auto &decoder = decoders[index];
    std::cout << "{\"codec\":\"" << jsonEscape(decoder.codec)
              << "\",\"driver\":\"" << jsonEscape(decoder.driver)
              << "\",\"description\":\"" << jsonEscape(decoder.description) << "\"}";
  }
  std::vector<std::string> missingOptional;
  for (const auto &codec : optional) {
    const bool found = std::any_of(decoders.begin(), decoders.end(), [&](const Decoder &decoder) {
      return decoder.codec == codec || (codec == "dca" && (decoder.codec == "dts" || decoder.driver == "dts" || decoder.driver == "dca"));
    });
    if (!found) missingOptional.push_back(codec);
  }
  std::cout << "],\"optionalCodecs\":[";
  for (std::size_t index = 0; index < optional.size(); ++index) {
    if (index) std::cout << ',';
    std::cout << '"' << jsonEscape(optional[index]) << '"';
  }
  std::cout << "],\"missingOptional\":[";
  for (std::size_t index = 0; index < missingOptional.size(); ++index) {
    if (index) std::cout << ',';
    std::cout << '"' << jsonEscape(missingOptional[index]) << '"';
  }
  std::cout << "],\"missingRequired\":[";
  for (std::size_t index = 0; index < missing.size(); ++index) {
    if (index) std::cout << ',';
    std::cout << '"' << jsonEscape(missing[index]) << '"';
  }
  std::cout << "]}\\n";

  freeNodeContents(&result);
  terminateDestroy(mpv);
  FreeLibrary(library);
  checkpoint("[codec-probe] codec inventory completed");
  return missing.empty() ? 0 : 3;
}

} // namespace

int main(int argc, char **argv) {
  try {
    if (argc != 2 || (std::string(argv[1]) != "--verify-required-codecs" && std::string(argv[1]) != "--diagnose-codecs")) {
      throw std::runtime_error("Usage: aura-mpv-codec-probe.exe --verify-required-codecs|--diagnose-codecs");
    }
    return runProbe();
  } catch (const std::exception &error) {
    checkpoint(std::string("[codec-probe] ERROR: ") + error.what());
    std::cerr << error.what() << std::endl;
    return 1;
  }
}
