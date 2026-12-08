'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const OverlayManager = require('../scripts/player-overlay-manager');

test('Escape dismisses exactly the highest-priority open surface', () => {
  const closed = [];
  const layers = [
    { id: 'playlist', priority: 10, open: true, dismiss: () => closed.push('playlist') },
    { id: 'subtitle-menu', priority: 30, open: true, dismiss: () => closed.push('subtitle-menu') },
    { id: 'context-menu', priority: 40, open: true, dismiss: () => closed.push('context-menu') },
  ];

  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers }), {
    type: 'dismiss-layer',
    layerId: 'context-menu',
  });
  assert.equal(OverlayManager.dismissTopmost(layers), 'context-menu');
  assert.deepEqual(closed, ['context-menu']);
});

test('closed surfaces never intercept Escape', () => {
  const layers = [
    { id: 'playlist', priority: 10, open: false, dismiss() {} },
    { id: 'subtitle-menu', priority: 30, open: false, dismiss() {} },
  ];
  assert.equal(OverlayManager.getTopmost(layers), null);
  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers }), { type: 'pause' });
});

test('Escape pauses playback when no surface or fullscreen mode is open', () => {
  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers: [] }), { type: 'pause' });
});

test('Escape exits fullscreen only after all transient surfaces are closed', () => {
  const layers = [{ id: 'playlist', priority: 10, open: true, dismiss() {} }];
  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers, isFullscreen: true }), {
    type: 'dismiss-layer',
    layerId: 'playlist',
  });
  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers: [], isFullscreen: true }), {
    type: 'exit-fullscreen',
  });
});

test('Escape does not steal focus from an editor when no surface is open', () => {
  assert.deepEqual(OverlayManager.resolveEscapeAction({ layers: [], isEditable: true }), {
    type: 'ignore',
  });
});

test('equal-priority surfaces use the most recently registered surface as topmost', () => {
  const layers = [
    { id: 'subtitle-menu', priority: 20, open: true, dismiss() {} },
    { id: 'speed-menu', priority: 20, open: true, dismiss() {} },
  ];
  assert.equal(OverlayManager.getTopmost(layers).id, 'speed-menu');
});
