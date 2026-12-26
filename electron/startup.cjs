// "Start with Windows" (login item)
const { app } = require('electron')
const path = require('node:path')

// Electron names the registry entry after this ID, so it must be set before any read or write
if (process.platform === 'win32') app.setAppUserModelId('com.squirrel.PersonalTaskManager.PersonalTaskManager')

// The installer keeps each version in its own folder, so the entry goes through
// Update.exe, which always launches the newest one.
function options() {
  if (process.platform !== 'win32') return {}
  return {
    path: path.resolve(path.dirname(process.execPath), '..', 'Update.exe'),
    // no quote marks here: Electron adds any that are needed, and the name has no spaces
    args: ['--processStart', path.basename(process.execPath), '--process-start-args', '--hidden'],
  }
}

const supported = () => app.isPackaged && (process.platform === 'win32' || process.platform === 'darwin')

module.exports = {
  supported,
  get: () => supported() && app.getLoginItemSettings(options()).openAtLogin,
  set: on => { if (supported()) app.setLoginItemSettings({ openAtLogin: on, ...options() }) },
  openedAtLogin: () => process.argv.includes('--hidden') || (process.platform === 'darwin' && app.getLoginItemSettings().wasOpenedAtLogin),
}
