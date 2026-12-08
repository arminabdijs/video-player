'use strict';

(function registerAuraLibrarySort(root) {
  const MODES = new Set(['name-asc', 'name-desc', 'size-desc', 'date-desc', 'subtitles-first']);
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

  function normalizeMode(mode) {
    return MODES.has(mode) ? mode : 'name-asc';
  }

  function getSize(item) {
    return Math.max(0, Number(item?.size ?? item?.file?.size) || 0);
  }

  function getModified(item) {
    return Math.max(0, Number(item?.file?.lastModified) || 0);
  }

  function sortVideos(items, requestedMode) {
    const mode = normalizeMode(requestedMode);
    return [...(Array.isArray(items) ? items : [])].sort((a, b) => {
      let comparison = 0;
      if (mode === 'name-desc') {
        comparison = collator.compare(String(b?.name || ''), String(a?.name || ''));
      } else if (mode === 'size-desc') {
        comparison = getSize(b) - getSize(a);
      } else if (mode === 'date-desc') {
        comparison = getModified(b) - getModified(a);
      } else if (mode === 'subtitles-first') {
        comparison = (Number(b?.subFiles?.length) || 0) - (Number(a?.subFiles?.length) || 0);
      } else {
        comparison = collator.compare(String(a?.name || ''), String(b?.name || ''));
      }
      return comparison || collator.compare(String(a?.name || ''), String(b?.name || ''));
    });
  }

  const api = Object.freeze({ normalizeMode, sortVideos });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AuraLibrarySort = api;
})(typeof window !== 'undefined' ? window : globalThis);
