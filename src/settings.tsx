import { useEffect, useState } from 'react'
import { Data, iso } from './lib'

const backup = (data: Data) => data.lists.length ? window.desktop.autoBackup(iso(), JSON.stringify(data, null, 2)) : Promise.resolve('')

// one dated copy per day while the app is running; does nothing until a folder is chosen
export function useAutoBackup(data: Data, ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const run = () => { backup(data).catch(console.error) }
    run()
    const t = setInterval(run, 600000)
    return () => clearInterval(t)
  }, [data, ready])
}

export function AutoBackup({ data }: { data: Data }) {
  const [folder, setFolder] = useState(''), [error, setError] = useState('')
  const use = (f: string) => { setFolder(f); setError(''); if (f) backup(data).then(setError) }
  useEffect(() => { window.desktop.backupFolder().then(use) }, [])
  return <div className="flex flex-col gap-1">
    <p className="mut text-sm break-all">{folder ? `Daily automatic backup to ${folder}` : 'Daily automatic backup is off.'}</p>
    {error && <p role="alert" className="text-sm text-(--bad)">Backup failed: {error}</p>}
    <button className="ghost" onClick={() => window.desktop.chooseBackupFolder().then(use)}>{folder ? 'Change folder' : 'Choose backup folder'}</button>
    {folder && <button className="ghost" onClick={() => window.desktop.stopBackup().then(use)}>Turn off automatic backup</button>}
  </div>
}

export function UpdateReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const load = () => { window.desktop.getSettings().then(s => setReady(s.update === 'ready')) }
    load()
    return window.desktop.onSettingsChanged(load)
  }, [])
  return ready ? <button className="btn" onClick={() => window.desktop.installUpdate()}>Restart to update</button> : null
}

export function DesktopSettingsPanel() {
  const [s, setS] = useState<Awaited<ReturnType<typeof window.desktop.getSettings>> | null>(null)
  useEffect(() => {
    const load = () => { window.desktop.getSettings().then(setS) }
    load()
    return window.desktop.onSettingsChanged(load)
  }, [])
  if (!s) return null
  const busy = s.update === 'checking' || s.update === 'downloading'
  const status = { idle: '', checking: 'Checking for updates…', downloading: 'Downloading update…', ready: '', latest: 'You have the latest version.', error: 'Could not check for updates.' }[s.update]
  return <>
    {s.update === 'ready' && <button className="btn" onClick={() => window.desktop.installUpdate()}>Restart to update</button>}
    <details open><summary>App settings</summary>
      {s.canStartup && <label className="flex gap-2 items-center">
        <input type="checkbox" className="check" checked={s.startup} onChange={e => window.desktop.setSettings({ startup: e.target.checked }).then(setS)} />
        Start with Windows
      </label>}
      <label className="flex flex-col gap-1 text-sm">Quick add shortcut
        <select value={s.shortcut} onChange={e => window.desktop.setSettings({ shortcut: e.target.value }).then(setS)}>
          {s.shortcuts.map(k => <option key={k} value={k}>{k || 'Off'}</option>)}
        </select>
      </label>
      {!s.shortcutOk && <p className="text-sm text-(--bad)">Another program uses this shortcut. Choose a different one.</p>}
      <p className="mut text-sm">Version {s.version}</p>
      {s.canUpdate && s.update !== 'ready' && <button className="ghost" disabled={busy} onClick={() => window.desktop.checkForUpdate()}>Check for updates</button>}
      {status && <p className="mut text-sm">{status}</p>}
    </details>
  </>
}
