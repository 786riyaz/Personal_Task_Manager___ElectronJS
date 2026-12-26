type DesktopSettings = { version: string; canStartup: boolean; startup: boolean; shortcut: string; shortcutOk: boolean; shortcuts: string[]; canUpdate: boolean; update: 'idle' | 'checking' | 'downloading' | 'ready' | 'latest' | 'error' }
interface Window {
  desktop: {
    alert(message: string): void
    theme(theme: string): void
    notify(title: string, body: string, taskId?: string): Promise<void>
    onCompleteTask(fn: (id: string) => void): () => void
    onSnoozeTask(fn: (id: string, minutes: number) => void): () => void
    backupFolder(): Promise<string>
    chooseBackupFolder(): Promise<string>
    stopBackup(): Promise<string>
    autoBackup(date: string, json: string): Promise<string>
    takeQuickTasks(): Promise<{ id: string; title: string }[]>
    onQuickTask(fn: () => void): () => void
    getSettings(): Promise<DesktopSettings>
    setSettings(change: { startup?: boolean; shortcut?: string }): Promise<DesktopSettings>
    onSettingsChanged(fn: () => void): () => void
    checkForUpdate(): void
    installUpdate(): void
    takeAuthLink(): Promise<string | null>
    onAuthLink(fn: () => void): () => void
  }
}
declare module '*.png' { const src: string; export default src }
