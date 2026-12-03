#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_ROOT="${AURA_MPV_BUILD_DIR:-${TMPDIR:-/tmp}/aura-player-mpv-build}"
BUILD_JOBS="${AURA_BUILD_JOBS:-2}"
APP_VERSION="$(node -p "require('./package.json').version")"

fail() {
  printf '[Aura Player] Fedora build failed: %s\n' "$*" >&2
  exit 1
}

if [[ "$(uname -s)" != "Linux" || ! -f /etc/fedora-release ]]; then
  fail "This release target must be built on Fedora Linux."
fi

for command in git meson ninja cmake pkg-config make gcc g++ yasm nasm; do
  command -v "$command" >/dev/null 2>&1 || fail "Missing build tool: $command"
done

printf '\n[Aura Player] Building pinned LGPL libmpv + FFmpeg stack for Fedora x86_64.\n'
printf '[Aura Player] This is a source build; it does not use Fedora ffmpeg-free/mpv-devel.\n'

rm -rf "$BUILD_ROOT"
mkdir -p "$(dirname "$BUILD_ROOT")"
git clone --filter=blob:none https://github.com/mpv-player/mpv-build.git "$BUILD_ROOT"
git -C "$BUILD_ROOT" checkout --detach 9443097290e82008f26f1597590926c63e7ae053

git clone --depth 1 --branch v0.42.0 https://github.com/mpv-player/mpv.git "$BUILD_ROOT/mpv"
git clone --depth 1 --branch n9.0.2 https://github.com/FFmpeg/FFmpeg.git "$BUILD_ROOT/ffmpeg"
git clone --depth 1 --branch v7.387.0 https://github.com/haasn/libplacebo.git "$BUILD_ROOT/libplacebo"
git clone --filter=blob:none https://github.com/libass/libass.git "$BUILD_ROOT/libass"
git -C "$BUILD_ROOT/libass" checkout --detach 841c52561c39df6767e3948efa8e5307efb11f1f

# Several upstream projects keep required build helpers (for example glad)
# in pinned Git submodules. Initialize every pinned submodule before Meson.
for component in mpv ffmpeg libplacebo libass; do
  printf '[Aura Player] Initializing %s submodules...\n' "$component"
  git -C "$BUILD_ROOT/$component" submodule update --init --recursive
done

cd "$BUILD_ROOT"

# mpv-build's defaults enable FFmpeg GPL code and static FFmpeg. Override those
# options: FFmpeg remains LGPL, shared, replaceable, and included in the RPM.
cat > ffmpeg_options <<'EOF'
--disable-gpl
--disable-nonfree
--enable-shared
--disable-static
--enable-gnutls
EOF

# libmpv is built as the LGPL variant. Aura consumes its render API through
# the native helper; a standalone mpv command-line player is not required.
cat > mpv_options <<'EOF'
-Dprefix=/usr/local
-Dlibdir=lib64
-Dlibmpv=true
-Dcplayer=false
-Dgpl=false
-Dbuild-date=false
-Dmanpage-build=disabled
-Dhtml-build=disabled
-Dgl=enabled
-Dplain-gl=enabled
-Dwayland=enabled
-Dx11=disabled
-Dvaapi=enabled
-Dpipewire=enabled
-Dpulse=enabled
EOF

printf '[Aura Player] Source revisions:\n'
for component in mpv ffmpeg libplacebo libass; do
  printf '  %s %s\n' "$component" "$(git -C "$BUILD_ROOT/$component" rev-parse HEAD)"
done

./build "-j$BUILD_JOBS"

FFMPEG_CONFIG="$BUILD_ROOT/ffmpeg_build/ffbuild/config.mak"
[[ -s "$FFMPEG_CONFIG" ]] || fail "FFmpeg config.mak was not generated."
for option in CONFIG_GPL=no CONFIG_NONFREE=no CONFIG_SHARED=yes CONFIG_STATIC=no; do
  grep -qx "$option" "$FFMPEG_CONFIG" || fail "FFmpeg licensing/linkage check failed: expected $option"
done

if [[ "$(id -u)" -eq 0 ]]; then
  ./install
  ldconfig
else
  command -v sudo >/dev/null 2>&1 || fail "Install libmpv to /usr/local requires root or sudo."
  sudo ./install
  sudo ldconfig
fi

export PKG_CONFIG_PATH="/usr/local/lib64/pkgconfig:/usr/local/lib/pkgconfig:$BUILD_ROOT/build_libs/lib/pkgconfig${PKG_CONFIG_PATH:+:$PKG_CONFIG_PATH}"
export LD_LIBRARY_PATH="/usr/local/lib64:$BUILD_ROOT/build_libs/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"

pkg-config --exists mpv sdl2 gl || fail "The newly built libmpv, SDL2 or OpenGL pkg-config metadata is unavailable."
printf '[Aura Player] libmpv version: '
pkg-config --modversion mpv
printf '[Aura Player] FFmpeg libavcodec version: '
pkg-config --modversion libavcodec

