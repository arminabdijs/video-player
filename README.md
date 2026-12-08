# Aura Player

A desktop media player for Windows and Linux, built with Electron and an embedded native **libmpv** playback engine.

[![Windows build](https://github.com/arminabdijs/video-player/actions/workflows/desktop-release.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/desktop-release.yml)
[![Debian package CI](https://github.com/arminabdijs/video-player/actions/workflows/debian-deb.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/debian-deb.yml)
[![Release pipeline](https://github.com/arminabdijs/video-player/actions/workflows/release.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/release.yml)

**[Download the latest release](https://github.com/arminabdijs/video-player/releases/latest)** · [All releases](https://github.com/arminabdijs/video-player/releases)

---

## Downloads

Choose the package that matches your operating system. Release assets are published only after the platform builds and packaging checks succeed.

| Platform | Download | Package |
|---|---|---|
| Windows 10/11, 64-bit | **Aura Player Setup** | `.exe` (NSIS installer) |
| Debian 13 (Trixie), amd64 | **Aura Player for Debian** | `.deb` |
| Linux, x86_64 | **Aura Player AppImage** | `.AppImage` |

Open the [latest GitHub Release](https://github.com/arminabdijs/video-player/releases/latest) and download the matching asset. Do not install the Windows EXE on Linux or the Linux packages on Windows.

### Install on Windows

1. Download the x64 `.exe` installer from the latest release.
2. Run the installer and approve the Windows elevation prompt if requested.
3. Choose the installation directory and complete setup.
4. Launch **Aura Player** from the Start menu or desktop shortcut.

The installer bundles the application and its prepared native playback runtime. Node.js, npm, CMake, MinGW, SDL2 and development headers are build-time tools; end users do not need to install them separately. The installer is not currently code-signed, so Windows SmartScreen may show an unknown-publisher warning.

### Install on Debian 13

Download the amd64 `.deb` asset, then install it with APT:

```bash
sudo apt install ./Aura-Player-*.deb
```

APT resolves declared system dependencies. The release package is built and validated against Debian 13 (Trixie) on x86_64. Compatibility with older Debian releases or other distributions is not promised by this package.

To remove:

```bash
sudo apt remove aura-material-video-player-pro
```

### Run the Linux AppImage

Download the x86_64 `.AppImage` asset, then:

```bash
chmod +x Aura-Player-*.AppImage
./Aura-Player-*.AppImage
```

The AppImage is built with electron-builder's static AppImage runtime (`1.0.3`), avoiding the legacy FUSE 2 runtime dependency. If AppImage mounting is unavailable on your system, the fallback is:

```bash
./Aura-Player-*.AppImage --appimage-extract-and-run
```

AppImage is intended for compatible x86_64 Linux distributions. The Debian `.deb` is the preferred package for Debian 13.

---

## Features

- Native media playback powered by an embedded libmpv engine.
- Local media library and playlist-oriented playback workflow.
- Subtitle support, including external and supported embedded subtitle tracks.
- Picture-in-Picture playback window.
- Video thumbnails and media metadata workflows.
- Keyboard-operable interface, responsive layouts and accessibility refinements.
- Windows x64 NSIS installer and Linux x64 DEB/AppImage packaging.

Exact codec availability depends on the bundled native runtime in each release. Consult the release notes and the included third-party notices for the specific build.

## Screenshots

Screenshots will be added here when verified captures of the current release are available.

---

## Verify downloads

Every published release includes `SHA256SUMS.txt`. From the directory containing the downloaded files:

```bash
sha256sum --check SHA256SUMS.txt
```

On Windows PowerShell, verify an individual file with:

```powershell
Get-FileHash .\Aura-Player-Setup-*-x64.exe -Algorithm SHA256
```

Compare the result with the corresponding entry in `SHA256SUMS.txt`.

## Build from source

### Requirements

- Git
- Node.js 22 or newer and npm
- A supported native build toolchain for the target operating system
- Platform-specific libmpv/FFmpeg and SDL2 development dependencies

The native playback helper must be built on the target operating system. Windows and Linux native binaries are not interchangeable. Build each platform on its own runner or machine.

### Common commands

```bash
npm ci
npm test
```

Linux (build on Linux x86_64 with the required native development packages):

```bash
npm run desktop:dist:linux
```

Debian 13 (build on Debian 13 Trixie x86_64 with the packages listed in the Debian build guide):

```bash
npm run desktop:dist:deb
```

Windows (run in PowerShell on Windows x64 with the configured MSYS2 UCRT64/libmpv toolchain):

```powershell
npm run desktop:dist:windows
```

Build artifacts are written to `release/`. A successful packaging command alone is not a substitute for installing and smoke-testing the resulting package on its target operating system.

## Automated releases

A version tag matching `v*` starts the release pipeline:

1. Windows x64 builds the NSIS installer and validates the bundled native runtime.
2. Debian 13 x86_64 builds the DEB and AppImage from the native runtime pipeline.
3. The release job waits for both platform jobs, downloads their artifacts, generates `SHA256SUMS.txt`, and publishes the files to GitHub Releases.

Create and push a version tag only when the source is ready for public distribution:

```bash
git tag v2.5.30
git push origin v2.5.30
```

Use the actual next version for the tag; the example above is illustrative. The version in `package.json` must match the intended release version before tagging.

Workflow runs: [GitHub Actions](https://github.com/arminabdijs/video-player/actions).

## Project structure

- `desktop/` — Electron main process, preload bridges and native playback integration.
- `native/` — native libmpv frame-host source and platform runtime staging.
- `scripts/` — native builds, packaging, diagnostics and desktop integration.
- `tests/` — automated regression tests.
- `assets/` and `css/` — application assets and interface styling.

## Troubleshooting

- **AppImage does not start:** make it executable; check FUSE compatibility or use `--appimage-extract-and-run`.
- **DEB dependency error:** use Debian 13 amd64 and install through APT so dependencies can be resolved.
- **Video opens without audio/video:** run the application's codec diagnostics from a development checkout and include the report when filing an issue.
- **Windows SmartScreen warning:** the current installer is not code-signed. Obtain installers only from this repository's GitHub Releases.
- **Package fails to install:** verify the download using `SHA256SUMS.txt`, then report the OS version and exact error.

For bug reports, include the Aura Player version, operating system, architecture, steps to reproduce and relevant logs. Do not attach copyrighted media files; a short reproducible sample or metadata is usually enough.

## Third-party components and licensing

Aura Player incorporates third-party software. Review [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and the license files bundled with each platform runtime. This repository does not currently declare a top-level project license; do not assume that the project source is licensed for redistribution or modification beyond the rights granted by applicable third-party licenses. A project-level license should be added by the copyright holder before making an open-source licensing claim.

## Security

Do not report security vulnerabilities in public issues. Contact the repository maintainer through the GitHub profile: [@arminabdijs](https://github.com/arminabdijs).

---

<p align="center">
  <strong>Aura Player</strong><br>
  Built by <a href="https://github.com/arminabdijs">Armin Abdi</a>
</p>
