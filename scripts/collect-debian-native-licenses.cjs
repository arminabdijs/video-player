'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const NATIVE_DIST = path.join(ROOT, 'native', 'dist');
const LIB_DIR = path.join(NATIVE_DIST, 'lib');
const LICENSE_DIR = path.join(NATIVE_DIST, 'licenses', 'debian');

function fail(message) {
  throw new Error('[Aura Player] Debian license collection failed: ' + message);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    fail(command + ' ' + args.join(' ') + ' failed: ' + (result.error?.message || result.stderr || ('exit ' + result.status)));
  }
  return String(result.stdout || '').trim();
}

function parseLdconfig(output) {
  const libraries = new Map();
  for (const line of String(output || '').split(/\r?\n/)) {
    const match = line.match(/^\s*(\S+)\s+\([^)]*\)\s+=>\s+(\S+)\s*$/);
    if (match && !libraries.has(match[1])) libraries.set(match[1], match[2]);
  }
  return libraries;
}

function owningPackage(filePath) {
  const result = spawnSync('dpkg-query', ['-S', filePath], { encoding: 'utf8', maxBuffer: 1024 * 1024 });
  if (result.error || result.status !== 0) return null;
  const first = String(result.stdout || '').split(/\r?\n/).find(Boolean) || '';
  const match = first.match(/^(.+?):\s+\//);
  return match ? match[1].trim() : null;
}

function collect() {
  if (!fs.existsSync(LIB_DIR)) fail('Bundled runtime library directory is missing: ' + LIB_DIR);
  const files = fs.readdirSync(LIB_DIR).filter((name) => name.endsWith('.so') || /\.so\./.test(name)).sort();
  if (!files.length) fail('No bundled shared libraries were found.');

  const ldconfig = parseLdconfig(run('ldconfig', ['-p']));
  fs.mkdirSync(LICENSE_DIR, { recursive: true });
  for (const oldFile of fs.readdirSync(LICENSE_DIR)) {
    fs.rmSync(path.join(LICENSE_DIR, oldFile), { recursive: true, force: true });
  }

  const packages = new Map();
  const mapped = [];
  const unresolved = [];

  for (const soname of files) {
    const source = ldconfig.get(soname);
    if (!source || !fs.existsSync(source)) {
      unresolved.push(soname + ': no ldconfig source path');
      continue;
    }
    const realSource = fs.realpathSync(source);
    const owner = owningPackage(realSource) || owningPackage(source);
    if (!owner) {
      unresolved.push(soname + ': no owning Debian package for ' + realSource);
      continue;
    }
    packages.set(owner, true);
    mapped.push({ soname, source: realSource, package: owner });
  }

  if (unresolved.length) fail('Could not identify the Debian source package for every bundled library:\n' + unresolved.join('\n'));

  const packageLines = [];
  for (const packageName of [...packages.keys()].sort()) {
    const version = run('dpkg-query', ['-W', '-f=\${Version}', packageName]);
    const documentationName = packageName.split(':')[0];
    const copyrightFile = path.join('/usr/share/doc', documentationName, 'copyright');
    if (!fs.existsSync(copyrightFile)) {
      fail('Debian copyright file missing for ' + packageName + ': ' + copyrightFile);
    }
    const safeName = packageName.replace(/[^A-Za-z0-9.+_-]/g, '_');
    fs.copyFileSync(copyrightFile, path.join(LICENSE_DIR, safeName + '.copyright'));
    packageLines.push(packageName + '=' + version);
  }

  const osRelease = fs.readFileSync('/etc/os-release', 'utf8');
  const versionId = osRelease.match(/^VERSION_ID=(?:"([^"]+)"|([^\n]+))$/m);
  const codename = osRelease.match(/^VERSION_CODENAME=(.+)$/m);
  const manifest = [
    'Aura Player Debian native runtime licensing manifest',
    'Distribution version: ' + ((versionId && (versionId[1] || versionId[2])) || 'unknown'),
    'Distribution codename: ' + ((codename && codename[1]) || 'unknown'),
    '',
    'Bundled shared-library source packages:',
    ...packageLines,
    '',
    'Bundled runtime library mapping:',
    ...mapped.map((entry) => entry.soname + ' <- ' + entry.package + ' (' + entry.source + ')'),
    '',
    'Copyright files for these Debian binary packages are included beside this manifest.',
    'The corresponding Debian source packages are available from the configured Debian repositories.',
  ].join('\n') + '\n';

  fs.writeFileSync(path.join(LICENSE_DIR, 'BUILD-MANIFEST.txt'), manifest);
  console.log('[Aura Player] Collected ' + packages.size + ' Debian copyright notices for ' + mapped.length + ' bundled shared libraries.');
}

if (require.main === module) {
  try {
    collect();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { parseLdconfig, owningPackage, collect };
