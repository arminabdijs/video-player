(function attachAuraNativeVideoFit(root) {
  'use strict';

  function positiveFinite(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  }

  function computeFitRect(sourceWidth, sourceHeight, containerWidth, containerHeight, mode = 'contain') {
    const sourceW = positiveFinite(sourceWidth);
    const sourceH = positiveFinite(sourceHeight);
    const containerW = positiveFinite(containerWidth);
    const containerH = positiveFinite(containerHeight);

    if (!sourceW || !sourceH || !containerW || !containerH) return null;

    let width = containerW;
    let height = containerH;
    const sourceAspect = sourceW / sourceH;
    const containerAspect = containerW / containerH;

    switch (mode) {
      case 'cover':
        if (sourceAspect > containerAspect) {
          height = containerH;
          width = height * sourceAspect;
        } else {
          width = containerW;
          height = width / sourceAspect;
        }
        break;

      case 'fill':
        // Deliberately use the complete stage even when this distorts the image.
        break;

      case 'contain':
      default:
        if (sourceAspect > containerAspect) {
          width = containerW;
          height = width / sourceAspect;
        } else {
          height = containerH;
          width = height * sourceAspect;
        }
        break;
    }

    return {
      left: (containerW - width) / 2,
      top: (containerH - height) / 2,
      width,
      height,
    };
  }

  const api = Object.freeze({ computeFitRect });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.auraNativeVideoFit = api;
})(typeof window !== 'undefined' ? window : globalThis);
