'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pkg = require('../package.json');
const builder = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build-fedora-rpm.cjs'), 'utf8');
const releaseBuilder = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build-fedora-release.sh'), 'utf8');
const workflow = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'fedora-rpm.yml'), 'utf8');
const notices = fs.readFileSync(path.join(__dirname, '..', 'THIRD-PARTY-NOTICES.md'), 'utf8');

test('Fedora has a dedicated native RPM command, separate from AppImage and DEB', () => {
  assert.equal(pkg.scripts['desktop:dist:fedora'], 'npm test && bash scripts/build-fedora-release.sh');
  assert.equal(pkg.scripts['desktop:dist:rpm'], 'npm run desktop:dist:fedora');
  assert.deepEqual(pkg.build.linux.target.map((target) => target.target), ['AppImage', 'deb', 'rpm']);
  assert.deepEqual(pkg.build.linux.rpm.depends, ['gtk3','libnotify','nss','libXScrnSaver','(libXtst or libXtst6)','xdg-utils','at-spi2-core','(libuuid or libuuid1)']);
  assert.equal(pkg.build.linux.rpm.compression, 'xz');
  assert.equal(pkg.build.linux.rpm.packageCategory, 'Applications/Multimedia');
});

test('Fedora builds pinned LGPL sources and does not inherit GPL/nonfree FFmpeg defaults', () => {
  assert.match(releaseBuilder, /v0\.42\.0/);
  assert.match(releaseBuilder, /n9\.0\.2/);
  assert.match(releaseBuilder, /v7\.387\.0/);
  assert.match(releaseBuilder, /submodule update --init --recursive/);
  assert.match(releaseBuilder, /841c52561c39df6767e3948efa8e5307efb11f1f/);
  assert.match(releaseBuilder, /--disable-gpl/);
  assert.match(releaseBuilder, /--disable-nonfree/);
  assert.match(releaseBuilder, /--enable-shared/);
  assert.match(releaseBuilder, /--disable-static/);
  assert.match(releaseBuilder, /-Dgpl=false/);
  assert.match(releaseBuilder, /-Dlibmpv=true/);
  assert.match(releaseBuilder, /-Dwayland=enabled/);
  assert.match(releaseBuilder, /-Dx11=disabled/);
  assert.doesNotMatch(releaseBuilder, /-Dx11=enabled/);
  assert.match(releaseBuilder, /ffmpeg_build\/ffbuild\/config\.mak/);
  assert.match(releaseBuilder, /CONFIG_GPL=no/);
  assert.match(releaseBuilder, /CONFIG_NONFREE=no/);
  assert.match(releaseBuilder, /npm run native:build/);
  assert.match(releaseBuilder, /npm run codec:diagnose/);
  assert.match(releaseBuilder, /-Source\.tar\.xz/);
  assert.match(releaseBuilder, /tar -C "\$BUILD_ROOT" -cf - source-offer/);
  assert.doesNotMatch(releaseBuilder, /--enable-nonfree/);
});

test('Fedora RPM builder validates host, native runtime and RPM metadata', () => {
  assert.match(builder, /process\.platform !== 'linux'/);
  assert.match(builder, /\/etc\/fedora-release/);
  assert.match(builder, /ensureNativeRuntime\(\)/);
  assert.match(builder, /--linux', 'rpm'/);
  assert.match(builder, /--x64/);
  assert.match(builder, /--publish', 'never'/);
  assert.match(builder, /rpm', \['-qp'/);
  assert.match(builder, /rpm', \['-qpR'/);
  assert.match(builder, /arch !== 'x86_64'/);
  assert.match(builder, /Expected exactly one x64 Fedora RPM/);
});

test('Fedora CI builds in a Fedora container, installs the RPM and validates runtime/source', () => {
  assert.match(workflow, /fedora:44 bash -euc/);
  assert.match(workflow, /actions\/setup-node@v4/);
  assert.match(workflow, /\$NODE_ROOT:\/node:ro/);
  assert.match(workflow, /sdl2-compat-devel/);
  assert.match(workflow, /gnutls-devel/);
  assert.match(workflow, /ninja-build/);
  assert.match(workflow, /rpm-build/);
  assert.match(workflow, /npm run desktop:dist:fedora/);
  assert.match(workflow, /source_archive=/);
  assert.match(workflow, /dnf -y install "\$package_file"/);
  assert.match(workflow, /desktop-file-validate/);
  assert.match(workflow, /LD_LIBRARY_PATH/);
  assert.match(workflow, /not found/);
  assert.match(workflow, /xz -t "\$source_archive"/);
  assert.match(workflow, /tar -tJf "\$source_archive"/);
  assert.match(workflow, /path: \|/);
  assert.match(workflow, /release\/\*\.rpm/);
  assert.match(workflow, /release\/\*-Source\.tar\.xz/);
  assert.doesNotMatch(workflow, /RPM Fusion|mpv-devel|ffmpeg-free|AppImage|\.deb/);
});

test('Fedora runtime notices cover the exact LGPL components and source distribution', () => {
  assert.match(notices, /mpv 0\.42\.0/);
  assert.match(notices, /FFmpeg n9\.0\.2/);
  assert.match(notices, /libplacebo v7\.387\.0/);
  assert.match(notices, /ISC License/);
  assert.match(notices, /source archive/);
});
