const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell, protocol, net, nativeImage, nativeTheme, screen, Notification, globalShortcut, autoUpdater } = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const { pathToFileURL } = require('node:url')

// uninstalling must not leave a startup entry behind
if (process.argv.includes('--squirrel-uninstall')) require('./startup.cjs').set(false)

if (require('electron-squirrel-startup')) app.quit()
else main()

function main() {
  const SCHEME = 'taskmanager'
  const DIST = path.join(__dirname, '..', 'dist')
  const ASSETS = app.isPackaged ? path.join(process.resourcesPath, 'assets') : path.join(__dirname, '..', 'assets')
  let win = null, tray = null, quitting = false, authLink = null, maximizeOnShow = false, startHidden = false
  const startup = require('./startup.cjs')

  // Windows needs this (matching the installer's ID) to show notifications
  if (process.platform === 'win32') app.setAppUserModelId('com.squirrel.PersonalTaskManager.PersonalTaskManager')
  protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }])
  if (!app.requestSingleInstanceLock()) return app.quit()

  if (process.defaultApp) app.setAsDefaultProtocolClient(SCHEME, process.execPath, [path.resolve(process.argv[1])])
  else app.setAsDefaultProtocolClient(SCHEME)

  const findLink = argv => argv.find(a => a.startsWith(SCHEME + '://'))
  const show = () => {
    if (!win) return
    if (win.isMinimized()) win.restore()
    // maximize() shows a window, so a start in the tray waits until now
    if (maximizeOnShow) { maximizeOnShow = false; win.maximize() }
    win.show()
    win.focus()
  }
  const openLink = url => {
    if (!url) return
    authLink = url
    win?.webContents.send('auth-link')
    show()
  }
  authLink = findLink(process.argv) ?? null
  app.on('second-instance', (_, argv) => { openLink(findLink(argv)); if (!argv.includes('--hidden')) show() })
  app.on('open-url', (e, url) => { e.preventDefault(); openLink(url) })

  const stateFile = () => path.join(app.getPath('userData'), 'window.json')
  const loadState = () => {
    try {
      const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'))
      // ignore a position on a monitor that is no longer connected
      const onScreen = screen.getAllDisplays().some(({ workArea: a }) => s.x >= a.x - 50 && s.y >= a.y - 50 && s.x < a.x + a.width - 100 && s.y < a.y + a.height - 100)
      if (!onScreen) { delete s.x; delete s.y }
      return s
    } catch { return {} }
  }

  function createWindow() {
    const { maximized, ...bounds } = loadState()
    win = new BrowserWindow({
      width: 1280, height: 820, ...bounds, minWidth: 940, minHeight: 600, show: false,
      backgroundColor: '#0f171c', title: 'Personal Task Manager', autoHideMenuBar: true,
      icon: path.join(ASSETS, 'icon.png'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true, sandbox: true, nodeIntegration: false,
        backgroundThrottling: false, // keeps reminder timers on time while hidden
      },
    })
    // started at login: stay in the tray (only if there is a tray to open it from)
    const hidden = startHidden && !!tray
    startHidden = false
    maximizeOnShow = hidden && !!maximized
    if (maximized && !hidden) win.maximize()
    if (!hidden) win.once('ready-to-show', () => win.show())
    win.on('close', e => {
      try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), maximized: maximizeOnShow || win.isMaximized() })) } catch {}
      // closing hides to the tray so reminders keep working
      if (!quitting && tray) { e.preventDefault(); win.hide() }
    })
    win.on('closed', () => { win = null; quick?.destroy() })
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//i.test(url)) shell.openExternal(url)
      return { action: 'deny' }
    })
    win.webContents.on('will-navigate', e => e.preventDefault())
    win.webContents.on('context-menu', (_, p) => {
      if (p.isEditable) Menu.buildFromTemplate([{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }]).popup()
      else if (p.selectionText) Menu.buildFromTemplate([{ role: 'copy' }]).popup()
    })
    win.loadURL('app://tasks/index.html')
  }

  function createTray() {
    const image = nativeImage.createFromPath(path.join(ASSETS, 'tray.png'))
    try {
      tray = new Tray(image)
    } catch { return }
    tray.setToolTip('Personal Task Manager')
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Open Personal Task Manager', click: show },
      { label: 'Quick add task', click: () => openQuick() },
      { label: 'Check for updates', visible: canUpdate(), click: () => checkForUpdates() },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]))
    tray.on('click', show)
  }

  ipcMain.on('alert', (e, message) => {
    dialog.showMessageBoxSync(BrowserWindow.fromWebContents(e.sender), { type: 'info', title: 'Personal Task Manager', message, buttons: ['OK'] })
    e.returnValue = null
  })
  ipcMain.on('theme', (_, theme) => {
    nativeTheme.themeSource = theme === 'light' ? 'light' : 'dark'
    win?.setBackgroundColor(theme === 'light' ? '#f2f5f6' : '#0f171c')
  })
  const shown = new Set() // keeps notifications alive so clicks still work
  ipcMain.handle('notify', (_, { title, body, taskId }) => new Promise((resolve, reject) => {
    if (!Notification.isSupported()) return reject(new Error('This system does not support notifications.'))
    const n = new Notification({ title, body, timeoutType: 'never', actions: taskId ? ['Mark complete', 'Snooze 10 min', 'Snooze 1 hour'].map(text => ({ type: 'button', text })) : [] })
    shown.add(n)
    n.on('show', () => resolve())
    n.on('failed', (_, error) => { shown.delete(n); reject(new Error(error)) })
    n.on('click', () => { shown.delete(n); show() })
    n.on('action', (details, index) => {
      // Windows adds its own Close button, which only hides the notification
      const action = details.actionIndex ?? index
      if (action === 0) win?.webContents.send('complete-task', taskId)
      else if (action === 1 || action === 2) win?.webContents.send('snooze-task', taskId, action === 1 ? 10 : 60)
      shown.delete(n)
      n.close()
    })
    n.show()
    setTimeout(resolve, 5000)
  }))
  ipcMain.handle('take-auth-link', () => { const url = authLink; authLink = null; return url })

  // ---- saved desktop settings ----
  const readJson = (name, fallback) => {
    try { return JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), name), 'utf8')) } catch { return fallback }
  }
  const writeJson = (name, value) => {
    try { fs.writeFileSync(path.join(app.getPath('userData'), name), JSON.stringify(value)) } catch (e) { console.error(e) }
  }

  // ---- quick add from anywhere ----
  const SHORTCUTS = ['Ctrl+Alt+T', 'Ctrl+Shift+Space', 'Ctrl+Alt+N', '']
  let quick = null, shortcut = SHORTCUTS[0], shortcutOk = true
  function openQuick() {
    if (!quick) {
      quick = new BrowserWindow({
        width: 540, height: 170, show: false, frame: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
        alwaysOnTop: true, skipTaskbar: true, title: 'Quick add task',
        webPreferences: { preload: path.join(__dirname, 'quick-preload.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false },
      })
      quick.webContents.on('will-navigate', e => e.preventDefault())
      // hiding (not closing) keeps half-typed text for next time
      quick.on('blur', () => quick?.hide())
      quick.on('closed', () => { quick = null })
      quick.once('ready-to-show', showQuick)
      quick.loadFile(path.join(__dirname, 'quick.html'))
    } else if (quick.isVisible()) quick.hide()
    else showQuick()
  }
  function showQuick() {
    if (!quick) return
    const { workArea: a } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
    const { width } = quick.getBounds()
    quick.setPosition(Math.round(a.x + (a.width - width) / 2), Math.round(a.y + a.height / 4))
    quick.show()
    quick.focus()
  }
  function useShortcut(key) {
    if (shortcut) globalShortcut.unregister(shortcut)
    shortcut = SHORTCUTS.includes(key) ? key : SHORTCUTS[0]
    // fails when another program already owns the keys
    try { shortcutOk = !shortcut || globalShortcut.register(shortcut, openQuick) } catch { shortcutOk = false }
  }
  const fromQuick = e => !!quick && e.sender === quick.webContents
  ipcMain.on('quick-close', e => { if (fromQuick(e)) quick.hide() })
  // kept on disk until the app (signed in) has saved them as tasks
  ipcMain.on('quick-add', (e, title) => {
    if (!fromQuick(e)) return
    const text = String(title ?? '').trim()
    if (text) {
      writeJson('quick.json', [...readJson('quick.json', []), { id: crypto.randomUUID(), title: text }])
      win?.webContents.send('quick-task')
    }
    quick.hide()
  })
  // ---- daily automatic backup ----
  const backupDir = () => readJson('settings.json', {}).backupDir || ''
  const setBackupDir = backupDir => writeJson('settings.json', { ...readJson('settings.json', {}), backupDir })
  ipcMain.handle('backup-folder', () => backupDir())
  ipcMain.handle('choose-backup-folder', async () => {
    const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })
    if (!r.canceled && r.filePaths[0]) setBackupDir(r.filePaths[0])
    return backupDir()
  })
  ipcMain.handle('stop-backup', () => { setBackupDir(''); return '' })
  // returns '' when fine, otherwise the error; an existing day's file is never overwritten
  ipcMain.handle('auto-backup', (_, date, json) => {
    const dir = backupDir()
    if (!dir || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return ''
    try {
      const file = path.join(dir, `personal-task-manager-backup-${date}.json`)
      if (!fs.existsSync(file)) {
        fs.writeFileSync(file + '.tmp', String(json))
        fs.renameSync(file + '.tmp', file)
      }
      return ''
    } catch (e) { return e.message }
  })
  ipcMain.handle('take-quick', () => {
    const items = readJson('quick.json', [])
    if (items.length) writeJson('quick.json', [])
    return items
  })

  // ---- automatic updates (Windows installer builds, from GitHub Releases) ----
  const canUpdate = () => process.platform === 'win32' && app.isPackaged
  let update = 'idle' // idle | checking | downloading | ready | latest | error
  const setUpdate = state => { update = state; win?.webContents.send('settings-changed') }
  function checkForUpdates() {
    if (!canUpdate() || ['checking', 'downloading', 'ready'].includes(update)) return
    setUpdate('checking')
    try { autoUpdater.checkForUpdates() } catch (e) { console.error(e); setUpdate('error') }
  }
  function startUpdates() {
    if (!canUpdate()) return
    const repo = require('../package.json').repository.replace(/^.*github\.com\//, '').replace(/\.git$/, '')
    try { autoUpdater.setFeedURL({ url: `https://update.electronjs.org/${repo}/win32-${process.arch}/${app.getVersion()}` }) } catch (e) { return console.error(e) }
    autoUpdater.on('error', e => { console.error('Update check failed', e); setUpdate('error') })
    autoUpdater.on('update-available', () => setUpdate('downloading'))
    autoUpdater.on('update-not-available', () => setUpdate('latest'))
    autoUpdater.on('update-downloaded', () => {
      setUpdate('ready')
      if (Notification.isSupported()) {
        const n = new Notification({ title: 'Update ready', body: 'It installs the next time the app starts.' })
        shown.add(n)
        n.on('click', () => { shown.delete(n); show() })
        n.show()
      }
    })
    // the installer is still busy on the very first run after installing
    setTimeout(checkForUpdates, process.argv.includes('--squirrel-firstrun') ? 60000 : 10000)
    setInterval(checkForUpdates, 4 * 3600 * 1000)
  }
  ipcMain.on('check-update', () => checkForUpdates())
  ipcMain.on('install-update', () => {
    if (update !== 'ready') return
    quitting = true // otherwise closing only hides the window and the update never starts
    autoUpdater.quitAndInstall()
  })

  // ---- settings shown in the sidebar ----
  const settings = () => ({
    version: app.getVersion(), canStartup: startup.supported(), startup: startup.get(),
    shortcut, shortcutOk, shortcuts: SHORTCUTS, canUpdate: canUpdate(), update,
  })
  ipcMain.handle('get-settings', () => settings())
  ipcMain.handle('set-settings', (_, change) => {
    if (typeof change?.startup === 'boolean') startup.set(change.startup)
    if (typeof change?.shortcut === 'string') {
      useShortcut(change.shortcut)
      writeJson('settings.json', { ...readJson('settings.json', {}), shortcut })
    }
    return settings()
  })

  app.on('will-quit', () => globalShortcut.unregisterAll())
  app.on('before-quit', () => { quitting = true })
  app.on('activate', () => (win ? show() : createWindow()))
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })

  app.whenReady().then(() => {
    protocol.handle('app', request => {
      const file = path.join(DIST, decodeURIComponent(new URL(request.url).pathname))
      if (!file.startsWith(DIST + path.sep)) return new Response('Not found', { status: 404 })
      return net.fetch(pathToFileURL(file).toString())
    })
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
      { role: 'fileMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' },
    ]))
    const saved = readJson('settings.json', {})
    // start with Windows is turned on once; after that the sidebar switch decides
    if (!saved.startupSet && startup.supported()) {
      startup.set(true)
      writeJson('settings.json', { ...saved, startupSet: true })
    }
    startHidden = startup.openedAtLogin()
    createTray()
    createWindow()
    useShortcut(saved.shortcut ?? SHORTCUTS[0])
    startUpdates()
  })
}
