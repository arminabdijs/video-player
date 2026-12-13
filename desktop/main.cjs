'use strict';

const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { EmbeddedMpvHost } = require('./embedded-mpv-host.cjs');
const { isTrustedApplicationDocument, isTrustedRendererEvent } = require('./trusted-renderer.cjs');
const { findMediaArgument, describeMediaFile } = require('./media-arguments.cjs');

const APP_ROOT = app.getAppPath();
let mainWindow = null;
const playerWindows = new Map();
let pipWindow = null;
let pipOwnerState = null;
let pipResizeTimer = null;
let pipBoundsPersistTimer = null;
let pipResizeState = null;
let lastPipBounds = null;

const PIP_MIN_WIDTH = 320;
const PIP_MIN_HEIGHT = 180;
const PIP_BOUNDS_FILE = 'pip-window.json';
const PIP_RESIZE_DIRECTIONS = new Set(['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']);
let isQuitting = false;
let lastGpuFeatureSnapshot = '';

function reportGpuFeatureStatus() {
  try {
    const features = app.getGPUFeatureStatus() || {};
    const snapshot = {
      hardwareAcceleration: app.isHardwareAccelerationEnabled(),
      gpuCompositing: features.gpu_compositing || 'unknown',
      rasterization: features.rasterization || 'unknown',
      videoDecode: features.video_decode || 'unknown',
      vpxDecode: features.vpx_decode || 'unknown',
      webgl: features.webgl || 'unknown',
      webgl2: features.webgl2 || 'unknown',
    };
    const serialized = JSON.stringify(snapshot);
    if (serialized === lastGpuFeatureSnapshot) return;
    lastGpuFeatureSnapshot = serialized;
    console.info('[Aura Player] Chromium GPU feature status:', serialized);
  } catch (error) {
    console.warn('[Aura Player] Chromium GPU feature status is not available yet:', error?.message || error);
  }
}

// Electron exposes these feature flags only after Chromium emits gpu-info-update.
app.on('gpu-info-update', reportGpuFeatureStatus);

if (process.platform === 'win32') {
  app.setAppUserModelId('info.arminabdi.aura-player');
}

// Keep Electron's Wayland app_id / X11 WM_CLASS identical to the installed
// info.arminabdi.aura-player.desktop launcher so GNOME groups the window
// under the correct icon instead of creating an unbranded second dock item.
if (process.platform === 'linux') {
  app.setDesktopName('info.arminabdi.aura-player');
}

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  function handleSecondInstance(commandLine) {
    const filePath = findMediaArgument(commandLine);
    if (filePath) {
      let state = getActivePlayerState();
      if (!state) state = createMainWindow();
      focusPlayerWindow(state.window);
      queueMediaFile(filePath, state);
      return;
    }

    // GNOME's dock "New Window" action launches the .desktop Exec entry a
    // second time without a media argument. Treat that launch as a real new
    // player window instead of focusing the existing instance.
    const state = createMainWindow();
    focusPlayerWindow(state.window);
  }

  app.on('second-instance', (_event, commandLine) => {
    if (app.isReady()) {
      handleSecondInstance(commandLine);
      return;
    }
    // Electron can deliver this event very early during startup. BrowserWindow
    // creation must wait until app.whenReady() has resolved.
    void app.whenReady().then(() => handleSecondInstance(commandLine));
  });

  app.whenReady().then(() => {
    lastPipBounds = loadStoredPipBounds();
    createMainWindow();
    registerEmbeddedMpvIpc();
    const initialFile = findMediaArgument(process.argv);
    if (initialFile) queueMediaFile(initialFile, getActivePlayerState());
  });
}

function getActivePlayerState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const active = playerWindows.get(mainWindow.webContents.id);
    if (active) return active;
  }
  const liveStates = [...playerWindows.values()].filter((state) =>
    state.window && !state.window.isDestroyed()
  );
  const fallback = liveStates[liveStates.length - 1] || null;
  mainWindow = fallback?.window || null;
  return fallback;
}

