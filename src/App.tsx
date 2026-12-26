import { Draggable, DraftSubtasks } from './subtasks'
import { Schedule, Plan } from './regular'
import { PasswordField } from './fields'
import logo from '../assets/icon.png'
import { useEffect, useRef, useState } from 'react'
import { DndContext, DragEndEvent, PointerSensor, KeyboardSensor, useSensor, useSensors, pointerWithin } from '@dnd-kit/core'
import { SortableContext, arrayMove, verticalListSortingStrategy, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { sb, Task, isSkipped, isRegular, onToday, nextOn, iso, shift, formatDate, weekday } from './lib'
import { useData } from './data'
import { Composer, Detail, Row, Zone } from './ui'
import { ListItem, Report, useReminders, NotifyButton, Dialogs, ask, hue } from './extras'
import { Calendar, Trash, Backup, DateChips } from './features'
import { DateField, TimeField } from './fields'
import { Icon } from './icons'
import { Filter, noFilter, matches, FilterBar, MetaPicker, Meta, noMeta, allTags } from './labels'
import { Streaks } from './streaks'
import { FocusTimer } from './focus'
import { DesktopSettingsPanel, UpdateReady, AutoBackup, useAutoBackup } from './settings'
import { quickAdd } from './quickadd'
import { NotifyPrefs } from './quiet'
import { TaskMenu, MenuAt } from './menu'
const AUTH_LINK = 'taskmanager://auth'
const PAGES = ['report', 'streaks', 'calendar', 'trash', 'settings'] // views that are not task lists
export function Login() {
const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [msg, setMsg] = useState('')
const go = async (signup: boolean) => {
const { data, error } = signup ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: AUTH_LINK } }) : await sb.auth.signInWithPassword({ email, password })
setMsg(error ? error.message : signup && !data.session ? 'Check your email to confirm your account.' : '')
}
return <form className="hero w-[min(92vw,22rem)] mx-auto mt-20 flex flex-col gap-3" onSubmit={e => { e.preventDefault(); go(false) }}>
<img src={logo} alt="" className="w-16 h-16 rounded-2xl" /><h1 className="text-2xl font-extrabold">Personal Task Manager</h1><p className="mut mb-2">Plan your day, one task at a time.</p>
<input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
<PasswordField required minLength={6} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
<button className="btn">Log in</button>
<button type="button" className="ghost" onClick={e => { if (e.currentTarget.form!.reportValidity()) go(true) }}>Sign up</button>
<button type="button" className="mut underline" onClick={async () => {
if (!email) return setMsg('Enter your email above first.')
const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: AUTH_LINK })
setMsg(error ? error.message : 'If an account exists for this email, a reset link is on its way.')
}}>Forgot password?</button>
<p role="alert">{msg}</p>
</form>
}
export default function Main({ uid }: { uid: string }) {
const store = useData(uid)
useReminders(store.data)
useAutoBackup(store.data, !store.loading && !store.error)
useEffect(() => window.desktop.onCompleteTask(id => {
const task = store.data.tasks.find(t => t.id === id)
if (task && !task.is_completed) store.toggle(task)
}), [store.data])
const [date, setDate] = useState(''), [time, setTime] = useState('')
const [more, setMore] = useState(false)
const { lists, task_groups, tasks } = store.data
const [view, setView] = useState('myday')
const [search, setSearch] = useState(''), [openId, setOpenId] = useState<string | null>(null)
const [closed, setClosed] = useState<Record<string, boolean>>({})
const [undo, setUndo] = useState<null | (() => void)>(null)
const [today, setToday] = useState(iso())
const [target, setTarget] = useState(''), [group, setGroup] = useState('')
const [cols, setCols] = useState(localStorage.getItem('columns') === '1' ? 1 : 2)
useEffect(() => localStorage.setItem('columns', String(cols)), [cols])
const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0f171c' : '#f2f5f6'); localStorage.setItem('theme', theme); window.desktop.theme(theme) }, [theme])
useEffect(() => { const t = setInterval(() => setToday(iso()), 30000); return () => clearInterval(t) }, [])
useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 8000); return () => clearTimeout(t) }, [undo])
const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
const home = lists.find(l => l.is_my_day), others = lists.filter(l => !l.is_my_day)
const list = view === 'myday' ? home : lists.find(l => l.id === view)
const smart: Record<string, [string, (t: Task) => boolean]> = {
myday: ['My Day', t => t.my_day_date === today], report: ['Weekly report', () => false], calendar: ['Calendar', () => false], trash: ['Trash', () => false], settings: ['Settings', () => false], important: ['Important', t => t.is_important],
planned: ['Planned', t => !!t.due_date], all: ['All tasks', () => true], streaks: ['Streaks and history', () => false], daily: ['Regular Task', isRegular], search: ['Search', t => !!search && [t.title, t.notes ?? '', ...(t.tags ?? [])].some(s => s.toLowerCase().includes(search.toLowerCase()))],
}
const [chosen, setFilter] = useState<Filter>(noFilter)
const tags = allTags(tasks)
// a tag that no longer exists must not keep hiding tasks
const filter: Filter = { priority: chosen.priority, tag: tags.includes(chosen.tag) ? chosen.tag : '' }
const filtering = !!(filter.priority || filter.tag)
const inView = tasks.filter(view === 'myday' ? t => isRegular(t) ? onToday(t, today) && !isSkipped(t, today) : t.list_id === home?.id || t.my_day_date === today : list ? t => t.list_id === list.id : smart[view]?.[1] ?? (() => false)).sort((a, b) =>
view === 'myday' ? +b.is_current - +a.is_current || a.position - b.position
: view === 'planned' ? (a.due_date! + (a.due_time ?? '')).localeCompare(b.due_date! + (b.due_time ?? '')) || a.position - b.position : a.position - b.position)
const shown = filtering ? inView.filter(t => matches(t, filter)) : inView
const active = shown.filter(t => !t.is_completed), completed = shown.filter(t => t.is_completed)
// finished daily tasks leave My Day until tomorrow (they stay on the Daily tasks page)
const done = view === 'myday' ? completed.filter(t => !isRegular(t)) : completed
const clearable = done.filter(t => !isRegular(t))
const groups = task_groups.filter(g => g.list_id === list?.id).sort((a, b) => a.position - b.position)
const suggestions = view === 'myday' ? tasks.filter(t => !t.is_completed && !isRegular(t) && t.my_day_date !== today && t.list_id !== home?.id && (t.my_day_date === shift(-1) || t.due_date === today)) : []
const open = tasks.find(t => t.id === openId)
const doneToday = inView.filter(t => t.is_completed).filter(t => t.completed_at && iso(new Date(t.completed_at)) === today).length
const total = inView.filter(t => !t.is_completed).length + doneToday
const accent = view === 'myday' ? '#ffc857' : view === 'important' ? '#ff8fab' : view === 'planned' ? '#5eead4' : lists.some(l => l.id === view) ? hue(view) : '#a78bfa'
function dragEnd({ active: a, over }: DragEndEvent) {
const task = tasks.find(t => t.id === a.id), to = over?.data.current as any
const from = String(a.id), dest = String(over?.id)
if (from.startsWith('list:')) {
const i = others.findIndex(l => 'list:' + l.id === from), j = others.findIndex(l => 'list:' + l.id === dest)
if (i < 0 || j < 0 || i === j) return
arrayMove(others, i, j).forEach((l, n) => { if (l.position !== n) store.edit('lists', l.id, { position: n }) })
return
}
if (from.startsWith('grp:')) {
const i = groups.findIndex(g => 'grp:' + g.id === from), j = groups.findIndex(g => 'grp:' + g.id === dest)
if (i < 0 || j < 0 || i === j) return
arrayMove(groups, i, j).forEach((g, n) => { if (g.position !== n) store.edit('task_groups', g.id, { position: n }) })
return
}
if (!task || !to || a.id === over!.id) return
const other: Task | undefined = to.task
// views that mix lists: reorder within the same section, without moving the task to another list
if (other && (!list || (view === 'myday' && (task.list_id !== home?.id || other.list_id !== home?.id)))) {
const section = (t: Task) => [t.is_completed, view === 'myday' ? [t.list_id === home?.id, t.is_current] : view === 'daily' ? t.repeat_rule : view === 'planned' ? [t.due_date, t.due_time] : ''].join()
if (section(task) !== section(other)) return
const rows = shown.filter(t => section(t) === section(task))
const i = rows.findIndex(t => t.id === task.id), j = rows.findIndex(t => t.id === other.id)
if (i < 0 || j < 0) return
const moved = arrayMove(rows, i, j), prev = moved[j - 1]?.position, next = moved[j + 1]?.position
store.edit('tasks', task.id, { position: prev == null ? next - 1000 : next == null ? prev + 1000 : (prev + next) / 2 })
return
}
// a gap in My Day must not pull a task out of its own list
if (view === 'myday' && over!.id === 'none' && task.list_id !== home?.id) return
const list_id = other?.list_id ?? to.list_id, group_id = other ? other.group_id : to.group_id
let position = Date.now()
if (other) {
const rows = tasks.filter(t => t.list_id === list_id && t.group_id === group_id && t.id !== task.id).sort((x, y) => x.position - y.position)
let i = rows.findIndex(t => t.id === other.id)
if (task.group_id === group_id && task.position < other.position) i++
const prev = rows[i - 1]?.position, next = rows[i]?.position
position = prev == null ? next - 1000 : next == null ? prev + 1000 : (prev + next) / 2
} else if (task.list_id === list_id && task.group_id === group_id) return
store.edit('tasks', task.id, { list_id, group_id, position })
}
const blank: Plan = { repeat_rule: 'daily', repeat_days: null, due_time: null, remind_days: null, remind_time: null }
const [plan, setPlan] = useState<Plan>(blank)
const [drafts, setDrafts] = useState<string[]>([])
const [menu, setMenu] = useState<MenuAt | null>(null)
// Regular Task add box stays one line until clicked
const [planOpen, setPlanOpen] = useState(false)
useEffect(() => {
setPlanOpen(false)
const away = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('.composer,dialog')) setPlanOpen(false) }
addEventListener('pointerdown', away)
return () => removeEventListener('pointerdown', away)
}, [view])
const saveDrafts = (taskId: string) => {
drafts.forEach((title, i) => store.add('subtasks', { task_id: taskId, title, is_completed: false, position: Date.now() + i }))
setDrafts([])
}
const [meta, setMeta] = useState<Meta>(noMeta)
const metaFields = () => ({ ...(meta.priority && { priority: meta.priority }), ...(meta.tags.length && { tags: meta.tags }) })
const addTask = (text: string) => {
const q = quickAdd(text, view !== 'daily', store.upgraded)
const title = q.title
const extraMeta = { ...metaFields(), ...(q.priority && { priority: q.priority }), ...(q.tags.length && { tags: [...new Set([...meta.tags, ...q.tags.map(x => allTags(tasks).find(k => k.toLowerCase() === x) ?? x)])] }) }
setPlanOpen(false)
// a new task must not vanish behind the current filter
if (filtering && !matches(extraMeta, filter)) setFilter(noFilter)
setMeta(noMeta)
if (view === 'daily') {
if (!home) return
const extra = Object.fromEntries(Object.entries(plan).filter(([, v]) => v !== null)) as Partial<Task>
saveDrafts(store.newTask({ ...extra, ...(q.time && { due_time: q.time }), ...extraMeta, title, list_id: home.id, due_date: nextOn(plan.repeat_rule!, plan.repeat_days ?? [], today) }))
return setPlan(blank)
}
const list_id = list?.id ?? (lists.some(l => l.id === target) ? target : home?.id)
if (!list_id) return alert('Create a list first.')
const day = q.date || date, at = q.time || time
saveDrafts(store.newTask({ ...extraMeta, title, list_id, group_id: groups.some(g => g.id === group) ? group : null,
my_day_date: view === 'myday' ? today : null, is_important: view === 'important', due_date: day || (at || view === 'planned' ? today : null), due_time: at || null }))
setDate(''); setTime('')
}
const addOn = (day: string) => ask(`New task on ${formatDate(day)}`).then(text => {
if (!text?.trim() || !home) return
const q = quickAdd(text.trim(), false, store.upgraded)
store.newTask({ title: q.title, list_id: home.id, due_date: day, due_time: q.time || null, my_day_date: day === today ? today : null,
...(q.priority && { priority: q.priority }), ...(q.tags.length && { tags: q.tags.map(x => tags.find(k => k.toLowerCase() === x) ?? x) }) })
})
const remove = (t: Task) => { store.remove('tasks', t.id); setUndo(() => () => store.edit('tasks', t.id, { deleted_at: null })); setOpenId(null) }
const rename = (t: 'lists' | 'task_groups', id: string, old: string) => ask('Rename', old).then(v => { if (v?.trim()) store.edit(t, id, { name: v.trim() }) })
const tasksRef = useRef(tasks); tasksRef.current = tasks
// tasks typed in the quick add window
useEffect(() => {
if (!home) return
const take = () => window.desktop.takeQuickTasks().then(items => items.forEach(item => {
const q = quickAdd(item.title, true, store.upgraded), known = allTags(tasksRef.current)
store.newTask({ id: item.id, title: q.title, list_id: home.id, my_day_date: q.date > iso() ? null : iso(),
due_date: q.date || (q.time ? iso() : null), due_time: q.time || null, ...(q.priority && { priority: q.priority }),
...(q.tags.length && { tags: q.tags.map(x => known.find(k => k.toLowerCase() === x) ?? x) }) })
}))
take()
return window.desktop.onQuickTask(take)
}, [home?.id])
useEffect(() => {
const keys = (e: KeyboardEvent) => {
if (e.key === 'Escape') return setOpenId(null)
if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input,textarea,select')) return
const views: Record<string, string> = { '1': 'myday', '2': 'important', '3': 'planned', r: 'report' }
if (views[e.key]) setView(views[e.key])
else if (e.key === 't') setTheme(v => v === 'dark' ? 'light' : 'dark')
else if (e.key === 'n') { e.preventDefault(); document.querySelector('textarea')?.focus() }
else if (e.key === '/') { e.preventDefault(); document.querySelector<HTMLInputElement>('#search')?.focus() }
}
addEventListener('keydown', keys)
return () => removeEventListener('keydown', keys)
}, [])
const newList = () => ask('New list').then(v => { if (v?.trim()) setView(store.add('lists', { name: v.trim() })) })
const rows = (items: Task[]) => <SortableContext items={items.map(t => t.id)} strategy={rectSortingStrategy}>
<div className="tasks">{items.map(t => <Row key={t.id} task={t} store={store} showList={t.list_id !== list?.id && !(view === 'daily' && t.list_id === home?.id)} menu={(x, y) => setMenu({ id: t.id, x, y })} open={() => setOpenId(t.id)} />)}</div></SortableContext>
const nav = (id: string) => `item nav ${view === id ? 'on' : ''}`
if (store.loading) return <p className="p-6">Loading your tasks…</p>
if (store.error) return <p className="p-6">Could not load tasks: {store.error.message}. Check that supabase/schema.sql has been run.</p>
const current = tasks.find(t => t.is_current && !t.is_completed)
return <DndContext sensors={sensors} collisionDetection={args => pointerWithin({ ...args, droppableContainers: args.droppableContainers.filter(c => { const a = String(args.active.id), id = String(c.id); return a.startsWith('list:') || a.startsWith('grp:') ? id.startsWith(a.slice(0, a.indexOf(':') + 1)) : !id.startsWith('grp:') }) })} onDragEnd={dragEnd}>
<div className={`shell ${current ? 'has-focus' : ''}`} style={{ '--acc': accent } as React.CSSProperties}>
<nav className="side">
<h2 className="brand flex items-center gap-2 !text-base whitespace-nowrap"><img src={logo} alt="" className="w-7 h-7 rounded-lg" />Personal Task Manager</h2>
<input id="search" type="search" placeholder="Search tasks" value={search} onChange={e => { setSearch(e.target.value); setView('search') }} />
<Zone id="myday" data={{ list_id: home?.id, group_id: null }}><button className={nav('myday')} onClick={() => setView('myday')}><Icon name="sun" /> My Day</button></Zone>
{['daily', 'important', 'planned', 'all', 'calendar', 'report', 'streaks', 'trash'].map(k => <button key={k} className={nav(k)} onClick={() => setView(k)}><Icon name={k} /> {smart[k][0]}</button>)}
<h3 className="side-title">My lists</h3>
<SortableContext items={others.map(l => 'list:' + l.id)} strategy={verticalListSortingStrategy}>
{others.map(l => <ListItem key={l.id} list={l} active={view === l.id} open={() => setView(l.id)} />)}</SortableContext>
<button className="ghost" onClick={newList}><Icon name="plus" /> New list</button>
{!others.length && <button className="btn" onClick={() => ['Work', 'Personal', 'Grocery', 'Learning', 'Entertainment'].forEach((name, i) => store.add('lists', { name, position: i }))}>Add default lists</button>}
<div className="side-foot">
<UpdateReady />
<button className={nav('settings')} onClick={() => setView('settings')}>Settings</button>
</div>
</nav>
<main className={`cols-${cols}`}>
<header className="top">
<div className="top-title">
<h1>{list?.name ?? smart[view]?.[0]}</h1>
{!PAGES.includes(view) && <div className="actions">
<button className="ghost cols-toggle" onClick={() => setCols(cols === 2 ? 1 : 2)}>{cols === 2 ? 'Single column' : 'Two columns'}</button>
{list && <>
<button className="ghost" onClick={() => ask('New group').then(v => { if (v?.trim()) store.add('task_groups', { name: v.trim(), list_id: list.id }) })}>+ Group</button>
{!list.is_my_day && <><button className="ghost" onClick={() => rename('lists', list.id, list.name)}>Rename</button>
<button className="danger" onClick={() => ask('Move this list and its tasks to Trash?', '', true).then(v => { if (v) { store.remove('lists', list.id); setView('myday') } })}>Delete</button></>}
</>}
</div>}
</div>
{view === 'myday' && <>
<p className="mut">{weekday(today, true)}, {formatDate(today)}. {total ? `${doneToday} of ${total} done today.` : 'Nothing planned yet.'}</p>
<div className="bar"><i style={{ width: `${total ? doneToday / total * 100 : 0}%` }} /></div>
</>}
</header>
{store.needsUpgrade && <p className="box mb-3" role="status">To turn on notes, priority and tags, run <b>supabase/006_features.sql</b> once in the Supabase SQL Editor, then reopen the app.</p>}
{!PAGES.includes(view) && store.upgraded && (filtering || tags.length > 0 || tasks.some(t => t.priority)) && <FilterBar filter={filter} set={setFilter} tags={tags} />}
{view === 'report' && <Report data={store.data} />}
{view === 'streaks' && <Streaks tasks={tasks} all={store.all.tasks} open={setOpenId} />}
{view === 'calendar' && <Calendar tasks={tasks} open={setOpenId} add={addOn} />}
{view === 'trash' && <Trash store={store} />}
{view === 'settings' && <div className="box side flex flex-col gap-2 max-w-md" style={{ position: 'static', height: 'auto' }}>
<DesktopSettingsPanel />
<NotifyButton />
<NotifyPrefs />
<button className="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /> {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
<button className="ghost" onClick={() => sb.auth.signOut()}>Log out</button>
<details open><summary>Backup and cleanup</summary>
<AutoBackup data={store.data} />
<Backup store={store} uid={uid} />
<button className="danger" onClick={() => ask('Delete completed tasks from all lists?', '', true).then(v => { if (v) { store.wipeDone(); setOpenId(null); setUndo(null) } })}>Delete completed</button>
<button className="danger mt-1" onClick={() => ask('Type DELETE to remove every task in all lists').then(v => { if (v?.trim() === 'DELETE') { store.wipe(); setOpenId(null); setUndo(null) } })}>Delete all tasks</button>
<button className="danger mt-1" onClick={() => ask('Type DELETE to remove all tasks, groups and lists').then(v => { if (v?.trim() === 'DELETE') { store.wipeData(); setView('myday'); setOpenId(null); setUndo(null) } })}>Delete all data</button>
</details>
</div>}
{view !== 'search' && !PAGES.includes(view) && <div className="box composer" onFocus={() => setPlanOpen(true)} onClick={e => { if (!(e.target as HTMLElement).closest('button')) setPlanOpen(true) }}>
<Composer onSave={addTask} placeholder="Add a task" />
<div className={view === 'daily' && !planOpen ? 'hidden' : 'contents'}>
<DraftSubtasks value={drafts} onChange={setDrafts} />
{view === 'daily' ? <div className="mt-3 flex flex-col gap-2 max-w-xl">
<select className="self-start" aria-label="Repeats" value={plan.repeat_rule!} onChange={e => { const rule = e.target.value as Plan['repeat_rule']; const now = new Date(); setPlan({ ...plan, repeat_rule: rule, repeat_days: rule === 'weekly' ? [now.getDay()] : rule === 'monthly' ? [now.getDate()] : null, remind_days: null }) }}>
<option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select>
<Schedule plan={plan} set={p => setPlan(v => ({ ...v, ...p }))} />
</div> : <>
<button type="button" className="toggle" aria-expanded={more} onClick={() => setMore(!more)}><Icon name="planned" /> {date || time ? 'Schedule set' : 'Set date and time'}</button>
{(more || date || time) && <div className="schedule">
<DateChips value={date} set={setDate} />
<DateField label="Due date" value={date} onChange={setDate} />
<TimeField label="Due time" value={time} onChange={setTime} />
</div>}
</>}
{store.upgraded && <MetaPicker value={meta} onChange={setMeta} known={tags} />}
{view !== 'daily' && ((!list && lists.length > 0) || groups.length > 0) && <div className="schedule">
{!list && lists.length > 0 && <select value={target} onChange={e => setTarget(e.target.value)} aria-label="List">{lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select>}
{groups.length > 0 && <select value={group} onChange={e => setGroup(e.target.value)} aria-label="Group"><option value="">No group</option>{groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select>}
</div>}
</div>
</div>}
{list ? <>
<Zone id="none" data={{ list_id: list.id, group_id: null }} className={groups.length ? 'min-h-2' : ''}>{rows(active.filter(t => !t.group_id && t.list_id === list.id))}</Zone>
<div className="groups"><SortableContext items={groups.map(g => 'grp:' + g.id)} strategy={rectSortingStrategy}>{groups.map(g => {
const all = inView.filter(t => t.group_id === g.id), visible = shown.filter(t => t.group_id === g.id)
return <Draggable key={g.id} id={'grp:' + g.id}>{grip => <Zone id={'g:' + g.id} data={{ list_id: list.id, group_id: g.id }} className="box">
<div className="bar mb-3"><i style={{ width: `${all.length ? all.filter(t => t.is_completed).length / all.length * 100 : 0}%` }} /></div>
<div className="flex gap-3 mb-2 items-center">
{grip}
<button className="flex-1 text-left font-semibold" onClick={() => setClosed({ ...closed, [g.id]: !closed[g.id] })}>{closed[g.id] ? '▸' : '▾'} <span className="group-name">{g.name}</span> <span className="mut font-normal">{all.filter(t => t.is_completed).length}/{all.length} done</span></button>
<button className="ghost sm" onClick={() => rename('task_groups', g.id, g.name)}>Rename</button>
<button className="danger sm" onClick={() => ask('Delete group? Its tasks stay in the list.', '', true).then(v => { if (v) store.remove('task_groups', g.id) })}>Delete</button>
</div>
{!closed[g.id] && rows(visible.filter(t => !t.is_completed))}
</Zone>}</Draggable>
})}</SortableContext></div>
{view === 'myday' && active.some(t => t.list_id !== home?.id) && <section className={groups.length || active.some(t => t.list_id === home?.id) ? 'mt-3' : ''}><h2 className="font-semibold mb-2">From your lists</h2>{rows(active.filter(t => t.list_id !== home?.id))}</section>}
</> : view === 'daily' ? ['daily', 'weekly', 'monthly'].map(rule => {
const items = shown.filter(t => t.repeat_rule === rule)
return items.length > 0 && <section key={rule} className="mt-3"><h2 className="font-semibold mb-2 capitalize">{rule} ({items.length})</h2>{rows([...items].sort((a, b) => +(a.is_completed || isSkipped(a, today)) - +(b.is_completed || isSkipped(b, today))))}</section>
}) : rows(active)}
{!PAGES.includes(view) && !shown.length && <div className="text-center mut py-10"><Icon name={view === 'search' ? 'search' : 'sun'} className="big" />{filtering && inView.length ? 'No tasks match these filters.' : view === 'search' ? 'Type to find a task.' : 'All clear. Add a task to get started.'}</div>}
{view !== 'daily' && done.length > 0 && <div className="flex items-start gap-3 mt-4">
<details className="flex-1 min-w-0"><summary className="mut mb-2">Completed ({done.length})</summary>{rows(done)}</details>
{clearable.length > 0 && <button className="danger sm shrink-0" onClick={() => ask(`Delete ${clearable.length} completed task(s) shown here? You can restore them from Trash for 7 days.`, '', true).then(v => { if (v) { store.removeTasks(clearable.map(t => t.id)); setOpenId(null) } })}>Clear completed</button>}
</div>}
{suggestions.length > 0 && <section className="mt-6">
<div className="flex justify-between mb-2"><h2 className="font-semibold">Suggestions</h2><button className="ghost sm" onClick={() => suggestions.forEach(t => store.edit('tasks', t.id, { my_day_date: today }))}>Add all</button></div>
{suggestions.map(t => <button key={t.id} className="suggest" onClick={() => store.edit('tasks', t.id, { my_day_date: today })}>+ {t.title}</button>)}
</section>}
</main>
</div>
<Dialogs />
{menu && <TaskMenu at={menu} store={store} close={() => setMenu(null)} edit={() => setOpenId(menu.id)} remove={remove} />}
<FocusTimer task={current} store={store} open={setOpenId} />
{open && <Detail key={open.id} task={open} store={store} close={() => setOpenId(null)} onDelete={() => remove(open)} />}
{undo && <div className="toast" role="status">Task deleted <button className="ml-3 btn sm" onClick={() => { undo(); setUndo(null) }}>Undo</button></div>}
</DndContext>
}
