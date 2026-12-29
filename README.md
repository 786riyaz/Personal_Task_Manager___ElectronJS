# Personal Task Manager

**Personal Task Manager on every platform:** [Web](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) · [Windows](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/tag/v1.4.4) · [Android APK](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/tag/v1.2.1)

## Run
1. Put your existing `.env` in this folder (see `.env.example`).
2. `npm i && npm run make`

Needs Node.js 22.12+. The installer is created in `out/make/`
(Windows: `out/make/squirrel.windows/x64/Personal Task Manager Setup.exe`). Build on the OS you want to run on.

## Upgrading from 1.0.0 (once)
1. Back up: in the current app, Backup and cleanup > Export backup.
2. Supabase > SQL Editor: run `supabase/006_features.sql`. It only adds columns. The old app keeps working afterwards.
3. Quit the old app from the tray, then run the new Setup.exe. No uninstall needed; you stay signed in.

## Publishing an update (Windows)
Installed apps (1.1.0 and later) check GitHub Releases at startup and every 4 hours.
The repository must stay public.
1. Raise the version: `npm version patch --no-git-tag-version`
2. `npm run make`
3. On GitHub create a release tagged `v<version>` (for example `v1.1.1`; not a draft or pre-release) and upload these
   from `out/make/squirrel.windows/x64/`: `Personal Task Manager Setup.exe`, `RELEASES`, and the `.nupkg` file.

The app downloads it, then shows "Restart to update" (it also installs on the next start).
The installer contains your Supabase URL and anon key. They are meant to be public, and your row level security
policies protect the data, but never put the service role key in `.env`.

## Features
- **Start with Windows**: starts in the tray at login. Turn off under App settings.
- **Snooze**: 10 minutes or 1 hour, from the notification. A snooze stays on the computer where you pressed it.
- **Quick add**: Ctrl+Alt+T from anywhere (change it under App settings). Tasks go to My Day.
- **Notes, priority, tags**: in task details; priority and tags also when adding. Filter bar appears once you use them.
- **Streaks and history**: daily, weekly and monthly consistency, counted from the first completion.
- **Focus timer**: 25 / 5 minutes (15 after every 4th), shown for the task you are working on.

## Supabase setting (required once)
Authentication > URL Configuration > Redirect URLs: add `taskmanager://auth`
This lets password reset and sign-up confirmation emails open the desktop app.
Brevo SMTP stays configured in Supabase as before.

## Notes
- Closing the window keeps the app in the system tray so reminders still fire. Use Tray > Quit to exit; no reminders or quick add after quitting.
- Email links work with the installed app.
- `npm start` runs it without building an installer (start with Windows and updates work only in the installed app).

## Related applications

Every app has a **Get App** menu that links to the others. All of them use the same account and data.

| Platform | Get it | Source |
|---|---|---|
| Web | [Open the app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS) |
| **Windows** (this project) | [Download v1.4.4](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/tag/v1.4.4) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS) |
| Android | [Download APK v1.2.1](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/tag/v1.2.1) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_Native) |
