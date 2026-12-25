<p align="center">
  <img src="./assets/icons/aura-player.png" alt="Aura Player icon" width="112" />
</p>

<h1 align="center">Aura Player</h1>

<p align="center">
  A focused desktop media player for Windows and Linux.
  <br />
  Local media library, playlists, subtitles, picture-in-picture, and independent player windows.
</p>

<p align="center">
  <a href="https://arminabdijs.github.io/video-player/">Website</a> ·
  <a href="https://arminabdijs.github.io/video-player/#downloads">Downloads</a> ·
  <a href="https://github.com/arminabdijs/video-player/issues/new">Report an issue</a> ·
  <a href="https://github.com/arminabdijs/video-player/blob/main/THIRD-PARTY-NOTICES.md">Third-party notices</a>
</p>

<p align="center">
  <img alt="Latest release" src="https://img.shields.io/github/v/release/arminabdijs/video-player?display_name=tag&label=release" />
  <img alt="Release pipeline" src="https://img.shields.io/github/actions/workflow/status/arminabdijs/video-player/release.yml?branch=main&label=release%20pipeline" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux-64748b" />
</p>

---

## Overview

Aura Player is an Electron desktop application with a clean, Persian-first RTL interface and a local video library. Desktop playback uses Chromium first and can fall back to an integrated native **libmpv** renderer when the browser media engine cannot decode a file.

The application is designed around local media: select a file or scan a folder, search and organize the resulting library, then play videos with playlist navigation, subtitle controls, and picture-in-picture.

## Latest release — 2.5.39

| Platform | Package | Download |
|---|---|---|
| Windows 10/11 · x64 | NSIS installer | [Download `.exe`](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-Setup-2.5.39-x64.exe) |
| Debian 13 (Trixie) · amd64 | Debian package | [Download `.deb`](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-2.5.39-linux-amd64.deb) |
| Compatible Linux · x86-64 | AppImage | [Download AppImage](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-2.5.39-linux-x86_64.AppImage) |
| All platforms | SHA-256 checksums | [Download `SHA256SUMS.txt`](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/SHA256SUMS.txt) |

