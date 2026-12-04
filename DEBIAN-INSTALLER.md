# Aura Player — Debian 13 native DEB installer

The primary Debian release artifact is a native x86_64 DEB package. This profile targets Debian 13 (Trixie) and does not produce AppImage or RPM.

## End-user installation

Download the DEB artifact from the GitHub Actions run and install it with APT:

    sudo apt install ./Aura-Player-*.deb

APT installs declared Debian runtime dependencies. The package registers the desktop launcher, application icon and supported media MIME types. The MPV render host and its non-system codec libraries are bundled under the application's resources/native directory.

Upgrade:

    sudo apt install --only-upgrade ./Aura-Player-*.deb

Remove:

    package_name=$(dpkg-deb -f Aura-Player-*.deb Package)
    sudo apt remove "$package_name"

The command reads the package's actual Debian package name from the downloaded DEB.

## Local build

Build on Debian 13 x86_64, not Fedora or an older Debian release. Install the native development packages:

    sudo apt-get update
    sudo apt-get install -y \
      ca-certificates cmake gcc g++ make pkg-config ninja-build \
      dpkg-dev fakeroot desktop-file-utils xz-utils \
      libmpv-dev libavcodec-extra libsdl2-dev libgl-dev libegl-dev \
      libx11-dev libxext-dev libxrandr-dev libxss-dev libxpresent-dev libxv-dev \
      libva-dev libvdpau-dev libdrm-dev libwayland-dev wayland-protocols \
      libxkbcommon-dev libpulse-dev libpipewire-0.3-dev libasound2-dev \
      libnss3-dev libsecret-1-dev libgtk-3-dev libatk-bridge2.0-dev \
      libatk1.0-dev libatspi2.0-dev libuuid1

Then run from the project root:

    npm ci --no-audit --no-fund
    npm run desktop:dist:deb

The build verifies the required decoder inventory, copies the native host's non-system shared-library closure, records Debian copyright notices for bundled libraries, builds only the amd64 DEB target and inspects its metadata and payload.

## Support boundary

The release is built and install-tested on Debian 13 (Trixie) x86_64. This is the compatibility baseline; it does not claim support for Debian 12 or older releases. Ubuntu packages require a separate build-and-install test and are not produced by this workflow.
