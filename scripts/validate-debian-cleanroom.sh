#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd -- "$(dirname -- "\${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

fail() {
  printf '[Aura Player] Clean Debian installer validation failed: %s\n' "$*" >&2
  exit 1
}

if [[ ! -f /etc/os-release ]]; then fail '/etc/os-release is missing.'; fi
. /etc/os-release
[[ "$ID" == debian && "$VERSION_ID" == 13 && "$VERSION_CODENAME" == trixie ]] ||
  fail "Expected Debian 13 Trixie; got ID=$ID VERSION_ID=$VERSION_ID CODENAME=\${VERSION_CODENAME:-unknown}."
[[ "$(dpkg --print-architecture)" == amd64 ]] || fail 'The package must be validated on amd64.'

DEB_FILE="\${1:-}"
if [[ -z "$DEB_FILE" ]]; then
  mapfile -t CANDIDATES < <(find release -maxdepth 1 -type f -name '*.deb' -print)
  [[ "\${#CANDIDATES[@]}" -eq 1 ]] || fail "Expected exactly one DEB in release/, found \${#CANDIDATES[@]}."
  DEB_FILE="\${CANDIDATES[0]}"
fi
[[ -f "$DEB_FILE" ]] || fail "Installer file does not exist: $DEB_FILE"
DEB_FILE="$(realpath "$DEB_FILE")"

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y --no-install-recommends \
  ca-certificates desktop-file-utils ffmpeg libgl1-mesa-dri \
  python3 xauth xvfb

PACKAGE="$(dpkg-deb -f "$DEB_FILE" Package)"
VERSION="$(dpkg-deb -f "$DEB_FILE" Version)"
ARCH="$(dpkg-deb -f "$DEB_FILE" Architecture)"
DEPENDS="$(dpkg-deb -f "$DEB_FILE" Depends)"
EXPECTED_VERSION="$(python3 -c 'import json; print(json.load(open("package.json", encoding="utf-8"))["version"])')"

[[ "$PACKAGE" == aura-material-video-player-pro ]] || fail "Unexpected package name: $PACKAGE"
[[ "$VERSION" == "$EXPECTED_VERSION" ]] || fail "Package version $VERSION does not match package.json $EXPECTED_VERSION."
[[ "$ARCH" == amd64 ]] || fail "Unexpected package architecture: $ARCH"
[[ -n "$DEPENDS" ]] || fail 'The DEB has no runtime Depends field.'

printf '[Aura Player] Installing %s %s (%s) with APT-resolved dependencies.\n' "$PACKAGE" "$VERSION" "$ARCH"
apt-get install -y --no-install-recommends "$DEB_FILE"
[[ "$(dpkg-query -W -f='\${Status}' "$PACKAGE")" == 'install ok installed' ]] ||
  fail 'APT did not leave the application in the installed state.'
[[ "$(dpkg-query -W -f='\${Version}' "$PACKAGE")" == "$VERSION" ]] ||
  fail 'Installed package version differs from the DEB metadata.'

APP_ROOT='/opt/Aura Player'
APP="$APP_ROOT/aura-material-video-player-pro"
NATIVE="$APP_ROOT/resources/native"
HELPER="$NATIVE/aura-mpv-frame-host"
DESKTOP='/usr/share/applications/info.arminabdi.aura-player.desktop'
ICON='/usr/share/icons/hicolor/512x512/apps/aura-material-video-player-pro.png'

for path in "$APP" "$APP_ROOT/resources/app.asar" "$HELPER" \
  "$NATIVE/runtime-manifest.json" "$NATIVE/codec-inventory.json" \
  "$NATIVE/RUNTIME-LIBRARIES.txt" "$NATIVE/licenses/debian/BUILD-MANIFEST.txt" \
  "$DESKTOP" "$ICON"; do
  [[ -e "$path" ]] || fail "Installed package is missing required file: $path"
done
[[ -x "$APP" ]] || fail 'Installed Electron application is not executable.'
[[ -x "$HELPER" ]] || fail 'Installed native MPV helper is not executable.'
desktop-file-validate "$DESKTOP"
grep -q '^MimeType=' "$DESKTOP" || fail 'Desktop entry does not register media MIME types.'

python3 - "$NATIVE" "$ICON" <<'PY'
import hashlib
import json
import os
import struct
import sys

native, icon = sys.argv[1:]
manifest_path = os.path.join(native, "runtime-manifest.json")
with open(manifest_path, encoding="utf-8") as stream:
    manifest = json.load(stream)
assert manifest.get("platform") == "linux", manifest
assert manifest.get("arch") == "x64", manifest
files = manifest.get("files")
assert isinstance(files, list) and files, manifest
for item in files:
    relative = item.get("file", "")
    assert relative and not os.path.isabs(relative) and ".." not in relative.split("/"), item
    full = os.path.join(native, relative)
    assert os.path.isfile(full), f"Missing bundled runtime file: {relative}"
    data = open(full, "rb").read()
    assert len(data) == item.get("size"), f"Size mismatch: {relative}"
    assert hashlib.sha256(data).hexdigest() == item.get("sha256"), f"SHA-256 mismatch: {relative}"
