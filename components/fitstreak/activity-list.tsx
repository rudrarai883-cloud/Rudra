"use client"

import { useState, type FormEvent } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { actions } from "@/lib/store"
import { formatDay, todayKey } from "@/lib/dates"
import { ACTIVITY_TYPES, type Activity, type ActivityType } from "@/lib/types"
import { ActivityIcon } from "./activity-icon"

export function ActivityList({ activities, emptyText }: { activities: Activity[]; emptyText: string }) {
  if (activities.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm leading-relaxed text-muted-foreground">
        {emptyText}
      </p>
    )
  }
  return (
    <ul className="flex flex-col gap-2">
      {activities.map((a) => (
        <ActivityRow key={a.id} activity={a} />
      ))}
    </ul>
  )
}

const inputCls =
  "h-10 rounded-lg border border-border bg-card px-2 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"

function ActivityRow({ activity }: { activity: Activity }) {
  const [editing, setEditing] = useState(false)
  const [type, setType] = useState<ActivityType>(activity.type)
  const [minutes, setMinutes] = useState(String(activity.minutes))
  const [date, setDate] = useState(activity.date)
  const [note, setNote] = useState(activity.note)

  function save(e: FormEvent) {
    e.preventDefault()
    const mins = Number(minutes)
    if (!Number.isInteger(mins) || mins < 1 || mins > 1440 || date > todayKey()) return
    actions.updateActivity(activity.id, { type, minutes: mins, date, note: note.trim() })
    setEditing(false)
  }

  function remove() {
    if (window.confirm(`Delete this ${activity.type.toLowerCase()} on ${formatDay(activity.date)}?`)) {
      actions.deleteActivity(activity.id)
    }
  }

  if (editing) {
    return (
      <li className="rounded-xl border border-primary bg-card p-3">
        <form onSubmit={save} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Type
              <select value={type} onChange={(e) => setType(e.target.value as ActivityType)} className={inputCls}>
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Minutes
              <input type="number" min={1} max={1440} required value={minutes} onChange={(e) => setMinutes(e.target.value)} className={inputCls} />
            </label>
            <label className="col-span-2 flex flex-col gap-1 text-xs font-medium sm:col-span-1">
              Date
              <input type="date" max={todayKey()} required value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Note
            <input type="text" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-foreground px-3 py-2 text-sm font-medium text-card">
              Save
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
        <ActivityIcon type={activity.type} className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-sm font-semibold">
          {activity.type} <span className="font-normal text-muted-foreground">{`· ${activity.minutes} min`}</span>
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {formatDay(activity.date)}
          {activity.note ? ` — ${activity.note}` : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          setType(activity.type)
          setMinutes(String(activity.minutes))
          setDate(activity.date)
          setNote(activity.note)
          setEditing(true)
        }}
        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={`Edit ${activity.type} on ${formatDay(activity.date)}`}
      >
        <Pencil className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={remove}
        className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-primary"
        aria-label={`Delete ${activity.type} on ${formatDay(activity.date)}`}
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </li>
  )
}
