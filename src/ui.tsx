import { Subtasks, subsOf } from './subtasks'
import { hue } from './extras'
import { ScheduleText, kindName } from './regular'
import { Schedule } from './regular'
import { useState, KeyboardEvent, CSSProperties } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Task, percent, isRegular, onToday, nextOn, iso, isSkipped, friendlyDate, formatTime, shift } from './lib'
import { Store } from './data'
import { DateField, TimeField } from './fields'
import { PriorityChip, TagChips, PrioritySelect, TagInput } from './labels'
import { Notes } from './notes'
import { Icon } from './icons'
export const submitKey = (fn: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); fn() } }
export function Composer({ onSave, placeholder }: { onSave: (text: string) => void; placeholder: string }) {
const [text, setText] = useState('')
const save = () => { if (text.trim()) { onSave(text.trim()); setText('') } }
return <div className="flex gap-2 items-end">
<textarea className="flex-1" rows={Math.min(6, text.split('\n').length)} value={text} placeholder={placeholder} onChange={e => setText(e.target.value)} onKeyDown={submitKey(save)} />
<button className="btn" onClick={save}><Icon name="plus" /> Add</button>
</div>
}
export function Zone({ id, data, children, className = '' }: any) {
const { setNodeRef, isOver } = useDroppable({ id, data })
return <div ref={setNodeRef} className={`${className} rounded-lg ${isOver ? 'outline-2 outline-dashed outline-(--acc)' : ''}`}>{children}</div>
}
export function Row({ task, store, open, showList, menu }: { task: Task; store: Store; open: () => void; showList: boolean; menu: (x: number, y: number) => void }) {
const s = useSortable({ id: task.id, data: { task } })
const today = iso()
const time = task.due_time?.slice(0, 5)
const regular = isRegular(task)
const skipped = isSkipped(task)
const late = regular ? !skipped && !task.is_completed && !!time && onToday(task, today) && time < new Date().toTimeString().slice(0, 5) : !!task.due_date && !task.is_completed && (task.due_date < today || (task.due_date === today && !!time && time < new Date().toTimeString().slice(0, 5)))
const due = regular ? time && `${late ? 'Overdue: ' : ''}${formatTime(time)}` : task.due_date && `${late ? 'Overdue: ' : ''}${friendlyDate(task.due_date)}${time ? ', ' + formatTime(time) : ''}`
const subs = subsOf(store, task.id), subsDone = subs.filter(x => x.is_completed).length
// with subtasks, progress is counted from them
const pct = task.is_completed ? 0 : subs.length ? Math.round(subsDone * 100 / subs.length) : percent(task)
const showPie = !task.is_completed && (subs.length > 0 || pct > 0)
const [expanded, setExpanded] = useState(false)
const list = showList ? store.data.lists.find(l => l.id === task.list_id) : undefined
const kind = task.repeat_rule
return <div ref={s.setNodeRef} onContextMenu={e => { if ((e.target as HTMLElement).closest('input[type=text],textarea')) return; e.preventDefault(); menu(e.clientX, e.clientY) }} style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition, opacity: s.isDragging ? .5 : 1, ...(list && { '--list': hue(list.id) }) } as CSSProperties}
className={`task flex gap-2.5 items-start p-2.5 ${task.is_current ? 'now' : ''} ${kind ? 'rep-' + kind : ''} ${list ? 'from-list' : ''}`}>
<button className="mut touch-none cursor-grab" aria-label="Drag task" {...s.attributes} {...s.listeners}><Icon name="grip" /></button>
{showPie ? <button className="pie mt-0.5" style={{ '--p': `${pct}%` } as CSSProperties} onClick={() => store.toggle(task)} aria-label={`Complete (${pct}% done)`} title="Mark complete" />
: <input type="checkbox" className="check mt-0.5" checked={task.is_completed} onChange={() => store.toggle(task)} aria-label="Complete" />}
<div className="flex-1 min-w-0">
<button className="w-full text-left" onClick={open}>
<div className={`whitespace-pre-wrap break-words ${task.is_completed ? 'line-through mut' : ''}`}>{task.title}</div>
{task.is_current && <div className="text-xs text-(--now)">Working on now</div>}
{(showPie || list || skipped || due || kind || task.priority || !!task.tags?.length || task.notes) && <div className="flex flex-wrap gap-1.5 mt-1.5">
{showPie && <span className="chip">{pct}%</span>}
<PriorityChip value={task.priority} />
{list && <span className="chip"><i className="dot" style={{ background: hue(list.id) }} />{list.name}</span>}
{regular && kind !== 'daily' && <span className="chip"><ScheduleText task={task} /></span>}
{skipped && <span className="chip">Skipped today</span>}
{due && <span className={`chip ${late ? 'late' : ''}`}>{due}</span>}
{kind && <span className="chip kind">{kindName(kind)}</span>}
<TagChips tags={task.tags} />
{task.notes && <span className="chip">Notes</span>}
</div>}
</button>
{late && !regular && <div className="flex flex-wrap gap-1.5 mt-1.5">
{([['Today', 0], ['Tomorrow', 1], ['Next week', 7]] as const).filter(([, n]) => n > 0 || task.due_date! < today).map(([label, n]) => <button type="button" key={label} className="ghost sm" onClick={() => store.edit('tasks', task.id, { due_date: shift(n) })}>{label}</button>)}
</div>}
{subs.length > 0 && <button type="button" className="mut text-xs font-semibold mt-1.5" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? '▾' : '▸'} {subsDone}/{subs.length} subtasks</button>}
{expanded && subs.length > 0 && <div className="mt-1.5"><Subtasks taskId={task.id} store={store} /></div>}
</div>
<button className={`icon-btn star ${task.is_important ? 'on' : ''}`} aria-label="Important" aria-pressed={task.is_important} onClick={() => store.edit('tasks', task.id, { is_important: !task.is_important })}><Icon name="star" /></button>
</div>
}
export function Detail({ task, store, close, onDelete }: { task: Task; store: Store; close: () => void; onDelete: () => void }) {
const [title, setTitle] = useState(task.title)
const set = (p: Partial<Task>) => store.edit('tasks', task.id, p)
const saveTitle = () => { if (title.trim() && title !== task.title) set({ title: title.trim() }) }
const inDay = task.my_day_date === iso()
const home = store.data.lists.find(l => l.is_my_day)?.id === task.list_id
const local = task.reminder_at ? new Date(new Date(task.reminder_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
const current = () => {
store.data.tasks.filter(t => t.is_current && t.id !== task.id).forEach(t => store.edit('tasks', t.id, { is_current: false }))
set({ is_current: !task.is_current, my_day_date: iso() })
}
const rDate = local.slice(0, 10), rTime = local.slice(11, 16)
const remind = (d: string, t: string) => { if ('Notification' in window) Notification.requestPermission(); set({ reminder_at: d ? new Date(`${d}T${t || '00:00'}`).toISOString() : null }) }
const done = () => { saveTitle(); close() }
const plan = (p: Partial<Task>) => set({ ...p, ...(p.repeat_days && { due_date: nextOn(task.repeat_rule!, p.repeat_days, iso()) }) })
const repeat = (value: Task['repeat_rule'] | '') => {
const rule = value || null, now = new Date()
const days = rule === 'weekly' ? [now.getDay()] : rule === 'monthly' ? [now.getDate()] : null
set({ repeat_rule: rule, ...((days || 'repeat_days' in task) && { repeat_days: days, remind_days: null }), ...(!rule && 'remind_time' in task && { remind_time: null }), ...(rule && { due_date: iso(), reminder_at: null }) })
}
const [drag, setDrag] = useState<number | null>(null) // slider value until released, so one change is saved
const subs = subsOf(store, task.id)
const progress = subs.length ? Math.round(subs.filter(s => s.is_completed).length * 100 / subs.length) : drag ?? percent(task)
const saveProgress = () => {
if (drag === null) return
setDrag(null)
if (drag === 100) store.toggle(task)
else set(drag ? { progress_done: drag, progress_total: 100 } : { progress_done: null, progress_total: null })
}
return <>
<button className="scrim scrim-detail" aria-label="Close task" onClick={done} />
<aside className="panel">
<div className="panel-head"><h2>Task details</h2><button className="btn" onClick={done}>Done</button></div>
<textarea rows={5} value={title} onChange={e => setTitle(e.target.value)} onBlur={saveTitle} onKeyDown={submitKey(saveTitle)} />
{store.upgraded && <>
<Notes value={task.notes ?? ''} save={notes => set({ notes: notes.trim() ? notes : null })} />
<div className="row"><span>Priority</span><PrioritySelect value={task.priority} onChange={priority => set({ priority })} /></div>
<TagInput value={task.tags ?? []} onChange={tags => set({ tags: tags.length ? tags : null })} known={store.data.tasks.flatMap(t => t.tags ?? [])} />
</>}
{!home && !isRegular(task) && <button className="btn" onClick={() => set(inDay ? { my_day_date: null, is_current: false } : { my_day_date: iso() })}>{inDay ? 'Remove from My Day' : 'Add to My Day'}</button>}
<label className="mut">List <select value={task.list_id} onChange={e => set({ list_id: e.target.value, group_id: null })}>{store.data.lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
{!task.is_completed && <button className="btn" onClick={current}>{task.is_current ? 'Stop working on this' : 'Work on this now'}</button>}
{!task.is_completed && <div>
<div className="flex justify-between"><span className="mut">Progress</span><b>{progress}%</b></div>
{subs.length > 0 ? <p className="mut text-xs">Counted from subtasks.</p> : <input type="range" className="progress" min={0} max={100} step={10} value={progress} aria-label="Progress" onChange={e => setDrag(+e.target.value)} onPointerUp={saveProgress} onKeyUp={saveProgress} onBlur={saveProgress} />}
</div>}
{!isRegular(task) && <>
<div className="row"><span>Due date</span><DateField label="Due date" value={task.due_date ?? ''} onChange={v => set({ due_date: v || null, ...(!v && { due_time: null }) })} /></div>
<div className="row"><span>Time</span><TimeField label="Due time" value={task.due_time?.slice(0, 5) ?? ''} onChange={v => set({ due_time: v || null, due_date: task.due_date ?? iso() })} /></div>
<div className="row"><span>Remind me</span><div className="stack"><DateField label="Reminder date" value={rDate} onChange={v => remind(v, rTime)} /><TimeField label="Reminder time" value={rTime} onChange={v => remind(rDate || (v && iso()), v)} /></div></div>
</>}
{isRegular(task) && <Schedule plan={task} set={plan} />}
<label className="mut">Repeat <select value={task.repeat_rule ?? ''} onChange={e => repeat(e.target.value as Task['repeat_rule'] | '')}>
<option value="">Never</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label>
<h3 className="font-semibold">Subtasks</h3>
<Subtasks taskId={task.id} store={store} />
<button className="danger" onClick={onDelete}>Delete task</button>
</aside>
</>
}
