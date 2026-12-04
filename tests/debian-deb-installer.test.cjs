'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const builder = fs.readFileSync(path.join(root, 'scripts', 'build-debian-deb.cjs'), 'utf8');
const releaseBuilderPath = path.join(root, 'scripts', 'build-debian-release.sh');
const releaseBuilder = fs.readFileSync(releaseBuilderPath, 'utf8');
const licenseCollector = fs.readFileSync(path.join(root, 'scripts', 'collect-debian-native-licenses.cjs'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'debian-deb.yml'), 'utf8');
const guide = fs.readFileSync(path.join(root, 'DEBIAN-INSTALLER.md'), 'utf8');

test('Debian has a separate DEB-only native release command', () => {
  assert.equal(packageJson.scripts['desktop:dist:deb'], 'bash scripts/build-debian-release.sh');
  assert.equal(packageJson.scripts['desktop:dist:debian'], 'npm run desktop:dist:deb');
  assert.ok(packageJson.build.linux.target.some((target) => (typeof target === 'string' ? target : target.target) === 'deb'));
  assert.ok(packageJson.build.extraResources.some((entry) => entry.from === 'native/dist' && entry.to === 'native'));
});


test('Debian desktop entry uses the exact icon basename installed by electron-builder', () => {
  assert.equal(packageJson.build.linux.desktop.entry.Icon, packageJson.name);
  assert.equal(packageJson.build.linux.icon, 'assets/icons/linux');
  assert.equal(packageJson.build.linux.desktop.entry.StartupWMClass, 'info.arminabdi.aura-player');
});

test('Linux afterPack does not place system hicolor icons inside /opt application payload', () => {
  const afterPack = fs.readFileSync(path.join(root, 'scripts', 'electron-after-pack.cjs'), 'utf8');
  assert.match(afterPack, /path\.join\(context\.appOutDir, '\.DirIcon'\)/);
  assert.match(afterPack, /path\.join\(context\.appOutDir, 'aura-player\.png'\)/);
  assert.doesNotMatch(afterPack, /context\.appOutDir, 'usr', 'share', 'icons'/);
});


test('Web UI declares standard favicon and touch icon variants from the shared brand assets', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('rel="icon" type="image/png" sizes="16x16"'));
  assert.ok(html.includes('rel="icon" type="image/png" sizes="32x32"'));
  assert.ok(html.includes('rel="icon" href="./assets/icons/aura-player.ico" type="image/x-icon" sizes="any"'));
  assert.ok(html.includes('rel="shortcut icon" href="./assets/icons/aura-player.ico" type="image/x-icon"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./assets/icons/aura-player.png"'));
  for (const icon of [
    "assets/icons/aura-player.ico",
    "assets/icons/linux/16x16.png",
    "assets/icons/linux/32x32.png",
    "assets/icons/linux/48x48.png",
    "assets/icons/aura-player.png",
  ]) assert.ok(fs.existsSync(path.join(root, icon)), `Missing favicon asset: ${icon}`);
});

test('Debian builder targets Trixie amd64 and declares its runtime dependencies', () => {
  assert.match(builder, /codename !== 'trixie'/);
  assert.match(builder, /target: 'deb'/);
  assert.match(builder, /config\.deb =/);
  assert.doesNotMatch(builder, /config\.linux\.deb/);
  assert.match(builder, /--linux', 'deb'/);
  assert.match(builder, /--x64/);
  assert.match(builder, /--publish', 'never'/);
  assert.match(builder, /libgtk-3-0t64/);
  assert.match(builder, /libasound2t64/);
  assert.match(builder, /libatspi2\.0-0t64/);
  assert.match(builder, /libxcb-render0/);
  assert.match(builder, /libxcb-dri3-0/);
  assert.match(builder, /libxcb-xkb1/);
  assert.match(builder, /libxcb-cursor0/);
  assert.match(builder, /libxshmfence1/);
  assert.match(builder, /libpipewire-0\.3-0t64/);
  for (const dependency of ['libmujs3', 'libavdevice61', 'liblua5.2-0', 'libsndio7.0', 'libsixel1']) {
    assert.ok(builder.includes(`'${dependency}'`), `Missing automatic runtime dependency: ${dependency}`);
  }
  assert.match(builder, /Architecture !== 'amd64'/);
  assert.match(builder, /runtime-manifest\.json/);
  assert.match(builder, /codec-inventory\.json/);
});

test('Debian build script is restricted to Debian 13 and runs the full validation pipeline', () => {
  assert.match(releaseBuilder, /VERSION_CODENAME/);
  assert.match(releaseBuilder, /trixie/);
  assert.match(releaseBuilder, /npm ci/);
  assert.match(releaseBuilder, /npm test/);
  assert.match(releaseBuilder, /node scripts\/build-native-engine\.cjs/);
  assert.match(releaseBuilder, /node scripts\/codec-diagnostics\.cjs/);
  assert.match(releaseBuilder, /node scripts\/collect-debian-native-licenses\.cjs/);
  assert.match(releaseBuilder, /node scripts\/build-debian-deb\.cjs/);
  if (process.platform !== 'win32') {
    const syntax = spawnSync('bash', ['-n', releaseBuilderPath], { encoding: 'utf8' });
    assert.equal(syntax.status, 0, syntax.stderr);
  }
});

test('Debian license collector maps every bundled shared library to its Debian copyright notice', () => {
  assert.match(licenseCollector, /ldconfig/);
  assert.match(licenseCollector, /dpkg-query/);
  assert.match(licenseCollector, /\/usr\/share\/doc/);
  assert.match(licenseCollector, /copyright/);
  assert.match(licenseCollector, /BUILD-MANIFEST\.txt/);
  assert.match(licenseCollector, /Could not identify the Debian source package/);
});

test('CI builds in Debian 13 then validates installation in a separate clean Debian runtime container', () => {
  assert.match(workflow, /debian:trixie-slim/);
  assert.match(workflow, /libmpv-dev/);
  assert.match(workflow, /libavcodec-extra/);
  assert.match(workflow, /libsdl2-dev/);
  assert.match(workflow, /bash scripts\/build-debian-release\.sh/);
  assert.match(workflow, /apt-get install -y --no-install-recommends "\.\/\$deb_file"/);
  assert.match(workflow, /desktop-file-validate/);
  assert.match(workflow, /LD_LIBRARY_PATH/);
  assert.match(workflow, /--verify-required-codecs/);
  assert.match(workflow, /xvfb-run/);
  assert.match(workflow, /--thumbnail/);
  assert.match(workflow, /aura-thumbnail-test\.mp4/);
  assert.match(workflow, /python3 - <<PY/);
  assert.match(workflow, /open\("\/tmp\/aura-codecs\.json"/);
  assert.match(workflow, /apt-get remove --purge -y/);
  assert.match(workflow, /release\/\*\.deb/);
  assert.doesNotMatch(workflow, /AppImage|RPM Fusion|dnf|\.rpm/);
});

test('Debian installer documentation separates end-user installation from build prerequisites', () => {
  assert.match(guide, /sudo apt install \.\/Aura-Player-\*\.deb/);
  assert.match(guide, /npm run desktop:dist:deb/);
  assert.match(guide, /Debian 13 \(Trixie\)/);
  assert.match(guide, /does not claim support for Debian 12/);
});
