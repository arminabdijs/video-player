'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { getShortcutKey, isMediaPlaying } = require('../scripts/player-input.js');

test('letter shortcuts use physical keys regardless of the active keyboard layout', () => {
  assert.equal(getShortcutKey({ code: 'KeyK', key: 'ک' }), 'k');
  assert.equal(getShortcutKey({ code: 'KeyF', key: 'ب' }), 'f');
  assert.equal(getShortcutKey({ code: 'KeyS', key: 'س', ctrlKey: true }), 's');
});

test('top-row and numpad digits are stable with localized key values', () => {
  assert.equal(getShortcutKey({ code: 'Digit3', key: '۳' }), '3');
  assert.equal(getShortcutKey({ code: 'Numpad7', key: '٧' }), '7');
  assert.equal(getShortcutKey({ code: '', key: '٣' }), '3');
});

test('navigation keys are normalized from physical key codes', () => {
  assert.equal(getShortcutKey({ code: 'ArrowLeft', key: 'ArrowLeft' }), 'arrowleft');
  assert.equal(getShortcutKey({ code: 'ArrowRight', key: 'ArrowRight' }), 'arrowright');
  assert.equal(getShortcutKey({ code: 'Escape', key: 'Escape' }), 'escape');
  assert.equal(getShortcutKey({ code: 'Home', key: 'Home' }), 'home');
  assert.equal(getShortcutKey({ code: 'End', key: 'End' }), 'end');
  assert.equal(getShortcutKey({ code: 'Space', key: ' ' }), ' ');
});

test('speed and help shortcuts preserve their physical punctuation keys', () => {
  assert.equal(getShortcutKey({ code: 'BracketLeft', key: 'ج' }), '[');
  assert.equal(getShortcutKey({ code: 'BracketRight', key: 'چ' }), ']');
  assert.equal(getShortcutKey({ code: 'Comma', key: '،' }), ',');
  assert.equal(getShortcutKey({ code: 'Period', key: '٫' }), '.');
  assert.equal(getShortcutKey({ code: 'Equal', key: '=', shiftKey: true }), '+');
  assert.equal(getShortcutKey({ code: 'Slash', key: '/', shiftKey: true }), '?');
});

test('media playback state is read from the active media source', () => {
  assert.equal(isMediaPlaying({ paused: false, ended: false }), true);
  assert.equal(isMediaPlaying({ paused: false, ended: true }), false);
  assert.equal(isMediaPlaying({ paused: true, ended: false }), false);
  assert.equal(isMediaPlaying(null), false);
});


test('player focus returns after a video selection without stealing editable input focus', () => {
  const { shouldFocusPlayerAfterSelection } = require('../scripts/player-input.js');
  const textInput = { closest: (selector) => selector.includes('input') ? {} : null };
  const button = { closest: () => null };
  const fileInput = {};

  assert.equal(shouldFocusPlayerAfterSelection(button, fileInput, null), true);
  assert.equal(shouldFocusPlayerAfterSelection(textInput, fileInput, null), false);
  assert.equal(shouldFocusPlayerAfterSelection(fileInput, fileInput, null), true);
});