codec_path = os.path.join(native, "codec-inventory.json")
with open(codec_path, encoding="utf-8") as stream:
    codecs = json.load(stream)
assert isinstance(codecs.get("decoders"), list) and codecs["decoders"], codecs
assert codecs.get("missingRequired") == [], codecs.get("missingRequired")
with open(icon, "rb") as stream:
    png = stream.read()
assert png[:8] == b"\x89PNG\r\n\x1a\n", "Application icon is not PNG."
width, height = struct.unpack(">II", png[16:24])
assert width == 512 and height == 512, (width, height)
print(f"Verified {len(files)} bundled runtime files and {len(codecs['decoders'])} decoder entries; icon is {width}x{height}.")
PY

LD_LIBRARY_PATH="$NATIVE/lib" ldd "$HELPER" > /tmp/aura-native-ldd.txt
if grep -q 'not found' /tmp/aura-native-ldd.txt; then
  cat /tmp/aura-native-ldd.txt >&2
  fail 'Native helper has unresolved shared-library dependencies.'
fi

if ! LD_LIBRARY_PATH="$NATIVE/lib" "$HELPER" --verify-required-codecs > /tmp/aura-codecs-verify.json; then
  cat /tmp/aura-codecs-verify.json >&2 || true
  fail 'The bundled MPV/FFmpeg runtime failed its required-codec check.'
fi
python3 - <<'PY'
import json
with open("/tmp/aura-codecs-verify.json", encoding="utf-8") as stream:
    report = json.load(stream)
assert isinstance(report.get("missingRequired"), list), report
assert not report["missingRequired"], report
print("Required audio/video codec verification passed.")
PY

ffmpeg -hide_banner -loglevel error \
  -f lavfi -i testsrc=size=320x180:rate=25 \
  -f lavfi -i sine=frequency=1000:sample_rate=48000 \
  -t 2 -c:v mpeg4 -pix_fmt yuv420p -c:a aac -b:a 96k \
  -shortest -y /tmp/aura-debian-smoke.mp4

set +e
LIBGL_ALWAYS_SOFTWARE=1 LD_LIBRARY_PATH="$NATIVE/lib" \
  xvfb-run -a -s '-screen 0 1280x720x24' "$HELPER" \
  --thumbnail --file /tmp/aura-debian-smoke.mp4 --start 1 --width 320 --height 180 \
  > /tmp/aura-thumbnail.rgba 2> /tmp/aura-thumbnail.log
thumbnail_status=$?
set -e
if [[ "$thumbnail_status" -ne 0 ]]; then
  cat /tmp/aura-thumbnail.log >&2
  fail "Native thumbnail decoder exited with code $thumbnail_status."
fi
python3 - <<'PY'
import struct
path = "/tmp/aura-thumbnail.rgba"
data = open(path, "rb").read()
assert len(data) >= 24, "Native thumbnail helper returned no image data."
magic, width, height, stride, pixel_bytes, sequence = struct.unpack_from("<6I", data)
assert magic == 0x41525541, hex(magic)
assert (width, height) == (320, 180), (width, height)
assert stride == width * 4, (stride, width)
assert pixel_bytes == stride * height, (stride, height)
assert len(data) == 24 + pixel_bytes, (len(data), pixel_bytes)
print(f"Native thumbnail smoke test passed: {width}x{height}, {len(data)} bytes.")
PY

# A timeout exit (124) proves the installed GUI stayed alive for the full window.
set +e
timeout --signal=TERM --kill-after=4s 12s xvfb-run -a \
  env LIBGL_ALWAYS_SOFTWARE=1 "$APP" --no-sandbox --disable-dev-shm-usage \
  > /tmp/aura-app-launch.log 2>&1
app_status=$?
set -e
if [[ "$app_status" -ne 124 ]]; then
  cat /tmp/aura-app-launch.log >&2
  fail "Installed GUI did not remain running for 12 seconds (exit $app_status)."
fi
printf '[Aura Player] Installed Electron GUI remained alive under Xvfb.\n'

apt-get install -y --no-install-recommends "$DEB_FILE"
apt-get purge -y "$PACKAGE"
[[ ! -e "$APP_ROOT" ]] || fail 'Application files remain under /opt after package purge.'
[[ ! -e "$DESKTOP" ]] || fail 'Desktop launcher remains after package purge.'

printf '\n[Aura Player] CLEAN DEBIAN 13 INSTALLER VALIDATION PASSED\n'
printf '  Package: %s\n  Version: %s\n  Architecture: %s\n' "$PACKAGE" "$VERSION" "$ARCH"
printf '  Runtime dependencies: APT-resolved from the DEB Depends field\n'
printf '  Native libraries/codecs: bundled and hash-verified\n'
printf '  Thumbnail decoding: passed (320x180)\n'
printf '  GUI startup: passed (12-second Xvfb session)\n'
printf '  Reinstall/purge lifecycle: passed\n'
