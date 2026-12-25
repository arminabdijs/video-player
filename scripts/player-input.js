'use strict';

(function attachAuraPlayerInput(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AuraPlayerInput = api;
})(typeof window !== 'undefined' ? window : null, () => {
  const DIGIT_TRANSLATION = {
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  };

  const NAMED_KEYS = {
    Escape: 'escape', Esc: 'escape',
    ArrowLeft: 'arrowleft', ArrowRight: 'arrowright',
    ArrowUp: 'arrowup', ArrowDown: 'arrowdown',
    Home: 'home', End: 'end',
    PageUp: 'pageup', PageDown: 'pagedown',
    Enter: 'enter', Tab: 'tab',
    Backspace: 'backspace', Delete: 'delete', Insert: 'insert',
    ' ': ' ', Spacebar: ' ',
  };

  function normalizeFallbackKey(value) {
    if (typeof value !== 'string' || value.length === 0) return '';
    if (Object.prototype.hasOwnProperty.call(NAMED_KEYS, value)) return NAMED_KEYS[value];
    return [...value].map((character) => DIGIT_TRANSLATION[character] || character).join('').toLowerCase();
  }

  function getShortcutKey(event) {
    if (!event || typeof event !== 'object') return '';
    const code = typeof event.code === 'string' ? event.code : '';

    // KeyboardEvent.code is based on the physical key, not the active layout.
    if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
    if (/^(?:Digit|Numpad)[0-9]$/.test(code)) return code.slice(-1);
    if (/^Arrow(?:Left|Right|Up|Down)$/.test(code)) return code.toLowerCase();

    if (code === 'Escape') return 'escape';
    if (code === 'Home') return 'home';
    if (code === 'End') return 'end';
    if (code === 'Space') return ' ';
    if (code === 'BracketLeft') return '[';
    if (code === 'BracketRight') return ']';
    if (code === 'Comma') return ',';
    if (code === 'Period' || code === 'NumpadDecimal') return '.';
    if (code === 'Slash') return event.shiftKey ? '?' : '/';
    if (code === 'Equal' || code === 'NumpadEqual') return event.shiftKey ? '+' : '=';
    if (code === 'NumpadAdd') return '+';
    if (code === 'Minus' || code === 'NumpadSubtract') return '-';

    return normalizeFallbackKey(event.key);
  }

  function shouldFocusPlayerAfterSelection(activeElement, fileInput, folderInput) {
    if (activeElement === fileInput || activeElement === folderInput) return true;

    const editable = activeElement?.closest?.(
      "input, textarea, select, [contenteditable='true'], [role='textbox']"
    );
    return !editable;
  }

  function isMediaPlaying(media) {
    return Boolean(media && media.paused === false && media.ended !== true);
  }

  return Object.freeze({ getShortcutKey, isMediaPlaying, shouldFocusPlayerAfterSelection: shouldFocusPlayerAfterSelection });
});