function focusPlayerWindow(window) {
  if (!window || window.isDestroyed()) return false;
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
  mainWindow = window;
  return true;
}

function createMainWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: '#141218',
    show: false,
    autoHideMenuBar: true,
    title: 'Aura Player',
    icon: path.join(APP_ROOT, 'assets', 'icons', 'aura-player.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });

  const state = {
    window,
    webContentsId: window.webContents.id,
    embeddedMpv: null,
    rendererReady: false,
    pendingMediaFiles: [],
    mainFrameTargetDetached: false,
  };
  state.embeddedMpv = new EmbeddedMpvHost({
    app,
    window,
    assertTrustedRenderer,
  });
  playerWindows.set(window.webContents.id, state);
  mainWindow = window;

  window.webContents.once('did-finish-load', () => {
    state.rendererReady = true;
    state.embeddedMpv?.attachFrameTarget('main', window);
    flushPendingMediaFiles(state);
  });
  window.once('ready-to-show', () => {
    if (!window.isDestroyed()) window.show();
  });
  window.on('focus', () => {
    if (!window.isDestroyed()) mainWindow = window;
  });
  window.on('minimize', () => {
    // Only the window that owns the current PiP session may detach its frame.
    const pipActive = Boolean(pipWindow && !pipWindow.isDestroyed() && pipOwnerState === state);
    if (pipActive && state.embeddedMpv?.detachFrameTarget('main')) {
      state.mainFrameTargetDetached = true;
    }
    state.embeddedMpv?.setFrameOutputEnabled(pipActive);
  });
  window.on('restore', () => {
    if (state.mainFrameTargetDetached && !window.isDestroyed()) {
      state.embeddedMpv?.attachFrameTarget('main', window);
      state.mainFrameTargetDetached = false;
    }
    state.embeddedMpv?.setFrameOutputEnabled(true);
    if (!window.isDestroyed() && !window.webContents.isDestroyed()) {
      window.webContents.send('aura:desktop-window-restored');
    }
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isTrustedApplicationDocument(targetUrl, path.join(APP_ROOT, 'index.html'))) {
      event.preventDefault();
    }
  });
  window.on('closed', () => {
    state.rendererReady = false;
    if (pipOwnerState === state && pipWindow && !pipWindow.isDestroyed()) pipWindow.close();
    playerWindows.delete(state.webContentsId);
    void state.embeddedMpv?.dispose();
    if (mainWindow === window) {
      const remaining = [...playerWindows.values()];
      mainWindow = remaining.length ? remaining[remaining.length - 1].window : null;
    }
  });

  void window.loadFile(path.join(APP_ROOT, 'index.html'));
  return state;
}

function getPipWorkArea(referenceBounds) {
  const display = referenceBounds
    ? screen.getDisplayMatching(referenceBounds)
    : screen.getPrimaryDisplay();
  return display.workArea || display.bounds;
}

function getPipSizeLimits(referenceBounds) {
  const area = getPipWorkArea(referenceBounds);
  return {
    minWidth: Math.min(PIP_MIN_WIDTH, area.width),
    minHeight: Math.min(PIP_MIN_HEIGHT, area.height),
    maxWidth: Math.max(1, area.width),
    maxHeight: Math.max(1, area.height),
  };
}

function clampPipValue(value, minimum, maximum) {
  const safeMaximum = Math.max(minimum, maximum);
  const numeric = Number(value);
  return Math.max(minimum, Math.min(safeMaximum, Math.round(Number.isFinite(numeric) ? numeric : minimum)));
}

function loadStoredPipBounds() {
  try {
    const filePath = path.join(app.getPath('userData'), PIP_BOUNDS_FILE);
    const stored = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!stored || !['x', 'y', 'width', 'height'].every((key) => Number.isFinite(Number(stored[key])))) {
      return null;
    }
    return {
      x: Math.round(Number(stored.x)),
      y: Math.round(Number(stored.y)),
      width: Math.round(Number(stored.width)),
      height: Math.round(Number(stored.height)),
    };
  } catch {
    return null;
  }
}

