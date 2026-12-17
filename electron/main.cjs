const { app, BrowserWindow, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');

let steamClient = null;
let mainWindow = null;

function initSteamworks() {
  try {
    // Optional dependency installed during Steam desktop packaging (`npm i steamworks.js`)
    const steamworks = require('steamworks.js');
    const appIdPath = path.join(__dirname, 'steam_appid.txt');
    let appId = 480;
    if (fs.existsSync(appIdPath)) {
      const parsed = Number(fs.readFileSync(appIdPath, 'utf8').trim());
      if (!Number.isNaN(parsed) && parsed > 0) {
        appId = parsed;
      }
    }
    steamClient = steamworks.init(appId);
    if (steamworks.electronEnableSteamOverlay) {
      steamworks.electronEnableSteamOverlay();
    }
  } catch {
    // Runs cleanly offline / without Steamworks SDK in standalone local tests
    steamClient = null;
  }
}

function getLocalSavePath() {
  return path.join(app.getPath('userData'), 'arkuma_save.json');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: '#020617',
    title: 'Arkuma - Space Strategy Odyssey',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('before-input-event', (_event, input) => {
    if (input.key === 'F11' && input.type === 'keyDown' && mainWindow) {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  initSteamworks();

  ipcMain.handle('arkuma:toggle-fullscreen', () => {
    if (!mainWindow) return false;
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return next;
  });

  ipcMain.handle('arkuma:quit', () => {
    app.quit();
  });

  ipcMain.handle('arkuma:unlock-achievement', (_event, achievementId) => {
    if (!achievementId || typeof achievementId !== 'string') return false;
    try {
      if (steamClient && steamClient.achievement && typeof steamClient.achievement.activate === 'function') {
        steamClient.achievement.activate(achievementId);
        return true;
      }
    } catch {
      // Ignore Steam API errors when running standalone
    }
    return false;
  });

  ipcMain.handle('arkuma:save-disk', (_event, jsonStr) => {
    if (typeof jsonStr !== 'string') return false;
    try {
      fs.writeFileSync(getLocalSavePath(), jsonStr, 'utf8');
      if (steamClient && steamClient.cloud && typeof steamClient.cloud.writeFile === 'function') {
        steamClient.cloud.writeFile('arkuma_save.json', jsonStr);
      }
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle('arkuma:load-disk', () => {
    try {
      if (steamClient && steamClient.cloud && typeof steamClient.cloud.readFile === 'function') {
        const cloudData = steamClient.cloud.readFile('arkuma_save.json');
        if (cloudData) return cloudData;
      }
      const p = getLocalSavePath();
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf8');
      }
    } catch {
      // Fallback to renderer localStorage
    }
    return null;
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
