const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('schoolBellDesktop', {
  isDesktopApp: true,
  platform: process.platform,
  arch: process.arch,
  setAutoStart: (enabled) => ipcRenderer.invoke('schoolbell:set-autostart', enabled),
});
