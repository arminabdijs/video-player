# Third-party notices — Aura Player 2.5.27

Aura Player packages third-party runtime components. The individual license and copyright texts for bundled Linux native libraries are installed under `resources/native/licenses/debian/`. Windows SDK notices are retained under `resources/native/licenses/` when supplied by the upstream SDK.

## Debian 13 (Trixie) native playback stack

- **libmpv / mpv** — Debian 13's libmpv 0.40.0 client library, dynamically linked into the native render host and bundled with its runtime dependencies. Project: https://github.com/mpv-player/mpv.
- **FFmpeg** — Debian 13 FFmpeg 7.1.5 libraries. The build installs the `libavcodec-extra` metapackage so the extra codec-enabled FFmpeg variant is selected. Project: https://ffmpeg.org/.
- **SDL2** — Debian 13 SDL2 runtime and development package, dynamically linked by the native render host. Project: https://github.com/libsdl-org/SDL.
- **Additional native libraries** — Shared libraries copied from Debian binary packages are accompanied by their Debian copyright files and a package/version manifest in `resources/native/licenses/debian/`.

The Debian build obtains these components from the official Debian 13 repositories. It does not statically link the native playback stack. Libraries required by the host system, including glibc, display-server, OpenGL/EGL, GPU-driver and audio-server interfaces, remain Debian APT dependencies.

## Windows native playback stack

- **libmpv / mpv** — Windows release pipeline uses the official x86-64 MinGW LGPL build of mpv 0.42.0. Project: https://github.com/mpv-player/mpv. The SDK's license/copyright files are copied into `resources/native/licenses/mpv/` when present.
- **SDL2** — SDL 2.32.10, distributed under the zlib license. Project: https://github.com/libsdl-org/SDL. Its license text is copied into `resources/native/licenses/SDL2/`.
- **Electron** — Electron runtime is distributed under its upstream license. Project: https://www.electronjs.org/ and https://github.com/electron/electron.

This document is an attribution index, not legal advice or a substitute for the individual license texts. Some media formats and codecs can be subject to patent or other legal restrictions depending on jurisdiction and use.
