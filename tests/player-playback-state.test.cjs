'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const playerSource = fs.readFileSync(
  path.join(__dirname, '..', 'scripts', 'script.js'),
  'utf8',
);

test('the player resolves keyboard shortcuts through physical key codes', () => {
  assert.match(playerSource, /playerInput\.getShortcutKey\(event\)/);
  assert.match(playerSource, /const seekDirection = key === 'arrowleft'/);
  assert.doesNotMatch(playerSource, /const key = event\.key\.toLowerCase\(\)/);
});

test('the active engine receives the saved playback rate after activation and metadata load', () => {
  assert.match(playerSource, /function applyCurrentPlaybackRateToEngine\(\)/);
  assert.match(playerSource, /if \(!wasActive\)[\s\S]*?applyCurrentPlaybackRateToEngine\(\)/);
  assert.match(playerSource, /video\.addEventListener\('loadedmetadata',[\s\S]*?applyCurrentPlaybackRateToEngine\(\)/);
});

test('stale media events cannot overwrite the actual active-engine play state', () => {
  assert.match(playerSource, /function isPlaybackActuallyActive\(\)/);
  assert.match(playerSource, /function syncPlaybackUi\(\)/);
  assert.match(playerSource, /video\.addEventListener\('pause',[\s\S]*?if \(isPlaybackActuallyActive\(\)\)/);
  assert.match(playerSource, /video\.addEventListener\('ended',[\s\S]*?if \(!video\.ended\)/);
  assert.match(playerSource, /releaseActiveVideoSource\(\);\s*setEmbeddedMpvActive\(true\)/);
});
