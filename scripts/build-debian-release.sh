#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd -- "$(dirname -- "$BASH_SOURCE")/.." && pwd)"
cd "$ROOT"

fail() {
  printf '[Aura Player] Debian release build failed: %s\n' "$*" >&2
  exit 1
}

if [[ "$(uname -s)" != "Linux" || "$(uname -m)" != "x86_64" ]]; then
  fail 'Build the Debian x86_64 package on Linux x86_64.'
fi
if [[ ! -f /etc/os-release || ! -f /etc/debian_version ]]; then
  fail 'This release profile must be built on Debian 13 (Trixie).'
fi
. /etc/os-release
if [[ "$ID" != "debian" || "$VERSION_CODENAME" != "trixie" ]]; then
  fail "Expected Debian 13 (Trixie), detected ID=$ID CODENAME=$VERSION_CODENAME."
fi

for command in node npm cmake c++ pkg-config dpkg-deb desktop-file-validate ldd ldconfig dpkg-query; do
  command -v "$command" >/dev/null 2>&1 || fail "Missing build tool: $command"
done

printf '\n[Aura Player] Debian 13 native release pipeline\n'
printf '  Node: %s\n' "$(node --version)"
printf '  npm:  %s\n' "$(npm --version)"
printf '  libmpv: %s\n' "$(pkg-config --modversion mpv 2>/dev/null || echo missing)"
printf '  FFmpeg: %s\n' "$(pkg-config --modversion libavcodec 2>/dev/null || echo missing)"

npm ci --no-audit --no-fund
npm test

node scripts/build-native-engine.cjs
node scripts/codec-diagnostics.cjs
node scripts/collect-debian-native-licenses.cjs
node scripts/build-debian-deb.cjs

printf '\n[Aura Player] Debian release artifacts:\n'
find release -maxdepth 1 -type f -name '*.deb' -printf '  %f (%s bytes)\n'
