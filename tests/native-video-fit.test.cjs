'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { computeFitRect } = require('../scripts/native-video-fit.js');

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 0.01, message || `expected ${actual} to be near ${expected}`);
}

test('contain keeps the complete landscape frame visible and centers letterboxing', () => {
  const rect = computeFitRect(1920, 1080, 1200, 900, 'contain');
  close(rect.width, 1200);
  close(rect.height, 675);
  close(rect.left, 0);
  close(rect.top, 112.5);
});

test('cover expands the landscape frame beyond the stage and centers the crop', () => {
  const rect = computeFitRect(1920, 1080, 1200, 900, 'cover');
  close(rect.width, 1600);
  close(rect.height, 900);
  close(rect.left, -200);
  close(rect.top, 0);
});

test('fill uses the entire stage even when source and stage aspect ratios differ', () => {
  const rect = computeFitRect(1920, 1080, 1200, 900, 'fill');
  assert.deepEqual(rect, { left: 0, top: 0, width: 1200, height: 900 });
});

test('portrait sources are fitted and cropped correctly in a landscape stage', () => {
  const contain = computeFitRect(1080, 1920, 1600, 900, 'contain');
  close(contain.width, 506.25);
  close(contain.height, 900);
  close(contain.left, 546.875);
  close(contain.top, 0);

  const cover = computeFitRect(1080, 1920, 1600, 900, 'cover');
  close(cover.width, 1600);
  close(cover.height, 2844.444444);
  close(cover.left, 0);
  close(cover.top, -972.222222);
});

test('invalid dimensions return null rather than creating NaN or infinite CSS bounds', () => {
  assert.equal(computeFitRect(0, 1080, 1200, 900, 'cover'), null);
  assert.equal(computeFitRect(1920, 1080, Number.NaN, 900, 'cover'), null);
  assert.equal(computeFitRect(Infinity, 1080, 1200, 900, 'contain'), null);
});

test('unknown modes safely fall back to contain', () => {
  assert.deepEqual(
    computeFitRect(1920, 1080, 1200, 900, 'unexpected'),
    computeFitRect(1920, 1080, 1200, 900, 'contain'),
  );
});


test('fullscreen player fills the available viewport without 100vw scrollbar overflow', () => {
  const stylesheet = readFileSync(resolve(__dirname, '../css/style.css'), 'utf8');
  const fullscreenRules = stylesheet.match(/\.m3-player-card(?::fullscreen|:-webkit-full-screen|\.is-fullscreen)[\\s\\S]{0,700}?\\{/g) || [];

  assert.ok(fullscreenRules.length > 0, 'fullscreen player CSS rules must exist');
  assert.doesNotMatch(stylesheet, /(?:min-)?width:\\s*100vw\\b/i,
    'fullscreen must not use 100vw, which includes classic scrollbar width');
  assert.match(stylesheet, /\.m3-player-card:fullscreen[\\s\\S]{0,700}width:\\s*auto\\s*!important/i,
    'the fixed fullscreen stage should stretch between its left and right insets');
  assert.match(stylesheet, /\.m3-player-card:fullscreen[\\s\\S]{0,850}min-width:\\s*0\\s*!important/i,
    'the fullscreen stage must be allowed to shrink to the actual viewport width');
});