function persistPipBounds(bounds) {
  try {
    const directory = app.getPath('userData');
    fs.mkdirSync(directory, { recursive: true });
    const filePath = path.join(directory, PIP_BOUNDS_FILE);
    const temporaryPath = `${filePath}.tmp`;
    fs.writeFileSync(temporaryPath, JSON.stringify(bounds), 'utf8');
    fs.renameSync(temporaryPath, filePath);
  } catch (error) {
    console.warn('[Aura Player] Could not persist PiP window bounds:', error?.message || error);
  }
}

function getInitialPipBounds() {
  const stored = lastPipBounds;
  const primaryArea = screen.getPrimaryDisplay().workArea;
  const candidate = stored
    ? { x: stored.x, y: stored.y, width: stored.width, height: stored.height }
    : {
        x: primaryArea.x + primaryArea.width - 504,
        y: primaryArea.y + primaryArea.height - 294,
        width: 480,
        height: 270,
      };
  const area = getPipWorkArea(candidate);
  const limits = getPipSizeLimits(candidate);
  const width = clampPipValue(candidate.width, limits.minWidth, limits.maxWidth);
  const height = clampPipValue(candidate.height, limits.minHeight, limits.maxHeight);
  const maxX = Math.max(area.x, area.x + area.width - width);
  const maxY = Math.max(area.y, area.y + area.height - height);

  return {
    x: Math.max(area.x, Math.min(maxX, Math.round(Number(candidate.x) || area.x))),
    y: Math.max(area.y, Math.min(maxY, Math.round(Number(candidate.y) || area.y))),
    width,
    height,
  };
}

function rememberPipBounds(window = pipWindow, persistImmediately = false) {
  if (!window || window.isDestroyed()) return;
  const bounds = window.getBounds();
  const limits = getPipSizeLimits(bounds);
  lastPipBounds = {
    x: Math.round(bounds.x),
    y: Math.round(bounds.y),
    width: clampPipValue(bounds.width, limits.minWidth, limits.maxWidth),
    height: clampPipValue(bounds.height, limits.minHeight, limits.maxHeight),
  };

  if (pipBoundsPersistTimer) clearTimeout(pipBoundsPersistTimer);
  if (persistImmediately) {
    pipBoundsPersistTimer = null;
    persistPipBounds(lastPipBounds);
    return;
  }
  pipBoundsPersistTimer = setTimeout(() => {
    pipBoundsPersistTimer = null;
    if (lastPipBounds) persistPipBounds(lastPipBounds);
  }, 250);
  pipBoundsPersistTimer.unref?.();
}

function isTrustedPipResizeEvent(event) {
  if (!pipWindow || pipWindow.isDestroyed()) {
    pipResizeState = null;
    return false;
  }
  try {
    assertTrustedPipRenderer(event);
    return true;
  } catch (error) {
    console.warn('[Aura Player] Ignored an untrusted PiP resize event:', error?.message || error);
    return false;
  }
}

function beginNativePipResize(event, payload) {
  if (!isTrustedPipResizeEvent(event) || !PIP_RESIZE_DIRECTIONS.has(payload?.direction)) return false;

  const screenX = Number(payload?.screenX);
  const screenY = Number(payload?.screenY);
  if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return false;

  pipResizeState = {
    direction: payload.direction,
    pointerX: screenX,
    pointerY: screenY,
    bounds: pipWindow.getBounds(),
  };
  return true;
}

