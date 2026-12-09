# Aura Player

A desktop media player for **Windows 10/11** and **Linux**, built with Electron and a native **libmpv** playback engine.

[![Windows installer CI](https://github.com/arminabdijs/video-player/actions/workflows/desktop-release.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/desktop-release.yml)
[![Debian package CI](https://github.com/arminabdijs/video-player/actions/workflows/debian-deb.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/debian-deb.yml)
[![Release pipeline](https://github.com/arminabdijs/video-player/actions/workflows/release.yml/badge.svg)](https://github.com/arminabdijs/video-player/actions/workflows/release.yml)

**[Download Aura Player](https://arminabdijs.github.io/video-player/)** · [All releases](https://github.com/arminabdijs/video-player/releases) · [Report a bug](https://github.com/arminabdijs/video-player/issues/new)

---

## Downloads

Use the **[official Aura Player download page](https://arminabdijs.github.io/video-player/)** to choose the right package and download it directly in the browser.

The website reads its release catalogue from published GitHub Releases. It displays the latest stable version, previous versions, package sizes, publication dates and SHA-256 files. Download buttons link directly to the actual published asset; visitors are not sent to the GitHub Releases listing to find an installer.

| Operating system | Package | Architecture |
|---|---|---|
| Windows 10/11 | NSIS installer `.exe` | x86-64 |
| Debian 13 (Trixie) | Debian package `.deb` | amd64 |
| Compatible Linux distributions | Portable `.AppImage` | x86-64 |

Only assets attached to a published, non-draft GitHub Release appear as downloads. CI artifacts are development/test outputs and are not offered as normal installers. If a release has no public package yet, the download page marks that package as unavailable rather than generating a guessed link.

## Installation

### Windows 10/11

1. Open the [official download page](https://arminabdijs.github.io/video-player/) and download the Windows x64 setup file.
2. Run the installer.
3. Choose an installation directory and complete setup.
4. Launch Aura Player from the Start menu or desktop shortcut.

The installer contains the prepared native playback runtime. End users do not need Node.js, npm, CMake, MinGW, SDL2 development headers, or the libmpv SDK installed separately. The current installer is not code-signed, so Windows SmartScreen may display an unknown-publisher warning.

### Debian 13 (Trixie)

Download the amd64 `.deb` package from the [official download page](https://arminabdijs.github.io/video-player/) and install it with APT:

```bash
DEB="$(find . -maxdepth 1 -type f -name '*.deb' -print -quit)"
test -n "$DEB" || { echo "No Debian package found in this directory."; exit 1; }
sudo apt install "$DEB"
```

APT resolves the declared system dependencies. The release package is built and validated on Debian 13 x86-64. Compatibility with older Debian releases or unrelated distributions is not guaranteed by the DEB package.

Remove the application with:

```bash
sudo apt remove aura-material-video-player-pro
```

### Linux AppImage

Download the x86-64 AppImage from the [official download page](https://arminabdijs.github.io/video-player/), then run:

```bash
APPIMAGE="$(find . -maxdepth 1 -type f -name '*.AppImage' -print -quit)"
test -n "$APPIMAGE" || { echo "No AppImage found in this directory."; exit 1; }
chmod +x "$APPIMAGE"
"$APPIMAGE"
```

The AppImage is built with electron-builder's static AppImage runtime (`1.0.3`). If your desktop environment cannot mount the image, try:

```bash
./Aura-Player-2.5.31-linux-x86_64.AppImage --appimage-extract-and-run
```

The AppImage is intended for compatible x86-64 Linux systems. On Debian 13, the native DEB package is the preferred integrated installation.

---

## Features

- Native video playback powered by libmpv.
- Local media library with folder scanning, filtering, and sorting.
- Folder playlist with current-item and playing-state indicators.
- Search within the open playlist.
- Playlist navigation, shuffle, and repeat controls.
- Embedded subtitle tracks and external subtitle loading.
- Subtitle styling, size, position, and delay controls.
- Playback speed, volume, seek, aspect-ratio, and fullscreen controls.
- Picture-in-Picture playback.
- Video thumbnails and media metadata workflows.
- Keyboard-operable interface, responsive layout, and Persian RTL UI.

Codec availability depends on the native libmpv/FFmpeg runtime bundled in each platform release. DCA/DTS decoding is optional and may not be present in every platform runtime; the bundled codec inventory records optional decoders that are unavailable. Consult the release notes and third-party notices that accompany each build.

## Keyboard shortcuts

Shortcuts are active in the player workspace and are ignored while editing text fields. The complete searchable shortcut reference is available in the player from the quick-controls menu or with `?`.

| Key | Action |
|---|---|
| `Space` or `K` | Play / Pause |
| `←` / `→` | Seek backward / forward 10 seconds |
| `Shift` + `←` / `→` | Seek 30 seconds |
| `Ctrl` + `←` / `→` | Seek 60 seconds |
| `J` / `L` | Seek backward / forward 10 seconds |
| `Home` / `End` | Go to the beginning / end |
| `0`–`9` | Seek to 0%–90% of the video |
| `↑` / `↓` | Increase / decrease volume |
| `M` | Mute / unmute |
| `[` or `,` / `]` or `.` | Decrease / increase playback speed |
| `=` or `+` | Restore normal speed |
| `N` / `P` | Next / previous playlist item |
| `R` | Toggle shuffle |
| `Shift` + `L` | Toggle repeat |
| `C` | Cycle subtitle track |
| `A` | Cycle video aspect mode |
| `F` | Toggle fullscreen |
| `I` | Toggle Picture-in-Picture |
| `Ctrl` + `S` | Capture the current frame |
| `?` | Open the searchable shortcut reference |
| `Esc` | Close the topmost open panel; if no panel is open, pause playback |

### Window and panel behavior

Aura Player uses a consistent dismissal order. Pressing `Esc` closes one topmost open menu or panel at a time (quick menu, shortcut reference, subtitle/speed panel, playlist drawer). It does not stop or restart the current media. When no panel is open, `Esc` pauses playback whether the player is fullscreen or windowed. Use `F` to leave fullscreen. While typing in an editable field, `Esc` is left to that field or dialog.

Non-modal panels can also be dismissed by clicking outside them. The playlist toolbar button toggles the playlist drawer, so the close icon is not the only way to dismiss it.

---

## Verify downloaded files

Every public release includes `SHA256SUMS.txt`. From the directory containing the downloaded files:

```bash
sha256sum --check SHA256SUMS.txt
```

In Windows PowerShell, verify an installer with:

```powershell
Get-FileHash .\Aura-Player-Setup-2.5.31-x64.exe -Algorithm SHA256
```

Compare the computed hash with the matching entry in `SHA256SUMS.txt`.

## Build from source

### Requirements

- Git
- Node.js 22 or newer and npm
- A supported compiler and CMake toolchain for the target OS
- Platform-specific libmpv/FFmpeg and SDL2 development files

Build native components on the same operating system as the target package. A Windows native helper is not interchangeable with a Linux build.

### Common checks

```bash
npm ci
npm test
```

### Linux

Build on Linux x86-64 with the required native development packages:

```bash
npm run desktop:dist:linux
```

### Debian 13

Build on Debian 13 Trixie x86-64 using the Debian dependencies documented in the repository:

```bash
npm run desktop:dist:deb
```

### Windows

Run PowerShell on Windows x64 with the configured MSYS2 UCRT64 and libmpv SDK/runtime:

```powershell
npm run desktop:dist:windows
```

Build output is written to `release/`. A successful packaging command alone is not release acceptance: install the package on its target OS and smoke-test actual media playback, seeking, audio, subtitles, Picture-in-Picture, and panel dismissal.

## Automated releases

A version tag matching `v*` starts the release pipeline:

1. Windows x64 builds the NSIS installer and audits the bundled native DLL dependencies.
2. Debian 13 builds the DEB and Linux x86-64 AppImage.
3. The pipeline validates the packages, collects all three installers, generates `SHA256SUMS.txt`, and publishes a GitHub Release.

The version in `package.json` must match the tag. For this source version, the intended tag is:

```bash
git tag v2.5.31
git push origin v2.5.31
```

Do not create the tag until all release jobs pass on the final source commit.

## Project structure

- `desktop/` — Electron main process, preload bridges, and native playback integration.
- `native/` — native libmpv frame host and the standalone codec validation probe.
- `scripts/` — native builds, packaging, diagnostics, and desktop integration.
- `css/` — design system and accessibility/UX refinements.
- `tests/` — automated functional and regression tests.
- `assets/` — application icons and artwork.


## Download website

The standalone product website lives in `website/`; it does not replace or modify the Electron renderer at the repository root. GitHub Pages deploys the contents of that folder through `.github/workflows/pages.yml`.

The page URL after the first successful deployment is:

https://arminabdijs.github.io/video-player/

**One-time setup:** open repository **Settings → Pages**, then set **Build and deployment → Source** to **GitHub Actions**. The repository currently has Pages disabled. The workflow deliberately does not attempt to enable it with `GITHUB_TOKEN`, because GitHub's official setup action requires a separate privileged token for that operation. Do not store a personal access token in the repository.

After that setting is saved and this change is merged, the Pages workflow deploys the site. It builds a static release catalogue from the GitHub Releases API using its short-lived workflow token. The visitor's browser reads the generated `website/data/releases.json` file and does not call the GitHub API directly. Only published assets with verified repository download URLs are rendered as downloadable files.

For website development, serve the website folder rather than the repository root:

```bash
npx serve website
```


## Troubleshooting

- **AppImage does not start:** make it executable or try `--appimage-extract-and-run`.
- **DEB dependency error:** use Debian 13 amd64 and install with APT so declared system dependencies can be resolved.
- **No audio:** check the selected audio track, mute state, and system output device.
- **No subtitles:** select an embedded track or load a supported external subtitle file.
- **A panel blocks the player:** press `Esc`, click outside a non-modal panel, or select its toolbar toggle again.
- **Windows SmartScreen warning:** the installer is not currently code-signed. Download installers only from this repository's Releases.
- **A package fails to install:** verify its SHA-256 checksum, then report your OS version and the exact error.

For bug reports, include the Aura Player version, operating system, architecture, steps to reproduce, and relevant logs. Do not attach copyrighted media files; a short reproducible sample or metadata is usually sufficient.

## Third-party components and licensing

Aura Player incorporates third-party software. Review [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) and the license files included with each platform runtime. This repository does not currently declare a top-level project license. Do not assume the project source is licensed for redistribution or modification beyond rights granted by applicable third-party licenses.

## Security

Do not report security vulnerabilities in public issues. Contact the repository maintainer through the [GitHub profile](https://github.com/arminabdijs).

---

<p align="center">
  <strong>Aura Player</strong><br>
  Windows · Debian · Linux<br>
  <a href="https://github.com/arminabdijs/video-player">Source code and releases</a>
</p>
