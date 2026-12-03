'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const pkg = require('../package.json');
const builder = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build-fedora-rpm.cjs'), 'utf8');
const workflow = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'fedora-rpm.yml'), 'utf8');

test('Fedora has a dedicated native RPM command, separate from AppImage and DEB', () => {
  assert.equal(pkg.scripts['desktop:dist:fedora'], 'npm test && npm run native:build && node scripts/build-fedora-rpm.cjs');
  assert.equal(pkg.scripts['desktop:dist:rpm'], 'npm run desktop:dist:fedora');
  assert.deepEqual(pkg.build.linux.target.map((target) => target.target), ['AppImage', 'deb', 'rpm']);
  assert.deepEqual(pkg.build.linux.rpm.depends, ['gtk3','libnotify','nss','libXScrnSaver','(libXtst or libXtst6)','xdg-utils','at-spi2-core','(libuuid or libuuid1)']);
  assert.equal(pkg.build.linux.rpm.compression, 'xz');
  assert.equal(pkg.build.linux.rpm.packageCategory, 'Applications/Multimedia');
  assert.match(builder, /process\.platform !== 'linux'/);
  assert.match(builder, /\/etc\/fedora-release/);
  assert.match(builder, /--linux', 'rpm'/);
  assert.match(builder, /--x64/);
  assert.match(builder, /--publish', 'never'/);
});

test('Fedora RPM build validates native runtime and RPM metadata before reporting success', () => {
  assert.match(builder, /ensureNativeRuntime\(\)/);
  assert.match(builder, /rpm', \['-qp'/);
  assert.match(builder, /rpm', \['-qpR'/);
  assert.match(builder, /arch !== 'x86_64'/);
  assert.match(builder, /Expected exactly one x64 Fedora RPM/);
});

test('Fedora CI uses a Fedora build environment and publishes only RPM artifacts', () => {
  assert.match(workflow, /container:\s*\n\s*image: fedora:44/);
  assert.match(workflow, /rpmfusion-free-release-44/);
  assert.match(workflow, /fedora:44 bash -euc/);
  assert.match(workflow, /actions\\/setup-node@v4/);
  assert.match(workflow, /--volume \"\\$NODE_ROOT:\\/node:ro\"/);
  assert.match(workflow, /actions\\/setup-node@v4/);
  assert.match(workflow, /--volume \\"\\$NODE_ROOT:\\/node:ro\\"/);
  assert.match(workflow, /mpv-devel/);
  assert.match(workflow, /SDL2-devel/);
  assert.match(workflow, /rpm-build/);
  assert.match(workflow, /npm run desktop:dist:fedora/);
  assert.match(workflow, /path: release\/\*\.rpm/);
  assert.match(workflow, /desktop-file-validate/);
  assert.match(workflow, /LD_LIBRARY_PATH/);
  assert.match(workflow, /not found/);
  assert.doesNotMatch(workflow, /AppImage|\.deb/);
});