function updateNativePipResize(event, payload) {
  if (!isTrustedPipResizeEvent(event) || !pipResizeState) return;

  const screenX = Number(payload?.screenX);
  const screenY = Number(payload?.screenY);
  if (!Number.isFinite(screenX) || !Number.isFinite(screenY)) return;

  const state = pipResizeState;
  const deltaX = screenX - state.pointerX;
  const deltaY = screenY - state.pointerY;
  const { x: originalX, y: originalY, width: originalWidth, height: originalHeight } = state.bounds;
  const limits = getPipSizeLimits(state.bounds);
  let x = originalX;
  let y = originalY;
  let width = originalWidth;
  let height = originalHeight;

  if (state.direction.includes('e')) {
    width = clampPipValue(originalWidth + deltaX, limits.minWidth, limits.maxWidth);
  } else if (state.direction.includes('w')) {
    width = clampPipValue(originalWidth - deltaX, limits.minWidth, limits.maxWidth);
    x = originalX + originalWidth - width;
  }

  if (state.direction.includes('s')) {
    height = clampPipValue(originalHeight + deltaY, limits.minHeight, limits.maxHeight);
  } else if (state.direction.includes('n')) {
    height = clampPipValue(originalHeight - deltaY, limits.minHeight, limits.maxHeight);
    y = originalY + originalHeight - height;
  }

  const current = pipWindow.getBounds();
  if (current.x !== x || current.y !== y || current.width !== width || current.height !== height) {
    pipWindow.setBounds({ x, y, width, height });
    rememberPipBounds(pipWindow);
  }
}

function endNativePipResize(event) {
  if (!isTrustedPipResizeEvent(event)) return;
  pipResizeState = null;
  rememberPipBounds(pipWindow);
}

async function openNativePictureInPicture(event, ownerState) {
  const state = assertTrustedRenderer(event);
  const owner = ownerState || state;
  if (owner !== state || !owner?.embeddedMpv?.activeSession ||
      !owner.embeddedMpv.child || owner.embeddedMpv.child.killed) {
    throw new Error('برای باز کردن تصویر در تصویر، ابتدا یک ویدئوی دسکتاپ را در همین پنجره پخش کن.');
  }

  if (pipWindow && !pipWindow.isDestroyed()) {
    if (pipOwnerState !== owner) {
      throw new Error('ابتدا پنجرهٔ تصویر در تصویر متعلق به پنجرهٔ دیگر را ببند.');
    }
    pipWindow.setAlwaysOnTop(true, 'screen-saver');
    pipWindow.showInactive();
    pipWindow.moveTop();
    return { active: true };
  }

  const restoredBounds = getInitialPipBounds();
  const window = new BrowserWindow({
    ...restoredBounds,
    minWidth: getPipSizeLimits(restoredBounds).minWidth,
    minHeight: getPipSizeLimits(restoredBounds).minHeight,
    useContentSize: true,
    backgroundColor: '#08090d',
    show: false,
    frame: false,
    resizable: true,
    movable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    closable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    autoHideMenuBar: true,
    title: 'Aura Player — تصویر در تصویر',
    icon: path.join(APP_ROOT, 'assets', 'icons', 'aura-player.png'),
    webPreferences: {
      preload: path.join(__dirname, 'pip-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      webSecurity: true,
    },
  });
  pipWindow = window;
  pipOwnerState = owner;

  const keepOnTop = () => {
    if (!window.isDestroyed()) window.setAlwaysOnTop(true, 'screen-saver');
  };
  window.on('blur', keepOnTop);
  window.on('show', keepOnTop);
  window.on('move', () => rememberPipBounds(window));
  window.on('resize', () => {
    rememberPipBounds(window);
    schedulePipRenderResize();
  });
  window.on('close', () => rememberPipBounds(window, true));
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (navigationEvent, targetUrl) => {
    if (!isTrustedApplicationDocument(targetUrl, path.join(__dirname, 'pip.html'))) {
      navigationEvent.preventDefault();
    }
  });
  window.on('closed', () => {
    rememberPipBounds(window);
    pipResizeState = null;
    if (pipResizeTimer) {
      clearTimeout(pipResizeTimer);
      pipResizeTimer = null;
    }
    owner.embeddedMpv?.detachFrameTarget('pip');
    if (pipWindow === window) pipWindow = null;
    if (pipOwnerState === owner) pipOwnerState = null;
    if (owner.window && !owner.window.isDestroyed() && !owner.window.webContents.isDestroyed()) {
      if (owner.mainFrameTargetDetached && !owner.window.isMinimized()) {
        owner.embeddedMpv?.attachFrameTarget('main', owner.window);
        owner.mainFrameTargetDetached = false;
      }
      owner.window.webContents.send('aura:pip-state', { active: false });
    }
    if (owner.window?.isMinimized()) owner.embeddedMpv?.setFrameOutputEnabled(false);
  });

  try {
    await window.loadFile(path.join(__dirname, 'pip.html'));
    if (pipWindow !== window || window.isDestroyed() || pipOwnerState !== owner) {
      throw new Error('پنجرهٔ تصویر در تصویر بسته شد.');
    }
    owner.embeddedMpv.attachFrameTarget('pip', window);
    // The main player is dimmed while PiP is active. Stop copying every frame
    // into its hidden canvas; send one full-rate stream only to the visible PiP.
    if (owner.embeddedMpv.detachFrameTarget('main')) owner.mainFrameTargetDetached = true;
    window.setAlwaysOnTop(true, 'screen-saver');
    window.showInactive();
    window.moveTop();
    owner.window?.webContents.send('aura:pip-state', { active: true });
    schedulePipRenderResize();
    return { active: true };
  } catch (error) {
    if (!window.isDestroyed()) window.close();
    throw error;
  }
}
function getNativePipRenderSize() {
  if (!pipWindow || pipWindow.isDestroyed()) return null;
  const bounds = pipWindow.getContentBounds();
  const display = screen.getDisplayMatching(pipWindow.getBounds());
  const scale = Math.max(1, Math.min(2, Number(display?.scaleFactor) || 1));
  return {
    width: Math.max(480, Math.min(1920, Math.round(bounds.width * scale))),
    height: Math.max(270, Math.min(1080, Math.round(bounds.height * scale))),
  };
}

