const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  alert: message => { ipcRenderer.sendSync('alert', String(message)) },
  theme: theme => ipcRenderer.send('theme', theme),
  notify: (title, body, taskId) => ipcRenderer.invoke('notify', { title, body, taskId }),
  onCompleteTask: fn => {
    const handler = (_, id) => fn(id)
    ipcRenderer.on('complete-task', handler)
    return () => ipcRenderer.removeListener('complete-task', handler)
  },
  onSnoozeTask: fn => {
    const handler = (_, id, minutes) => fn(id, minutes)
    ipcRenderer.on('snooze-task', handler)
    return () => ipcRenderer.removeListener('snooze-task', handler)
  },
  backupFolder: () => ipcRenderer.invoke('backup-folder'),
  chooseBackupFolder: () => ipcRenderer.invoke('choose-backup-folder'),
  stopBackup: () => ipcRenderer.invoke('stop-backup'),
  autoBackup: (date, json) => ipcRenderer.invoke('auto-backup', date, json),
  takeQuickTasks: () => ipcRenderer.invoke('take-quick'),
  onQuickTask: fn => {
    const handler = () => fn()
    ipcRenderer.on('quick-task', handler)
    return () => ipcRenderer.removeListener('quick-task', handler)
  },
  getSettings: () => ipcRenderer.invoke('get-settings'),
  setSettings: change => ipcRenderer.invoke('set-settings', change),
  onSettingsChanged: fn => {
    const handler = () => fn()
    ipcRenderer.on('settings-changed', handler)
    return () => ipcRenderer.removeListener('settings-changed', handler)
  },
  checkForUpdate: () => ipcRenderer.send('check-update'),
  installUpdate: () => ipcRenderer.send('install-update'),
  // email links (password reset, sign-up confirmation) that opened the app
  takeAuthLink: () => ipcRenderer.invoke('take-auth-link'),
  onAuthLink: fn => {
    const handler = () => fn()
    ipcRenderer.on('auth-link', handler)
    return () => ipcRenderer.removeListener('auth-link', handler)
  },
})
