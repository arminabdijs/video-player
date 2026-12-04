'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const RELEASE_DIR = path.join(ROOT, 'release');
const GENERATED_CONFIG = path.join(ROOT, '.aura-player-debian-builder.generated.json');

const DEB_DEPENDENCIES = [
  'libgtk-3-0t64',
  'libnotify4',
  'libnss3',
  'libxss1',
  'libxtst6',
  'xdg-utils',
  'libatspi2.0-0t64',
  'libuuid1',
  'libsecret-1-0',
  'libasound2t64',
  'libatk-bridge2.0-0t64',
  'libatk1.0-0t64',
  'libglib2.0-0t64',
  'libcups2t64',
  'libgbm1',
  'libdrm2',
  'libudev1',
  'libvulkan1',
  'libegl1',
  'libgl1',
  'libglx0',
  'libopengl0',
  'libwayland-client0',
  'libwayland-cursor0',
  'libwayland-egl1',
  'libx11-6',
  'libx11-xcb1',
  'libxcb1',
  'libxcb-render0',
  'libxcb-shm0',
  'libxcb-xfixes0',
  'libxcb-randr0',
  'libxcb-present0',
  'libxcb-dri3-0',
  'libxcb-sync1',
  'libxcb-glx0',
  'libxcb-xinerama0',
  'libxcb-xkb1',
  'libxcb-cursor0',
  'libxcb-shape0',
  'libxcb-image0',
  'libxcb-render-util0',
  'libxshmfence1',
  'libxext6',
  'libxrandr2',
  'libxrender1',
  'libxfixes3',
  'libxdamage1',
  'libxi6',
  'libxcursor1',
  'libxcomposite1',
  'libxinerama1',
  'libxpresent1',
  'libxv1',
  'libxkbcommon0',
  'libva2',
  'libva-drm2',
  'libva-wayland2',
  'libva-x11-2',
  'libvdpau1',
  'libpulse0',
  'libpipewire-0.3-0t64',
  'libjack-jackd2-0',
  // Required by the Debian FFmpeg/libmpv runtime and installed automatically by APT.
  'libmujs3',
  'libavdevice61',
  'liblua5.2-0',
  'libsndio7.0',
  'libsixel1',
];

function fail(message) {
  throw new Error('[Aura Player] Debian DEB build failed: ' + message);
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: 'inherit',
    windowsHide: true,
  });
  if (result.error) fail('Could not start ' + command + ': ' + result.error.message);
  if (result.signal) fail(command + ' terminated by signal ' + result.signal);
  if (result.status !== 0) fail(command + ' ' + args.join(' ') + ' failed with exit code ' + (result.status ?? 1));
  return result;
}

function readOsRelease() {
  if (!fs.existsSync('/etc/os-release')) fail('/etc/os-release is missing.');
  const content = fs.readFileSync('/etc/os-release', 'utf8');
  const get = (key) => {
    const match = content.match(new RegExp('^' + key + '=(.*)$', 'm'));
    return match ? match[1].replace(/^"(.*)"$/, '$1').trim() : '';
  };
  return { id: get('ID'), version: get('VERSION_ID'), codename: get('VERSION_CODENAME') };
}

function requireDebianBuildHost() {
  if (process.platform !== 'linux' || process.arch !== 'x64') {
    fail('Build the Debian x86_64 package on a Linux x86_64 host.');
  }
  const osRelease = readOsRelease();
  if (osRelease.id !== 'debian' || osRelease.codename !== 'trixie' || osRelease.version !== '13') {
    fail('Expected Debian 13 (Trixie), detected ID=' + osRelease.id +
      ' VERSION_ID=' + osRelease.version + ' VERSION_CODENAME=' + (osRelease.codename || 'unknown') + '.');
  }
  for (const command of ['dpkg-deb', 'desktop-file-validate', 'ldd', 'ldconfig', 'dpkg-query']) {
    const check = spawnSync(command, ['--version'], { encoding: 'utf8', stdio: 'ignore' });
    if (check.error || check.status !== 0) fail('Missing package validation tool: ' + command);
  }
}

function validateNativeRuntime() {
  const nativeDir = path.join(ROOT, 'native', 'dist');
  const libDir = path.join(nativeDir, 'lib');
  const required = [
    path.join(nativeDir, 'aura-mpv-frame-host'),
    path.join(nativeDir, 'runtime-manifest.json'),
    path.join(nativeDir, 'codec-inventory.json'),
    path.join(nativeDir, 'RUNTIME-LIBRARIES.txt'),
    path.join(nativeDir, 'licenses', 'debian', 'BUILD-MANIFEST.txt'),
  ];
  for (const file of required) {
    if (!fs.existsSync(file)) fail('Required native runtime file is missing: ' + path.relative(ROOT, file));
  }
  if (!fs.existsSync(libDir)) fail('Bundled native runtime library directory is missing.');
  const libraries = fs.readdirSync(libDir).filter((name) => /\.so(?:\.|$)/.test(name));
  if (!libraries.some((name) => /^libmpv\.so/.test(name))) fail('Bundled runtime does not contain libmpv.');
  if (!libraries.some((name) => /^libavcodec\.so/.test(name))) fail('Bundled runtime does not contain FFmpeg libavcodec.');

  const runtimeManifest = JSON.parse(fs.readFileSync(path.join(nativeDir, 'runtime-manifest.json'), 'utf8'));
  if (runtimeManifest.platform !== 'linux' || runtimeManifest.arch !== 'x64' || !Array.isArray(runtimeManifest.files)) {
    fail('Native runtime manifest does not describe the Linux x64 build.');
  }
  const inventory = JSON.parse(fs.readFileSync(path.join(nativeDir, 'codec-inventory.json'), 'utf8'));
  if (!Array.isArray(inventory.missingRequired) || inventory.missingRequired.length) {
    fail('The native codec inventory is incomplete: ' + (inventory.missingRequired || ['invalid inventory']).join(', '));
  }
}