For previous versions and release notes, use the [release archive on the download website](https://arminabdijs.github.io/video-player/#historySection).

## What's new in 2.5.39

- Keyboard shortcuts are ready immediately after switching videos; focus returns to the player without stealing it from text-entry fields.

## Features

### Media library
- Open individual video files or select a folder, including nested folders.
- Drag and drop media into the library.
- Search the library and sort its contents.
- Browse folder-based collections and view generated video thumbnails.
- Use playlist navigation, shuffle, and repeat.

### Playback
- Chromium-first playback with a bundled native libmpv fallback in the desktop app.
- Playback speed, volume, seek, and aspect-ratio controls.
- Fullscreen playback and picture-in-picture.
- Embedded subtitle tracks and external **SRT** / **VTT** subtitle files.
- Subtitle visibility, text size, and on-screen position controls.
- Keyboard shortcuts and a searchable in-player shortcut reference.

### Independent player windows

Starting with **2.5.37**, Aura Player supports multiple independent player windows.

On GNOME, right-click the Aura Player icon in the Dock and choose **New Window**. Each new player window has its own renderer, media library state, playlist, and native playback host. You can play different videos in different windows without replacing the other window's current playback. Closing one player window disposes of its own playback host rather than the hosts belonging to the other windows.

Picture-in-picture remains associated with the player window that opened it.

### Media and codec notes

The application recognizes common video formats such as MP4, MKV, WebM, MOV, and AVI, along with additional formats. File recognition does not guarantee that every file can be decoded: actual playback depends on the codecs available in Chromium or the bundled libmpv/FFmpeg runtime. Optional decoders such as DCA/DTS may not be present in every platform build.

---

## Installation

### Windows 10/11

1. Download the [Windows x64 installer](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-Setup-2.5.39-x64.exe).
2. Run the installer and follow the setup wizard.
3. Launch Aura Player from the Start menu or desktop shortcut.

The published installer includes the prepared native playback runtime. End users do not need to install Node.js, npm, CMake, MinGW, SDL2 development files, or the libmpv SDK separately.

### Debian 13 (Trixie)

Download the [Debian amd64 package](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-2.5.39-linux-amd64.deb), then install it from the directory containing the file:

```bash
sudo apt install ./Aura.Player-2.5.39-linux-amd64.deb
```

APT resolves the package's declared system dependencies. The DEB is built and install-tested on **Debian 13 (Trixie) x86-64**; Debian 12 and Ubuntu are not declared compatibility targets for this package.

To remove the application:

```bash
sudo apt remove aura-material-video-player-pro
```

### Linux AppImage

Download the [Linux x86-64 AppImage](https://github.com/arminabdijs/video-player/releases/download/v2.5.39/Aura.Player-2.5.39-linux-x86_64.AppImage), then run:

```bash
chmod +x Aura.Player-2.5.39-linux-x86_64.AppImage
./Aura.Player-2.5.39-linux-x86_64.AppImage
```

The AppImage is intended for compatible x86-64 Linux systems. If you are using Debian 13, the native DEB package is the preferred integrated installation.

---

## Keyboard shortcuts

Shortcuts are active in the player workspace and are ignored while typing in editable fields. Press `?` in the player to open the searchable shortcut reference.

| Key | Action |
|---|---|
| `Space` or `K` | Play / pause |
| `←` / `→` | Seek backward / forward 10 seconds |
| `Shift` + `←` / `→` | Seek 30 seconds |
| `Ctrl` + `←` / `→` | Seek 60 seconds |
| `J` / `L` | Seek backward / forward 10 seconds |
| `↑` / `↓` | Increase / decrease volume |
| `M` | Mute / unmute |
| `N` / `P` | Next / previous playlist item |
| `R` | Toggle shuffle |
| `Shift` + `L` | Toggle repeat |
| `C` | Cycle subtitle track |
| `A` | Cycle aspect-ratio mode |
| `[` or `,` / `]` or `.` | Decrease / increase playback speed |
| `=` or `+` | Restore normal playback speed |
| `F` | Toggle fullscreen |
| `I` | Toggle picture-in-picture |
| `Home` / `End` | Go to the beginning / end |
| `0`–`9` | Seek to 0%–90% of the video |
| `Ctrl` + `S` | Capture the current video frame |
| `?` | Open the searchable shortcut reference |
| `Esc` | Dismiss the topmost open panel; if none is open, pause playback |

---

## Verify a download

Every public release includes a `SHA256SUMS.txt` file. Download it from the **same release** as your installer.

On Linux:

```bash
sha256sum --check SHA256SUMS.txt
```

In Windows PowerShell, calculate the installer hash and compare it with the matching entry in `SHA256SUMS.txt`:

```powershell
Get-FileHash .\Aura.Player-Setup-2.5.39-x64.exe -Algorithm SHA256
```

Never compare a file against a checksum from a different release.

---

## Build from source

Build each native package on its target operating system. The Linux native runtime and Windows native runtime are not interchangeable.

### Requirements
- Git
- Node.js 22 or newer and npm
- CMake, a C/C++ compiler, and Ninja
- SDL2 and the target platform's libmpv/FFmpeg development runtime

The exact Debian 13 dependencies are documented in [DEBIAN-INSTALLER.md](DEBIAN-INSTALLER.md). The Windows release workflow uses the MSYS2 UCRT64 toolchain and a pinned libmpv SDK.

### Install dependencies and run tests

```bash
npm ci
npm test
```

### Linux packages

On a Linux x86-64 build host:

```bash
npm run desktop:dist:linux
```

### Debian 13 DEB

Build on Debian 13 (Trixie) x86-64:

```bash
npm run desktop:dist:deb
```

### Windows installer

On Windows x64, with the configured MSYS2 UCRT64 toolchain and native SDK:

```powershell
npm run desktop:dist:windows
```

Build artifacts are written to `release/`. Packaging success alone is not release acceptance: install the result on its target OS and test real media playback, seeking, audio, subtitles, picture-in-picture, and window lifecycle behavior.

## Release pipeline

The automated release workflow:
1. Resolves the release version from `package.json`.
2. Builds the Windows x64 NSIS installer.
3. Builds the Debian 13 amd64 DEB and Linux x86-64 AppImage.
4. Validates the packages and native runtime.
5. Generates `SHA256SUMS.txt` and publishes the installers as GitHub Release assets.
6. Refreshes the product website's release catalogue.

A manually pushed version tag must match the version in `package.json` exactly (for example, `v2.5.39` for package version `2.5.39`). See [the release workflow](.github/workflows/release.yml).

## Project structure

| Path | Purpose |
|---|---|
| `desktop/` | Electron main process, isolated preload bridges, and desktop playback lifecycle |
| `native/` | C++ libmpv render host and native codec/runtime checks |
| `scripts/` | Native builds, packaging, diagnostics, and Linux desktop integration |
| `css/` | Application styles and UI refinements |
| `tests/` | Automated unit, integration, and regression tests |
| `assets/` | Application icons and artwork |
| `website/` | Standalone product website and release-download experience |

## Troubleshooting

- **AppImage does not start:** confirm that the file is executable and that your distribution supports the AppImage runtime.
- **DEB dependency error:** use Debian 13 amd64 and install the local package with APT so declared dependencies can be resolved.
- **A video has no picture or sound:** try another file and check the available audio/subtitle tracks. Codec support depends on the runtime included in that release.
- **No subtitles appear:** select an embedded subtitle track or load an external SRT/VTT file.
- **A panel covers the player:** press `Esc`, click outside the non-modal panel, or use the panel's toolbar control.
- **An installer fails verification:** re-download the installer and the checksum file from the same release.
- **A second player window does not open:** use the GNOME Dock menu's **New Window** action with version 2.5.37 or newer.

For a useful bug report, include the Aura Player version, operating system and version, architecture, steps to reproduce, and relevant logs. Do not attach copyrighted media; a short reproducible sample or media metadata is usually more useful.

## Third-party components and licensing

Aura Player includes third-party software. Review [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and the license files bundled with each platform runtime.

**This repository does not currently declare a top-level project license.** Do not assume that the Aura Player source code is licensed for redistribution or modification. Third-party notices describe the licenses of included components; they do not grant a project-level license to Aura Player itself.

## Security

Do not publish security-sensitive details in public issues. For a private report, contact the maintainer through the [GitHub profile](https://github.com/arminabdijs).

---

<p align="center">
  <strong>Aura Player</strong><br />
  Windows · Debian · Linux<br />
  <a href="https://github.com/arminabdijs/video-player">Source code</a> ·
  <a href="https://arminabdijs.github.io/video-player/#historySection">Release archive</a>
</p>