function schedulePipRenderResize() {
  if (pipResizeTimer) clearTimeout(pipResizeTimer);
  pipResizeTimer = setTimeout(() => {
    pipResizeTimer = null;
    const owner = pipOwnerState;
    if (!owner?.embeddedMpv?.activeSession) return;
    const size = getNativePipRenderSize();
    if (!size) return;
    try {
      owner.embeddedMpv.commandFromMain({ type: 'resize', ...size });
    } catch (error) {
      console.warn('[Aura Player] Could not resize native PiP output:', error?.message || error);
    }
  }, 120);
}

function closeNativePictureInPicture(requestingState = null) {
  if (!pipWindow || pipWindow.isDestroyed()) return { active: false };
  if (requestingState && pipOwnerState !== requestingState) return { active: false };
  pipWindow.close();
  return { active: false };
}

function assertTrustedPipRenderer(event) {
  if (!pipWindow || pipWindow.isDestroyed() ||
      !isTrustedRendererEvent(event, pipWindow.webContents, path.join(__dirname, 'pip.html'))) {
    const senderUrl = typeof event?.senderFrame?.url === 'string' ? event.senderFrame.url : 'unavailable';
    throw new Error(`Untrusted IPC sender: expected the Aura Player PiP document; received ${senderUrl}.`);
  }
}

function queueMediaFile(filePath, targetState = getActivePlayerState()) {
  const descriptor = describeMediaFile(filePath);
  if (!descriptor) return false;

  let state = targetState;
  if (!state || !state.window || state.window.isDestroyed()) {
    state = createMainWindow();
  }
  if (!state.rendererReady || state.window.isDestroyed() || state.window.webContents.isDestroyed()) {
    state.pendingMediaFiles.push(descriptor);
    return true;
  }
  state.window.webContents.send('aura:open-media-file', descriptor);
  return true;
}

function flushPendingMediaFiles(state) {
  if (!state?.rendererReady || !state.window || state.window.isDestroyed() ||
      state.window.webContents.isDestroyed()) return;
  while (state.pendingMediaFiles.length) {
    const descriptor = state.pendingMediaFiles.shift();
    if (descriptor) state.window.webContents.send('aura:open-media-file', descriptor);
  }
}

app.on('open-file', (event, filePath) => {
  event.preventDefault();
  queueMediaFile(filePath);
});