function parseControlFields(output) {
  const fields = {};
  let current = null;
  for (const line of String(output || '').split(/\r?\n/)) {
    if (/^\s/.test(line) && current) {
      fields[current] += '\n' + line.trim();
      continue;
    }
    const match = line.match(/^([A-Za-z0-9-]+):\s*(.*)$/);
    if (!match) continue;
    current = match[1];
    fields[current] = match[2].trim();
  }
  return fields;
}

function validateDeb(file, expectedVersion) {
  const metadata = spawnSync('dpkg-deb', ['-f', file], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
  if (metadata.error || metadata.status !== 0) fail('Cannot read DEB metadata: ' + (metadata.stderr || metadata.error?.message));
  const fields = parseControlFields(metadata.stdout);
  if (!fields.Package || !fields.Version || fields.Architecture !== 'amd64') {
    fail('DEB package metadata is incomplete or wrong architecture: ' + JSON.stringify(fields));
  }
  if (expectedVersion && fields.Version !== expectedVersion) {
    fail('DEB version does not match package.json: expected ' + expectedVersion + ', got ' + fields.Version);
  }
  if (!fields.Depends || !fields.Depends.includes('libgtk-3-0t64')) {
    fail('DEB dependencies are missing Debian 13 GTK runtime: ' + (fields.Depends || '(none)'));
  }

  const contents = spawnSync('dpkg-deb', ['-c', file], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (contents.error || contents.status !== 0) fail('Cannot list DEB payload: ' + (contents.stderr || contents.error?.message));
  for (const marker of [
    '/resources/native/aura-mpv-frame-host',
    '/resources/native/runtime-manifest.json',
    '/resources/native/codec-inventory.json',
    '/resources/native/licenses/debian/BUILD-MANIFEST.txt',
    '/usr/share/applications/',
    '/usr/share/icons/hicolor/',
  ]) {
    if (!contents.stdout.includes(marker)) fail('DEB payload does not contain required integration/runtime file: ' + marker);
  }
  return fields;
}

function build() {
  requireDebianBuildHost();
  validateNativeRuntime();
  fs.mkdirSync(RELEASE_DIR, { recursive: true });
  for (const name of fs.readdirSync(RELEASE_DIR).filter((entry) => entry.toLowerCase().endsWith('.deb'))) {
    fs.unlinkSync(path.join(RELEASE_DIR, name));
  }

  const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  if (!packageJson.build || !packageJson.build.linux) fail('package.json is missing build.linux configuration.');
  const config = JSON.parse(JSON.stringify(packageJson.build));
  config.linux = {
    ...config.linux,
    target: [{ target: 'deb', arch: ['x64'] }],
  };
  // electron-builder v26 expects Debian-specific settings at the top-level
  // "deb" key, not nested inside "linux".
  config.deb = {
    ...(config.deb || {}),
    depends: DEB_DEPENDENCIES,
    compression: 'xz',
    priority: 'optional',
    packageCategory: 'video',
  };
  fs.writeFileSync(GENERATED_CONFIG, JSON.stringify(config, null, 2) + '\n');
  try {
    const builder = path.join(ROOT, 'node_modules', '.bin', 'electron-builder');
    if (!fs.existsSync(builder)) fail('electron-builder is missing. Run npm ci first.');
    console.log('[Aura Player] Building only the Debian 13 x86_64 DEB target.');
    run(builder, ['--config', GENERATED_CONFIG, '--linux', 'deb', '--x64', '--publish', 'never']);
  } finally {
    fs.rmSync(GENERATED_CONFIG, { force: true });
  }

  const artifacts = fs.readdirSync(RELEASE_DIR).filter((name) => name.toLowerCase().endsWith('.deb'));
  if (artifacts.length !== 1) {
    fail('Expected exactly one DEB in release/, found ' + artifacts.length + ': ' + (artifacts.join(', ') || '(none)'));
  }
  const file = path.join(RELEASE_DIR, artifacts[0]);
  const fields = validateDeb(file, packageJson.version);
  console.log('\n[Aura Player] Debian package created and structurally validated:');
  console.log('  File: ' + file);
  console.log('  Package: ' + fields.Package);
  console.log('  Version: ' + fields.Version);
  console.log('  Architecture: ' + fields.Architecture);
  console.log('  Depends: ' + fields.Depends);
}

if (require.main === module) {
  try {
    build();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = {
  DEB_DEPENDENCIES,
  requireDebianBuildHost,
  parseControlFields,
  validateNativeRuntime,
  validateDeb,
  build,
};
