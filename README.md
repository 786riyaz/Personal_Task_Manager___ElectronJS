<div align="center">

<img src="assets/icon.png" alt="Personal Task Manager icon" width="96">

# Personal Task Manager

### Windows desktop application

**Your day, your habits and your reminders, always one shortcut away.**

![Electron](https://img.shields.io/badge/Electron-44-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-Installer-0078D4?logo=windows&logoColor=white)

### [Download the latest installer](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/latest) · [Web app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) · [Android APK](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/latest)

</div>

---

## Table of contents

- [Project introduction](#project-introduction)
- [Project overview](#project-overview)
- [Screenshots](#screenshots)
- [Key features](#key-features)
- [Quick-add syntax](#quick-add-syntax)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Architectural decisions](#architectural-decisions)
- [Frontend architecture](#frontend-architecture)
- [Backend architecture](#backend-architecture)
- [Database architecture](#database-architecture)
- [Database schema](#database-schema)
- [API documentation](#api-documentation)
- [Authentication and authorization](#authentication-and-authorization)
- [Security implementation](#security-implementation)
- [Third-party integrations](#third-party-integrations)
- [Project directory structure](#project-directory-structure)
- [Environment variables](#environment-variables)
- [Installation and setup](#installation-and-setup)
- [Local development](#local-development)
- [Error handling and validation](#error-handling-and-validation)
- [Performance considerations](#performance-considerations)
- [Deployment architecture](#deployment-architecture)
- [Testing and code quality](#testing-and-code-quality)
- [Important technical implementations](#important-technical-implementations)
- [Related applications](#related-applications)
- [Developer information](#developer-information)

## Project introduction

Personal Task Manager for Windows is a desktop task and habit planner that runs in the system tray, reminds you with native notifications and shares its data with the web and Android apps.

## Project overview

The application is built with Electron, React and Supabase. It adds what a browser cannot do reliably: a global quick-add shortcut, start with Windows, notification buttons, unattended backups and automatic updates.

## Screenshots

### Sign in

<p align="center">
  <img src="00_UT/00-login-register-screen.png" alt="Sign in and sign up" width="70%">
</p>

### Planning your day

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/01-my-day-two-columns-undo.png" alt="My Day in two columns, with Undo" width="100%"><br><sub>My Day in two columns, with Undo</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/02-my-day-single-column.png" alt="My Day in one column" width="100%"><br><sub>My Day in one column</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/03-important.png" alt="Important" width="100%"><br><sub>Important</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/04-planned.png" alt="Planned" width="100%"><br><sub>Planned</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/05-all-tasks.png" alt="All tasks" width="100%"><br><sub>All tasks</sub></td>
</tr>
</table>

### Calendar and insights

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/06-calendar-month.png" alt="Calendar: month" width="100%"><br><sub>Calendar: month</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/06-calendar-week.png" alt="Calendar: week" width="100%"><br><sub>Calendar: week</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/08-streaks-and-history.png" alt="Streaks and history" width="100%"><br><sub>Streaks and history</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/09-trash.png" alt="Trash" width="100%"><br><sub>Trash</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/07-weekly-report.png" alt="Weekly report" width="100%"><br><sub>Weekly report</sub></td>
</tr>
</table>

### Lists and groups

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/10-list-work-groups.png" alt="Groups with progress" width="100%"><br><sub>Groups with progress</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/11-list-learning-two-columns.png" alt="Two columns" width="100%"><br><sub>Two columns</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/12-list-learning-single-column.png" alt="One column" width="100%"><br><sub>One column</sub></td>
</tr>
</table>

### Desktop features

<table>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/13-notification-with-actions.png" alt="Notification with action buttons" width="100%"><br><sub>Notification with action buttons</sub></td>
<td align="center" valign="top" width="50%"><img src="00_UT/14-settings.png" alt="App settings and backup" width="100%"><br><sub>App settings and backup</sub></td>
</tr>
<tr>
<td align="center" valign="top" width="50%"><img src="00_UT/15-get-app-menu.png" alt="Get App menu" width="100%"><br><sub>Get App menu</sub></td>
</tr>
</table>


## Key features

### Tasks and organisation

| Feature | What it does |
|---|---|
| Lists and groups | Tasks live in lists; a list can be divided into groups, each with its own progress bar |
| Multiline tasks | A task title can span several lines |
| Subtasks | Checklist inside a task, reorderable; also drives the task's progress |
| Progress | 0 to 100 percent in steps of 10; 100 completes the task |
| Priority, tags, notes | High, medium or low priority, free tags, and notes with clickable links |
| Important and My Day | Star a task, or plan it for today |
| Work on this now | Marks one task as current and attaches the focus timer |
| Filters and search | Filter by priority or tag; search titles, notes and tags |

### Scheduling

| Feature | What it does |
|---|---|
| Due date, time and reminder | Dates are shown as DD-MMM-YYYY and times in 12-hour AM/PM |
| Regular tasks | Daily, weekly (chosen weekdays) or monthly (chosen dates), with separate reminder days and time |
| Skip today | Skips one occurrence without breaking the history |
| Streaks and history | Current and best streak with a day-by-day grid for every regular task |
| Calendar | Week view (one day under another) and month view; add a task on any day |
| Weekly report | Tasks completed in the last seven days, by day and by list |
| Quiet hours and daily summary | Hold alerts overnight and receive one morning overview |

### Safety and data

| Feature | What it does |
|---|---|
| Undo | Eight seconds to undo a deletion |
| Trash | Restore for seven days, delete permanently or empty |
| Backup | JSON export and import; import never overwrites live items |
| Automatic backup | One dated file per day in a folder you choose |
| Cleanup | Delete completed tasks, all tasks or all data, with confirmation |

### Desktop features

| Feature | What it does |
|---|---|
| System tray | Closing the window keeps reminders running; quit from the tray |
| Start with Windows | Starts hidden in the tray; can be switched off in Settings |
| Quick add | `Ctrl+Alt+T` from any program; also `Ctrl+Shift+Space`, `Ctrl+Alt+N` or off |
| Notification buttons | **Mark complete**, **Snooze 10 min**, **Snooze 1 hour** |
| Automatic backup | A dated JSON file per day; existing files are never overwritten |
| Automatic updates | New versions download from GitHub Releases |
| Task windows | One New task and Edit task layout with every setting |
| Window memory | Size, position and maximised state are restored |
| Get App | Links to the web and Android apps |

## Quick-add syntax

Words at the **end of the first line** are read as settings:

| Typed | Result |
|---|---|
| `today`, `tomorrow`, `next week` | Due date |
| `5pm`, `at 9:30am`, `17:00` | Due time |
| `!high`, `!medium`, `!low` | Priority |
| `#home` | Tag |

`Pay electricity bill tomorrow 5pm #home !high`

### Keyboard shortcuts

| Key | Action |
|---|---|
| `1` `2` `3` | My Day, Important, Planned |
| `R` | Weekly report |
| `N` | New task |
| `/` | Search |
| `T` | Change theme |
| `Ctrl` + `Enter` | Save or close a task window |
| `Esc` | Close a window |

## Technology stack

| Area | Technology |
|---|---|
| Desktop shell | Electron 44 |
| UI | React 18, TypeScript 5, Tailwind CSS 4, dnd-kit |
| Server state | TanStack Query 5 |
| Build and packaging | Vite 6, Electron Forge 7 (Squirrel, ZIP, deb makers) |
| Backend | Supabase Auth and PostgreSQL |

## System architecture

```mermaid
flowchart LR
    subgraph Desktop
      R[Renderer: React] <-->|preload bridge| M[Main process]
      Q[Quick add window] --> M
      M --> N[Notifications]
      M --> T[Tray and shortcuts]
      M --> F[(Settings and backups)]
    end
    R <--> S[(Supabase)]
    M --> U[GitHub Releases]
```

## Architectural decisions

| Decision | Reason |
|---|---|
| Sandboxed renderer with a narrow preload bridge | Web content has no Node.js access |
| Files served through an `app://` protocol | A secure origin without a local web server |
| Reminders run in the renderer with throttling disabled | Timers stay accurate while hidden |
| Single instance | Email links and shortcuts reach the running app |

## Frontend architecture

| Module | Responsibility |
|---|---|
| `App.tsx` | Sign-in, navigation, views and filters |
| `data.ts` | Queries, outbox, mutations, recurrence |
| `newtask.tsx`, `detail.tsx` | Create and edit windows |
| `regular.tsx`, `streaks.tsx`, `history.ts` | Schedules and streaks |
| `extras.tsx`, `quiet.tsx` | Reminders, quiet hours, summary, report |
| `focus.tsx` | 25-minute focus sessions with 5-minute breaks, 15 after every fourth |
| `settings.tsx` | Desktop settings, updates, backup folder |

## Backend architecture

Supabase provides authentication and the database. The Electron main process (`electron/main.cjs`) provides the operating-system services.

## Database architecture

Data is stored in Supabase PostgreSQL. All three applications use the same project and tables.

```mermaid
erDiagram
    lists ||--o{ task_groups : contains
    lists ||--o{ tasks : contains
    task_groups |o--o{ tasks : groups
    tasks ||--o{ subtasks : has
    tasks ||--o| snoozes : snoozed
    lists {
        uuid id PK
        uuid user_id
        text name
        float position
        bool is_my_day
        timestamptz deleted_at
    }
    task_groups {
        uuid id PK
        uuid list_id FK
        text name
        float position
        timestamptz deleted_at
    }
    tasks {
        uuid id PK
        uuid list_id FK
        uuid group_id FK
        text title
        bool is_completed
        date due_date
        time due_time
        timestamptz reminder_at
        text repeat_rule
    }
    subtasks {
        uuid id PK
        uuid task_id FK
        text title
        bool is_completed
        float position
    }
```

## Database schema

<details>
<summary><b>All columns</b></summary>

| Table | Columns |
|---|---|
| `lists` | `id`, `user_id`, `name`, `position`, `is_my_day`, `created_at`, `deleted_at` |
| `task_groups` | `id`, `user_id`, `list_id`, `name`, `position`, `created_at`, `deleted_at` |
| `tasks` | `id`, `user_id`, `list_id`, `group_id`, `title`, `is_important`, `is_completed`, `completed_at`, `is_current`, `due_date`, `due_time`, `my_day_date`, `reminder_at`, `repeat_rule`, `repeat_days`, `remind_days`, `remind_time`, `skip_dates`, `done_dates`, `progress_done`, `progress_total`, `notes`, `priority`, `tags`, `position`, `created_at`, `updated_at`, `deleted_at` |
| `subtasks` | `id`, `user_id`, `task_id`, `title`, `is_completed`, `position` |
| `push_devices` | `token`, `user_id`, `kind` (`web` or `expo`), `data`, `timezone`, `prefs`, `updated_at` |
| `push_sent` | `user_id`, `key`, `sent_at` |
| `push_status` | `id`, `last_run` |
| `snoozes` | `task_id`, `user_id`, `until` |

</details>

| Rule | Implementation |
|---|---|
| Ownership | Composite foreign keys keep lists, groups, tasks and subtasks under one user |
| Valid values | Check constraints on `repeat_rule`, `priority` and progress |
| One My Day list | Partial unique index on `lists` |
| Timestamps | A trigger maintains `tasks.updated_at` |
| Trash retention | A `pg_cron` job removes items deleted more than seven days ago |

## API documentation

The applications talk directly to Supabase through `@supabase/supabase-js`; Row Level Security enforces access.

| Operation | Call |
|---|---|
| Read | `select('*').order('position')` on `lists`, `task_groups`, `tasks`, `subtasks` |
| Create | `upsert(row)` with a client-generated UUID |
| Update | `update(row).eq('id', id)`; bulk changes use `.in('id', ids)` in batches of 100 |
| Move to Trash | `update({ deleted_at })` |
| Delete permanently | `delete()` for subtasks and Trash items |
| Sign up and sign in | `auth.signUp`, `auth.signInWithPassword` |
| Password recovery | `auth.resetPasswordForEmail`, `auth.updateUser` |
| Sign out | `auth.signOut` |

### Desktop bridge (`window.desktop`)

| Group | Methods |
|---|---|
| Notifications | `notify`, `onCompleteTask`, `onSnoozeTask` |
| Backup | `chooseBackupFolder`, `backupFolder`, `autoBackup`, `stopBackup` |
| Quick add | `takeQuickTasks`, `onQuickTask` |
| Settings and updates | `getSettings`, `setSettings`, `onSettingsChanged`, `checkForUpdate`, `installUpdate` |
| Links and window | `takeAuthLink`, `onAuthLink`, `theme`, `alert` |

## Authentication and authorization

Supabase Auth provides email and password accounts with persisted, automatically refreshed sessions. Passwords need at least six characters and can be shown or hidden while typing. Confirmation and password-reset emails are delivered through Brevo, configured as the SMTP provider in Supabase.

Email links open the app through the `taskmanager://` protocol. Add `taskmanager://auth` to the Supabase redirect URLs.

## Security implementation

| Area | Measure |
|---|---|
| Data access | Row Level Security on every table limits each user to their own rows |
| Keys | Only the public anon key ships in the applications; it grants nothing without a signed-in session |
| Backups | A backup belonging to another account is rejected on import |
| Renderer | Context isolation and sandbox on, Node integration off |
| Navigation | In-window navigation blocked; web links open in the default browser |
| Local files | The `app://` handler refuses paths outside the built app |
| IPC | Quick-add messages are accepted only from the quick-add window |

## Third-party integrations

| Service | Use |
|---|---|
| Supabase | Authentication and database |
| Brevo | SMTP delivery of authentication emails |
| GitHub Releases and update.electronjs.org | Automatic updates |

## Project directory structure

```text
├── assets/             # application and tray icons
├── electron/           # main process, preload scripts, quick add, startup
├── scripts/            # environment check
├── src/                # React application
├── supabase/           # core SQL migrations
└── forge.config.cjs    # packaging
```

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Anon or publishable key |

The values are built into the installer.

## Installation and setup

### Install the application

Download **Personal Task Manager Setup.exe** from the [latest release](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/latest) and run it.

**Upgrading from 1.0.0:** export a backup, run `006_features.sql` in Supabase, quit the old app from the tray and run the new installer.

### Build from source

Requirements: Node.js 22.12 or newer.

```bash
git clone https://github.com/786riyaz/Personal_Task_Manager___ElectronJS.git
cd Personal_Task_Manager___ElectronJS
cp .env.example .env
npm install
npm start
```

### Database setup

In the Supabase SQL Editor, run these files in order.

| Step | Files | Source |
|---|---|---|
| Core schema | `001_schema.sql` to `007_skip_today.sql` | [`supabase/` in the Windows repository](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/tree/main/supabase) |
| Server push | `004_push.sql`, `008_push_snooze.sql` | [`supabase/` in the web repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS/tree/main/supabase) |
| Schedule | `005_cron.sql`, after the function is deployed | Web repository |

## Local development

| Command | Description |
|---|---|
| `npm start` | Check settings, build and run |
| `npm run make` | Build installers into `out/make/` |
| `npm run typecheck` | Type check |

Start with Windows and updates are active only in the installed app.

## Error handling and validation

| Situation | Handling |
|---|---|
| Missing `.env` | The build stops with an explanation |
| Save while offline | Queued and retried |
| Notification failure | Logged and reported when testing |
| Backup failure | Error shown in Settings |
| Shortcut used elsewhere | Settings reports that it is unavailable |

## Performance considerations

- Optimistic updates keep the interface responsive
- Only the built app, Electron code and runtime dependencies are packaged, inside an ASAR archive
- Background throttling is off so reminders are punctual

## Deployment architecture

1. Raise the version: `npm version patch --no-git-tag-version`
2. Run `npm run make`
3. Publish a GitHub release tagged `v<version>` with `Personal Task Manager Setup.exe`, `RELEASES` and the `.nupkg` file

Installed apps check at startup and every four hours, then offer **Restart to update**. The repository must be public for updates.

## Testing and code quality

TypeScript runs in strict mode through `npm run typecheck`.

## Important technical implementations

### Offline changes

```mermaid
flowchart LR
    A[User action] --> B[Update screen]
    B --> C[Queue change locally]
    C --> D{Online?}
    D -- Yes --> E[Send in order]
    D -- No --> F[Keep and retry every 15 s]
    E --> G[(Supabase)]
```

Data is refreshed every 30 seconds. A network or server error keeps a change in the queue; a rejected change is reported and dropped. The last loaded data is used when the server cannot be reached.

### Repeating tasks

A repeating task is a single row. When it is ticked it shows as done for that day and records the date in `done_dates`. After the day passes, the app saves a completed copy as history, moves the task to its next scheduled day and resets subtasks and progress. The copy's ID is derived from the task ID and date, so several devices doing this at once produce one record.

### Desktop notifications

The renderer checks tasks every 15 seconds and asks the main process to raise a native notification carrying the task ID. A button press returns to the renderer, which completes the task or schedules the snooze on this computer. Missed reminders appear when the app next runs.

## Related applications

Every app has a **Get App** menu that links to the others. All of them use the same account and data.

| Platform | Get it | Source |
|---|---|---|
| Web | [Open the app](https://786riyaz.github.io/Personal_Task_Manager___React_JS/) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_JS) |
| Windows | [Download latest installer](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/latest) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___ElectronJS) |
| Android | [Download latest APK](https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/latest) | [Repository](https://github.com/786riyaz/Personal_Task_Manager___React_Native) |

## Developer information

**Riyaz Pathan** · [github.com/786riyaz](https://github.com/786riyaz)