function assertTrustedRenderer(event) {
  const senderId = event?.sender?.id;
  const state = Number.isInteger(senderId) ? playerWindows.get(senderId) : null;
  if (!state || !state.window || state.window.isDestroyed() ||
      !isTrustedRendererEvent(event, state.window.webContents, path.join(APP_ROOT, 'index.html'))) {
    const senderUrl = typeof event?.senderFrame?.url === 'string' ? event.senderFrame.url : 'unavailable';
    throw new Error(`Untrusted IPC sender: expected a registered Aura Player window; received ${senderUrl}.`);
  }
  return state;
}

function registerEmbeddedMpvIpc() {
  ipcMain.handle('aura:embedded-mpv-start', (event, payload) => {
    const state = assertTrustedRenderer(event);
    const size = pipOwnerState === state ? getNativePipRenderSize() || payload?.size : payload?.size;
    return state.embeddedMpv.start(event, payload?.filePath, payload?.startTime, size);
  });
  ipcMain.handle('aura:embedded-mpv-command', (event, command) => {
    const state = assertTrustedRenderer(event);
    return state.embeddedMpv.command(event, command);
  });
  ipcMain.handle('aura:embedded-mpv-stop', (event) => {
    const state = assertTrustedRenderer(event);
    if (pipOwnerState === state) closeNativePictureInPicture(state);
    return state.embeddedMpv.stop();
  });
  ipcMain.handle('aura:embedded-mpv-thumbnail', (event, payload) => {
    const state = assertTrustedRenderer(event);
    return state.embeddedMpv.generateThumbnail(event, payload?.filePath, payload?.time);
  });
  ipcMain.handle('aura:desktop-pip-set', (event, active) => {
    const state = assertTrustedRenderer(event);
    return active ? openNativePictureInPicture(event, state) : closeNativePictureInPicture(state);
  });
  ipcMain.handle('aura:desktop-pip-title', (event, title) => {
    const state = assertTrustedRenderer(event);
    const safeTitle = typeof title === 'string' ? title.trim().slice(0, 512) : '';
    if (pipOwnerState === state && pipWindow && !pipWindow.isDestroyed()) {
      pipWindow.setTitle(safeTitle ? `Aura Player — ${safeTitle}` : 'Aura Player — تصویر در تصویر');
      pipWindow.webContents.send('aura:pip-title', safeTitle || 'Aura Player · تصویر در تصویر');
    }
    return { updated: Boolean(pipOwnerState === state && pipWindow && !pipWindow.isDestroyed()) };
  });
  ipcMain.on('aura:pip-resize-start', (event, payload) => {
    beginNativePipResize(event, payload);
  });
  ipcMain.on('aura:pip-resize-update', (event, payload) => {
    updateNativePipResize(event, payload);
  });
  ipcMain.on('aura:pip-resize-end', (event) => {
    endNativePipResize(event);
  });
  ipcMain.handle('aura:pip-command', (event, command) => {
    assertTrustedPipRenderer(event);
    if (!command || !['toggle-pause', 'play', 'pause', 'seek', 'volume', 'mute'].includes(command.type)) {
      throw new TypeError('دستور کنترل پنجرهٔ تصویر در تصویر مجاز نیست.');
    }
    if (!pipOwnerState?.embeddedMpv) throw new Error('پنجرهٔ اصلی تصویر در تصویر در دسترس نیست.');
    return pipOwnerState.embeddedMpv.commandFromMain(command);
  });
  ipcMain.handle('aura:pip-close', (event) => {
    assertTrustedPipRenderer(event);
    return closeNativePictureInPicture();
  });
}
app.on('before-quit', () => {
  isQuitting = true;
  if (pipWindow && !pipWindow.isDestroyed()) pipWindow.destroy();
  for (const state of playerWindows.values()) {
    void state.embeddedMpv?.dispose();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (isQuitting) return;
  if (!getActivePlayerState()) {
    const state = createMainWindow();
    focusPlayerWindow(state.window);
    return;
  }
  focusPlayerWindow(getActivePlayerState().window);
});
