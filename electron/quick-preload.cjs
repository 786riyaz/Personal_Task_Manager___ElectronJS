const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('quick', {
  add: title => ipcRenderer.send('quick-add', String(title)),
  close: () => ipcRenderer.send('quick-close'),
})
