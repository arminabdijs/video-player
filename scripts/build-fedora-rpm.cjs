'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ensureNativeRuntime } = require('./build-linux-packages.cjs');

const ROOT = path.resolve(__dirname, '..');
const RELEASE = path.join(ROOT, 'release');

function fail(message) {
  throw new Error(`[Aura Player] ${message}`);
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
    windowsHide: true,
  });
  if (result.error) fail(`Could not start ${command}: ${result.error.message}`);
  if (result.signal) fail(`${command} terminated by signal ${result.signal}`);
  if (result.status !== 0) fail(`${command} ${args.join(' ')} failed with exit code ${result.status ?? 1}`);
  return result;
}

function requireFedoraHost() {
  if (process.platform !== 'linux') {
    fail('The Fedora RPM must be built on a Linux host running Fedora.');
  }
  if (!fs.existsSync('/etc/fedora-release')) {
    fail('This RPM build is intentionally restricted to Fedora so its dependency metadata is generated against the Fedora runtime.');
  }
}

function requireRpmTools() {
  for (const command of ['rpm', 'rpmbuild']) {
    const result = spawnSync(command, ['--version'], { encoding: 'utf8', stdio: 'ignore' });
    if (result.error || result.status !== 0) {
      fail(`Missing Fedora RPM build tool: ${command}. Install it with: sudo dnf install rpm rpm-build`);
    }
  }
}

function resolveElectronBuilder() {
  const executable = path.join(ROOT, 'node_modules', '.bin', process.platform === 'win32' ? 'electron-builder.cmd' : 'electron-builder');
  if (!fs.existsSync(executable)) fail('electron-builder is missing. Run npm ci first.');
  return executable;
}

function listAndValidateArtifact() {
  if (!fs.existsSync(RELEASE)) fail('The release directory was not created.');
  const artifacts = fs.readdirSync(RELEASE).filter((name) => name.toLowerCase().endsWith('.rpm')).sort();
  if (artifacts.length !== 1) {
    fail(`Expected exactly one x64 Fedora RPM in release/, found ${artifacts.length}: ${artifacts.join(', ') || '(none)'}`);
  }
  const file = path.join(RELEASE, artifacts[0]);
  const query = spawnSync('rpm', ['-qp', '--qf', '%{NAME}\n%{VERSION}\n%{ARCH}\n%{SUMMARY}\n', file], {
    encoding: 'utf8',
    windowsHide: true,
  });
  if (query.error || query.status !== 0) fail(`RPM validation failed: ${query.stderr || query.error?.message || 'rpm -qp returned an error'}`);
  const [name, version, arch, summary] = query.stdout.trim().split(/\r?\n/);
  if (!name || !version || arch !== 'x86_64' || !summary) {
    fail(`RPM metadata is incomplete or architecture is incorrect: ${query.stdout}`);
  }
  const requires = spawnSync('rpm', ['-qpR', file], { encoding: 'utf8', windowsHide: true });
  if (requires.error || requires.status !== 0) fail(`Could not inspect RPM runtime requirements: ${requires.stderr || requires.error?.message}`);
  console.log('\n[Aura Player] Fedora RPM validated:');
  console.log(`  File: ${file}`);
  console.log(`  Package: ${name}`);
  console.log(`  Version: ${version}`);
  console.log(`  Architecture: ${arch}`);
  console.log(`  Summary: ${summary}`);
  console.log('  Runtime requirements:');
  for (const requirement of requires.stdout.trim().split(/\r?\n/).filter(Boolean)) console.log(`    - ${requirement}`);
}

function main() {
  requireFedoraHost();
  requireRpmTools();
  ensureNativeRuntime();
  fs.mkdirSync(RELEASE, { recursive: true });
  for (const name of fs.readdirSync(RELEASE).filter((entry) => entry.toLowerCase().endsWith('.rpm'))) {
    fs.unlinkSync(path.join(RELEASE, name));
  }
  const builder = resolveElectronBuilder();
  console.log('[Aura Player] Building the native x86_64 Fedora RPM (no AppImage or DEB target).');
  run(builder, ['--linux', 'rpm', '--x64', '--publish', 'never']);
  listAndValidateArtifact();
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { requireFedoraHost, requireRpmTools };
