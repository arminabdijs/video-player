'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('the shell and player workspace use the full available width on wide displays', () => {
  const css = read('css/style.css');
  assert.match(css, /AURA 2\.5 — FULL-WIDTH WORKSPACE/);
  assert.match(css, /\.m3-shell\s*\{[^}]*width:\s*100%\s*!important;[^}]*max-width:\s*none\s*!important;/s);
  assert.match(css, /\.m3-player-card\s*\{[^}]*width:\s*100%\s*!important;[^}]*max-width:\s*none\s*!important;/s);
});

test('fullscreen expands the complete player stage and its native Canvas to the viewport', () => {
  const css = read('css/style.css');
  const script = read('scripts/script.js');
  assert.match(css, /\.m3-player-card:fullscreen[\s\S]*?height:\s*100dvh\s*!important/);
  assert.match(css, /\.m3-player-card\.is-fullscreen\s*>\s*#nativeVideoCanvas/);
  assert.match(script, /playerStage\.requestFullscreen\(\{\s*navigationUI:\s*'hide'\s*\}\)/);
  assert.match(script, /fullscreenBtn\.setAttribute\('aria-pressed', String\(active\)\)/);
});

test('fullscreen always forces edge-to-edge cover and restores the saved mode on exit', () => {
  const script = read('scripts/script.js');
  const css = read('css/style.css');

  assert.match(script, /function isPlayerFullscreen\(\)[\s\S]*?document\.fullscreenElement === playerStage/);
  assert.match(script, /function getEffectiveAspectRatioMode\(\)[\s\S]*?mode\.value === 'cover'/);
  assert.match(script, /video\.style\.setProperty\('object-fit', mode\.value, 'important'\)/);
  assert.match(script, /const effectiveMode = getEffectiveAspectRatioMode\(\)/);
  assert.match(script, /function syncFullscreenUI\(\)[\s\S]*?updateAspectRatioUI\(\)[\s\S]*?requestNativeOutputResize\(\)/);
  assert.match(script, /if \(isPlayerFullscreen\(\)\) \{[\s\S]*?پرکردن قاب در تمام‌صفحه/);
  assert.match(css, /:fullscreen > #video[\s\S]*?object-fit:\s*cover\s*!important/);
});

test('contain, cover and fill use measured Canvas geometry in native MPV playback', () => {
  const script = read('scripts/script.js');
  const helper = read('scripts/native-video-fit.js');
  const html = read('index.html');
  assert.match(script, /video\.style\.setProperty\('object-fit', mode\.value, 'important'\)/);
  assert.match(script, /auraNativeVideoFit\?\.computeFitRect/);
  assert.match(script, /canvas\.style\.setProperty\(cssProperty, value, 'important'\)/);
  assert.match(script, /updateNativeVideoCanvasFit\(\)/);
  assert.doesNotMatch(script, /nativeVideoCanvas\.style\.objectFit\s*=\s*mode\.value/);
  assert.match(helper, /case 'cover'/);
  assert.match(helper, /case 'fill'/);
  assert.match(helper, /case 'contain'/);
  assert.match(html, /native-video-fit\.js/);
  assert.match(script, /ASPECT_RATIO_MODES\s*=\s*\[[\s\S]*?value:\s*'contain'[\s\S]*?value:\s*'cover'[\s\S]*?value:\s*'fill'/);
});

test('native output framebuffer preserves the decoded video aspect ratio within transfer bounds', () => {
  const native = read('native/mpv-frame-host/main.cpp');
  assert.match(native, /fitVideoOutputWithinBounds\(/);
  assert.match(native, /getDisplayDimensions\(mpv, sourceWidth, sourceHeight\)/);
  assert.match(native, /readPair\("dwidth", "dheight"\)/);
  assert.match(native, /readPair\("video-params\/dw", "video-params\/dh"\)/);
  assert.match(native, /readPair\("width", "height"\)/);
  assert.match(native, /framebuffer\.resize\(gl, outputSize\.first, outputSize\.second, preferFloatFramebuffer\)/);
  assert.match(native, /video-output-size/);
});

test('native poster frames also preserve the source aspect ratio', () => {
  const native = read('native/mpv-frame-host/main.cpp');
  assert.match(native, /posterOutputConfigured/);
  assert.match(native, /fitVideoOutputWithinBounds\(videoWidth, videoHeight, options\.width, options\.height\)/);
  assert.match(native, /aspect-correct native poster framebuffer/);
});

test('native frame presentation uploads the transferred buffer into a persistent WebGL texture', () => {
  const script = read('scripts/script.js');
  assert.match(script, /new Uint8ClampedArray\(frame\.data\)/);
  assert.match(script, /gl\.texSubImage2D\(gl\.TEXTURE_2D, 0, 0, 0, width, height, gl\.RGBA, gl\.UNSIGNED_BYTE, data\)/);
  assert.match(script, /textureWidth !== width \|\| textureHeight !== height/);
  assert.doesNotMatch(script, /nativeFrameImageData\.data\.set/);
});

test('additional MPV-oriented video extensions are recognized by library scanning and file picker', () => {
  const media = read('scripts/media-support.js');
  const html = read('index.html');
  for (const extension of ['264', '265', '266', 'fli', 'flc', 'r3d', 'smk', 'mod', 'tod', 'rec', 'yuv']) {
    assert.match(media, new RegExp(`'${extension}'`));
    assert.match(html, new RegExp(`\\.${extension}(?:[,\"]|$)`));
  }
});

test('HTML Picture-in-Picture uses the lightweight browser video window without promoting playback to MPV', () => {
  const script = read('scripts/script.js');
  const start = script.indexOf('async function togglePiP()');
  const endMatch = /\r?\n}\r?\n\r?\n\/\* =+\r?\n\s*FOLDER INPUT/.exec(script.slice(start));
  const end = endMatch ? start + endMatch.index : -1;
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const toggle = script.slice(start, end);
  assert.match(toggle, /if \(nativeMpvActive\)/);
  assert.match(toggle, /desktop\.setNativePictureInPicture\(!desktopPiPActive\)/);
  assert.match(toggle, /videoElement\.requestPictureInPicture\(\)/);
  assert.match(toggle, /document\.exitPictureInPicture\(\)/);
  assert.doesNotMatch(toggle, /tryDesktopMpvFallback/);
  assert.doesNotMatch(toggle, /openDocumentPictureInPicture/);
  assert.match(toggle, /same HTMLVideoElement/);
});

test('HTML and native playback advance the playlist once when the current video ends', () => {
  const script = read('scripts/script.js');
  assert.match(script, /let lastAutoAdvanceGeneration = -1/);
  assert.match(script, /video\.addEventListener\('ended'[\s\S]*?lastAutoAdvanceGeneration === playbackGeneration[\s\S]*?lastAutoAdvanceGeneration = playbackGeneration[\s\S]*?playNextVideo\(\)/);
  assert.match(script, /message\.eventName === 'ended'[\s\S]*?dispatchNativeMediaEvent\('ended'\)/);
});

test('Desktop PiP keeps playlist changes in the native session and synchronizes the title', () => {
  const script = read('scripts/script.js');
  const start = script.indexOf('async function startBrowserFirstDesktopPlayback');
  const end = script.indexOf('function playIndex', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const playback = script.slice(start, end);
  assert.match(playback, /if \(desktopPiPActive\)/);
  assert.match(playback, /await tryDesktopMpvFallback\(\)/);
  assert.ok(playback.indexOf('if (desktopPiPActive)') < playback.indexOf('await desktop.stopEmbeddedMpv'));
  const main = read('desktop/main.cjs');
  const preload = read('desktop/preload.cjs');
  const pipPreload = read('desktop/pip-preload.cjs');
  const pip = read('desktop/pip.js');
  assert.match(main, /aura:desktop-pip-title/);
  assert.match(preload, /setNativePictureInPictureTitle/);
  assert.match(pipPreload, /aura:pip-title/);
  assert.match(pip, /onTitle/);
});

test('Desktop PiP can promote external-path and local HTML media to embedded MPV', () => {
  const script = read('scripts/script.js');
  const start = script.indexOf('async function tryDesktopMpvFallback()');
  const end = script.indexOf("video.addEventListener('error'", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const fallback = script.slice(start, end);
  assert.match(fallback, /\(!item\?\.file && !item\?\.externalPath\)/);
  assert.match(fallback, /item\.externalPath \|\| desktop\.getPathForFile\(item\.file\)/);
  assert.match(fallback, /await desktop\.startEmbeddedMpv\(filePath, startTime/);
  assert.match(fallback, /setEmbeddedMpvActive\(true\)/);
});

test('HTML Document PiP retains a fixed viewport when the same video element changes source', () => {
  const script = read('scripts/script.js');
  const start = script.indexOf('async function openDocumentPictureInPicture()');
  const end = script.indexOf('async function togglePiP()', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const pip = script.slice(start, end);
  assert.match(pip, /requestWindow\(\{[\s\S]*?width: size\.width,[\s\S]*?height: size\.height/);
  assert.match(pip, /preferInitialWindowPlacement:\s*false/);
  assert.match(pip, /originalParent\.insertBefore\(placeholder, videoElement\)/);
  assert.match(pip, /shell\.append\(videoElement, topbar, controls\)/);
  assert.match(pip, /videoElement\.style|videoElement\.setAttribute\('style'/);
  assert.match(pip, /object-fit:contain/);
  assert.match(pip, /pipWindow\.addEventListener\('resize', onResize\)/);
  assert.match(pip, /width: Math\.round\(pipWindow\.innerWidth \|\| pipWindow\.outerWidth\)/);
  assert.match(pip, /height: Math\.round\(pipWindow\.innerHeight \|\| pipWindow\.outerHeight\)/);
  assert.match(pip, /const onPageHide = \(\) => \{\s*onResize\(\)/);
  assert.match(pip, /pipWindow\.addEventListener\('pagehide', onPageHide/);
  assert.doesNotMatch(pip, /pipWindow\.resizeTo|pipWindow\.resizeBy/);
  assert.match(script, /videoElement\.src = sourceUrl/);
  assert.match(script, /typeof window\.documentPictureInPicture\?\.requestWindow !== 'function'/);
});
test('native PiP can resize freely within the active display work area and persists user bounds', () => {
  const main = read('desktop/main.cjs');
  const pip = read('desktop/pip.html');
  const renderer = read('desktop/pip.js');
  assert.match(main, /function getPipSizeLimits\(referenceBounds\)/);
  assert.match(main, /maxWidth:\s*Math\.max\(1, area\.width\)/);
  assert.match(main, /maxHeight:\s*Math\.max\(1, area\.height\)/);
  assert.match(main, /function loadStoredPipBounds\(\)/);
  assert.match(main, /function persistPipBounds\(bounds\)/);
  assert.match(main, /fs\.renameSync\(temporaryPath, filePath\)/);
  assert.match(main, /pip-window\.json/);
  assert.doesNotMatch(main, /PIP_MAX_WIDTH|PIP_MAX_HEIGHT/);
  for (const direction of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']) {
    assert.match(pip, new RegExp(`data-pip-resize="${direction}"`));
  }
  assert.match(pip, /z-index:\s*20;[\s\S]*?width:\s*30px;[\s\S]*?height:\s*30px;/);
  assert.match(pip, /\.pip-resize-n, \.pip-resize-s[\s\S]*?height:\s*10px;/);
  assert.match(pip, /\.pip-resize-e, \.pip-resize-w[\s\S]*?width:\s*10px;/);
  assert.match(renderer, /window\.auraPip\?\.startResize\(direction, event\.screenX, event\.screenY\)/);
  assert.match(renderer, /window\.auraPip\?\.updateResize\(event\.screenX, event\.screenY\)/);
});

test('native video output dimension probing is throttled while codecs publish stream metadata', () => {
  const native = read('native/mpv-frame-host/main.cpp');
  assert.match(native, /auto nextOutputProbe = nextState/);
  assert.match(native, /nextOutputProbe = now \+ std::chrono::milliseconds\(100\)/);
  assert.match(native, /instead of every 2 ms SDL loop iteration/);
});

test('stylesheet cache key matches the current desktop UI release', () => {
  const html = read('index.html');
  const version = JSON.parse(read('package.json')).version;
  assert.match(html, new RegExp(`style\\.css\\?v=${version.replaceAll('.', '\\.')}`));
});


test('native renderer prefers display aspect dimensions for anamorphic and rotated sources', () => {
  const native = read('native/mpv-frame-host/main.cpp');
  assert.match(native, /mpv\x27s display dimensions[\s\S]*?sample-aspect-ratio and display transforms/);
  assert.match(native, /getDisplayDimensions\(mpv, videoWidth, videoHeight\)/);
});

test('JavaScript and CSS cache keys track the current UI version', () => {
  const html = read('index.html');
  const version = JSON.parse(read('package.json')).version;
  const escapedVersion = version.replaceAll('.', '\\.');
  assert.match(html, new RegExp(`style\\.css\\?v=${escapedVersion}`));
  assert.match(html, new RegExp(`script\\.js\\?v=${escapedVersion}`));
});

test('native Canvas fit is recalculated when frames, mode or the player viewport change', () => {
  const script = read('scripts/script.js');
  assert.match(script, /nativeFrameRenderer\.draw\(source, frame\.width, frame\.height\);\s*updateNativeVideoCanvasFit\(\)/);
  assert.match(script, /new ResizeObserver\(requestNativeOutputResize\)/);
  assert.match(script, /function requestNativeOutputResize\(\)\s*\{\s*updateNativeVideoCanvasFit\(\)/);
  assert.match(script, /function updateAspectRatioUI\(\)[\s\S]*?updateNativeVideoCanvasFit\(\)/);
  assert.match(script, /const STORAGE_ASPECT = 'aura_aspect_ratio_v2'/);
  assert.match(script, /let aspectRatioMode = 'cover'/);
});


test('fullscreen removes the document scrollbar gutter instead of leaving a black strip beside the player', () => {
  const stylesheet = read('css/style.css');
  const uxStylesheet = read('css/ux-polish.css');
  const script = read('scripts/script.js');
  const fullscreenBlocks = [...stylesheet.matchAll(/\.m3-player-card:fullscreen,[\s\S]*?\n\}/g)]
    .map(match => match[0]);
  const fixedFullscreen = [...fullscreenBlocks].reverse()
    .find(block => block.includes('position: fixed !important;'));

  assert.ok(fixedFullscreen, 'fixed fullscreen player rule must exist');
  assert.doesNotMatch(fixedFullscreen, /(?:min-)?width:\s*100vw\b/i);
  assert.match(fixedFullscreen, /inset:\s*0 !important;/);
  assert.match(fixedFullscreen, /width:\s*auto !important;/);
  assert.match(fixedFullscreen, /min-width:\s*0 !important;/);
  assert.match(script, /document\.documentElement\.classList\.toggle\('aura-player-fullscreen', active\)/);
  assert.match(script, /document\.body\?\.classList\.toggle\('aura-player-fullscreen', active\)/);
  assert.match(stylesheet, /html\.aura-player-fullscreen,[\s\S]*?overflow:\s*hidden\s*!important/);
  assert.match(stylesheet, /html\.aura-player-fullscreen::-webkit-scrollbar[\s\S]*?width:\s*0\s*!important/);
  assert.match(uxStylesheet, /html\s*\{[^}]*scrollbar-gutter:\s*stable\s*;/s,
    'the regression test must cover the real root rule that reserves the gutter');
  assert.match(uxStylesheet, /html\.aura-player-fullscreen,[\s\S]*?scrollbar-gutter:\s*auto\s*!important/,
    'fullscreen must override stable gutter reservation, not merely hide the scrollbar');
});
