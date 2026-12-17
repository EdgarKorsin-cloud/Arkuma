const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('arkumaDesktop', {
  isSteamDesktop: true,
  platform: process.platform,
  toggleFullscreen: () => ipcRenderer.invoke('arkuma:toggle-fullscreen'),
  quit: () => ipcRenderer.invoke('arkuma:quit'),
  unlockAchievement: (achievementId) => ipcRenderer.invoke('arkuma:unlock-achievement', achievementId),
  saveGameToDisk: (jsonStr) => ipcRenderer.invoke('arkuma:save-disk', jsonStr),
  loadGameFromDisk: () => ipcRenderer.invoke('arkuma:load-disk')
});
