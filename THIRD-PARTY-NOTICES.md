# Third-party notices — Aura Player 2.5.27

Aura Player packages third-party runtime components. The individual license texts for bundled Linux native libraries are installed under `resources/native/licenses/`. A matching source archive is distributed beside the Fedora RPM.

## Fedora x86_64 RPM native playback stack

- **mpv / libmpv 0.42.0** — Built with `-Dgpl=false` as the LGPL variant. License: GNU LGPL 2.1 or later. Project: https://github.com/mpv-player/mpv
- **FFmpeg n9.0.2** — Built with `--disable-gpl --disable-nonfree --enable-shared --disable-static`. GPL and nonfree components are disabled; the FFmpeg libraries are dynamically linked. License: GNU LGPL 2.1 or later. Project: https://github.com/FFmpeg/FFmpeg
- **libplacebo v7.387.0** — LGPL 2.1 or later. Project: https://github.com/haasn/libplacebo
- **libass** — ISC License. Project: https://github.com/libass/libass
- **SDL2** — SDL 2.32.x compatibility runtime is provided by Fedora. SDL's zlib license applies. Project: https://github.com/libsdl-org/SDL

The Fedora source archive contains the exact mpv, FFmpeg, libplacebo and libass source trees used by the build, along with the pinned revision manifest and build options.

## Windows native playback stack

- **libmpv / mpv** — Windows release pipeline uses the official x86-64 MinGW LGPL build of mpv 0.42.0. Project: https://github.com/mpv-player/mpv. The SDK's license/copyright files are copied into `resources/native/licenses/mpv/` when present.
- **SDL2** — SDL 2.32.10, distributed under the zlib license. Project: https://github.com/libsdl-org/SDL. Its license text is copied into `resources/native/licenses/SDL2/`.
- **Electron** — Electron runtime is distributed under its upstream license. Project: https://www.electronjs.org/ and https://github.com/electron/electron.

This document is an attribution index, not legal advice or a substitute for the individual license texts. Some media formats and codecs can be subject to patent or other legal restrictions depending on jurisdiction and use.