MPV_LIBDIR="$(pkg-config --variable=libdir mpv)"
MPV_LIBRARY="$MPV_LIBDIR/libmpv.so"
[[ -e "$MPV_LIBRARY" ]] || fail "The installed libmpv shared library was not found: $MPV_LIBRARY"
ldd "$MPV_LIBRARY" | tee "$BUILD_ROOT/libmpv-ldd.txt"
if grep -q 'not found' "$BUILD_ROOT/libmpv-ldd.txt"; then
  fail "The new libmpv has unresolved shared libraries."
fi

cd "$ROOT"
npm run native:build
npm run codec:diagnose

# Keep upstream LGPL notices with the installed application, not only in the
# source tree. The exact source trees are also shipped in a matching archive.
LICENSE_DIR="$ROOT/native/dist/licenses"
mkdir -p "$LICENSE_DIR/mpv" "$LICENSE_DIR/ffmpeg" "$LICENSE_DIR/libass" "$LICENSE_DIR/libplacebo"
install -m 0644 "$BUILD_ROOT/mpv/LICENSE.LGPL" "$LICENSE_DIR/mpv/LICENSE.LGPL"
install -m 0644 "$BUILD_ROOT/ffmpeg/COPYING.LGPLv2.1" "$LICENSE_DIR/ffmpeg/COPYING.LGPLv2.1"
install -m 0644 "$BUILD_ROOT/ffmpeg/LICENSE.md" "$LICENSE_DIR/ffmpeg/LICENSE.md"
install -m 0644 "$BUILD_ROOT/libass/COPYING" "$LICENSE_DIR/libass/COPYING"
install -m 0644 "$BUILD_ROOT/libplacebo/LICENSE" "$LICENSE_DIR/libplacebo/LICENSE"

cat > "$LICENSE_DIR/BUILD-MANIFEST.txt" <<EOF
Aura Player $APP_VERSION Fedora x86_64 native playback stack
mpv-build: 9443097290e82008f26f1597590926c63e7ae053
mpv: $(git -C "$BUILD_ROOT/mpv" rev-parse HEAD)
FFmpeg: $(git -C "$BUILD_ROOT/ffmpeg" rev-parse HEAD)
libplacebo: $(git -C "$BUILD_ROOT/libplacebo" rev-parse HEAD)
libass: $(git -C "$BUILD_ROOT/libass" rev-parse HEAD)
FFmpeg configure policy: --disable-gpl --disable-nonfree --enable-shared --disable-static --enable-gnutls
mpv Meson policy: -Dgpl=false -Dlibmpv=true -Dcplayer=false
FFmpeg config verified: CONFIG_GPL=no CONFIG_NONFREE=no CONFIG_SHARED=yes CONFIG_STATIC=no
EOF

mkdir -p "$ROOT/release"
SOURCE_TREE="$BUILD_ROOT/source-offer"
rm -rf "$SOURCE_TREE"
mkdir -p "$SOURCE_TREE"
for component in mpv ffmpeg libplacebo libass; do
  mkdir -p "$SOURCE_TREE/$component"
  tar -C "$BUILD_ROOT/$component" \
    --exclude=.git \
    --exclude=build \
    -cf - . | tar -C "$SOURCE_TREE/$component" -xf -
done
mkdir -p "$SOURCE_TREE/mpv-build"
cp -a "$BUILD_ROOT/README.rst" "$BUILD_ROOT/build" "$BUILD_ROOT/install" "$BUILD_ROOT/update" "$BUILD_ROOT/clean" "$BUILD_ROOT/uninstall" "$BUILD_ROOT/scripts" "$SOURCE_TREE/mpv-build/"
cp -a "$BUILD_ROOT"/use-* "$SOURCE_TREE/mpv-build/"
cp "$BUILD_ROOT/ffmpeg_options" "$BUILD_ROOT/mpv_options" "$SOURCE_TREE/mpv-build/"
cp "$LICENSE_DIR/BUILD-MANIFEST.txt" "$SOURCE_TREE/BUILD-MANIFEST.txt"
cp "$ROOT/scripts/build-fedora-release.sh" "$SOURCE_TREE/build-fedora-release.sh"

SOURCE_ARCHIVE="$ROOT/release/Aura-Player-Fedora-$APP_VERSION-Source.tar.xz"
tar -C "$BUILD_ROOT" -cf - source-offer | xz -T0 -6 > "$SOURCE_ARCHIVE"
rm -rf "$SOURCE_TREE"

node "$ROOT/scripts/build-fedora-rpm.cjs"

printf '\n[Aura Player] Fedora RPM and matching LGPL source archive:\n'
find "$ROOT/release" -maxdepth 1 -type f \( -name '*.rpm' -o -name '*-Source.tar.xz' \) -printf '  %f (%s bytes)\n'
