'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'scripts/script.js'), 'utf8');
const manager = fs.readFileSync(path.join(root, 'scripts/player-overlay-manager.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/ux-polish.css'), 'utf8');

test('overlay manager is loaded before the player script', () => {
  const managerIndex = html.indexOf('scripts/player-overlay-manager.js');
  const playerIndex = html.indexOf('scripts/script.js');
  assert.ok(managerIndex >= 0);
  assert.ok(playerIndex > managerIndex);
  assert.match(script, /const overlayManager = window\.AuraOverlayManager/);
});

test('Escape uses the centralized one-layer decision and never closes every panel at once', () => {
  assert.match(script, /overlayManager\?\.resolveEscapeAction\(/);
  assert.match(script, /dismissTopmostPlayerSurface\(\{ restoreFocus: true \}\)/);
  assert.match(script, /action\?\.type === 'pause'/);
  assert.match(script, /function pausePlaybackFromEscape\(\)/);
  assert.match(script, /commandEmbeddedMpv\(\{ type: 'pause' \}\)/);
  assert.match(script, /video\.pause\(\)/);
  assert.doesNotMatch(script, /case 'escape':[\s\S]{0,240}closeSubtitleMenu\(\)[\s\S]{0,160}livePlaylistDrawer\.classList\.remove/);
});

test('Escape closes one topmost surface at a time and protects editable fields', () => {
  assert.match(script, /function getPlayerSurfaceLayers\(\)/);
  assert.match(script, /id: 'quick-menu',[\s\S]{0,80}priority: 100/);
  assert.match(script, /id: 'keyboard-help',[\s\S]{0,80}priority: 90/);
  assert.match(script, /id: 'playlist-drawer',[\s\S]{0,80}priority: 60/);
  assert.match(script, /function isEditablePlayerTarget\(target\)/);
  assert.match(script, /if \(event\.isComposing \|\| isEditablePlayerTarget\(target\)\) return/);
});

test('one outside-pointer handler dismisses only the highest-priority external surface', () => {
  assert.match(script, /document\.addEventListener\('pointerdown', handlePlayerSurfaceOutsidePointer\)/);
  assert.match(script, /function handlePlayerSurfaceOutsidePointer\(event\)/);
  assert.match(script, /overlayManager\?\.getTopmost\(layers\)/);
  assert.doesNotMatch(script, /document\.addEventListener\('click', \(event\) => \{[\s\S]{0,420}closeSubtitleMenu\(\);[\s\S]{0,240}closeSpeedMenu\(\);[\s\S]{0,240}livePlaylistDrawer\.classList\.remove/);
});

test('playlist button toggles the drawer and close restores focus', () => {
  assert.match(script, /function openPlaylistDrawer\(\)/);
  assert.match(script, /function closePlaylistDrawer\(\{ restoreFocus = false \} = \{\}\)/);
  assert.match(script, /if \(livePlaylistDrawer\.classList\.contains\('open'\)\) closePlaylistDrawer\(\);\s*else openPlaylistDrawer\(\);/);
  assert.match(script, /closePlaylistDrawer\(\{ restoreFocus: true \}\)/);
  assert.match(script, /closePlaylistDrawer\(\{ restoreFocus: true \}\);\\s*clearControlsTimer\(\)/);
  assert.match(html, /aria-controls="livePlaylistDrawer" aria-expanded="false"/);
});

test('playlist search filters rows without destroying the complete playback list', () => {
  assert.match(html, /id="drawerSearchInput"/);
  assert.match(html, /id="drawerSearchClearBtn"/);
  assert.match(html, /id="drawerResultCount"/);
  assert.match(script, /const allPlaylist = currentFolderVideos/);
  assert.match(script, /allPlaylist\.filter\(/);
  assert.match(script, /playIndex\(globalIndex, allPlaylist\)/);
  assert.match(script, /drawerSearchClearBtn\?\.addEventListener\('click'/);
});

test('playlist drawer resize is keyboard and pointer accessible', () => {
  assert.match(html, /id="drawerResizeHandle" role="separator" aria-orientation="vertical"/);
  assert.match(script, /drawerResizeHandle\?\.addEventListener\('pointerdown'/);
  assert.match(script, /drawerResizeHandle\?\.addEventListener\('pointermove'/);
  assert.match(script, /drawerResizeHandle\?\.addEventListener\('keydown'/);
  assert.match(script, /localStorage\.setItem\(DRAWER_WIDTH_STORAGE/);
  assert.match(css, /\.drawer-resize-handle:focus-visible/);
});

test('menus publish accessible open state and return focus when dismissed', () => {
  assert.match(script, /subtitleMenu\.setAttribute\('aria-hidden', 'false'\)/);
  assert.match(script, /subtitleMenu\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(script, /speedMenu\.setAttribute\('aria-hidden', 'false'\)/);
  assert.match(script, /speedMenu\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(script, /target\?\.focus\?\.\(\{ preventScroll: true \}\)/);
  assert.match(script, /panel\.setAttribute\('aria-hidden', 'true'\)/);
  assert.match(script, /keyboardHelpPanel\.setAttribute\('aria-hidden', 'false'\)/);
  assert.match(script, /speedInput\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(script, /drawerSearchInput\?\.focus\(\{ preventScroll: true \}\)/);
});

test('long playlist filenames wrap to two readable lines instead of collapsing to a fragment', () => {
  assert.match(css, /\.drawer-v-name\s*\{[\s\S]{0,800}-webkit-line-clamp:\s*2/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
});

test('keyboard shortcut help documents the revised Escape behavior', () => {
  assert.match(script, /بستن پنجرهٔ بالایی؛ در نبود پنجره توقف پخش/);
});
