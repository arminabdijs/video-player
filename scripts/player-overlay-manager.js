'use strict';

(function attachAuraPlayerOverlayManager(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AuraOverlayManager = api;
}(typeof window !== 'undefined' ? window : globalThis, () => {
  function getTopmost(layers = []) {
    return layers
      .filter((layer) => layer && layer.open)
      .map((layer, index) => ({ layer, index }))
      .sort((a, b) => {
        const priority = Number(b.layer.priority || 0) - Number(a.layer.priority || 0);
        return priority || b.index - a.index;
      })[0]?.layer || null;
  }

  function resolveEscapeAction({ layers = [], isEditable = false, isFullscreen = false } = {}) {
    const topmost = getTopmost(layers);
    if (topmost) return { type: 'dismiss-layer', layerId: topmost.id };
    if (isEditable) return { type: 'ignore' };
    // Escape is intentionally a pause fallback when there is no transient surface.
    // Fullscreen is a player state, not a dismissible window; F toggles it.
    return { type: 'pause' };
  }

  function dismissTopmost(layers = [], options = {}) {
    const topmost = getTopmost(layers);
    if (!topmost || typeof topmost.dismiss !== 'function') return null;
    topmost.dismiss(options);
    return topmost.id || null;
  }

  return Object.freeze({ getTopmost, resolveEscapeAction, dismissTopmost });
}));
