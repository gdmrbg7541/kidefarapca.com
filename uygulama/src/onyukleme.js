'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kidef', {
  cagir: (ad, ...veri) => ipcRenderer.invoke('kidef', ad, ...veri),
  dinle: (f) => ipcRenderer.on('haber', (_, h) => f(h))
});
