'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'ux-polish.css'), 'utf8');

test('UX refinement stylesheet is loaded after the core design system', () => {
  const core = html.indexOf('./css/style.css');
  const refinement = html.indexOf('./css/ux-polish.css');
  assert.ok(core >= 0, 'core stylesheet must be present');
  assert.ok(refinement > core, 'UX refinement must load after core styles');
});

test('library sorting is discoverable and its helper loads before the player logic', () => {
  assert.match(html, /id="librarySort"/);
  assert.match(html, /\.\/scripts\/library-sort\.js/);
  assert.match(css, /\.library-sort-control/);
});

test('video poster cards use native keyboard-operable button semantics', () => {
  const script = fs.readFileSync(path.join(root, 'scripts', 'script.js'), 'utf8');
  const start = script.indexOf('function createVideoCard(');
  const end = script.indexOf('function createFolderElement(', start);
  const factory = script.slice(start, end);
  assert.match(factory, /document\.createElement\('button'\)/);
  assert.match(factory, /card\.type = 'button'/);
  assert.match(factory, /aria-label/);
});

test('keyboard focus is visible for interactive controls', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /--aura-focus-ring/);
});

test('responsive layouts cover tablet, phone and narrow phone widths', () => {
  assert.match(css, /@media \(max-width: 900px\)/);
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.match(css, /@media \(max-width: 360px\)/);
});

test('reduced motion and forced-colors accessibility preferences are respected', () => {
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
});

test('video playback canvas and native player behavior are not overridden', () => {
  assert.doesNotMatch(css, /#nativeVideoCanvas\s*\{/);
  assert.doesNotMatch(css, /#video\s*\{/);
  assert.doesNotMatch(css, /\.m3-player-card\s*\{[^}]*animation/i);
});
