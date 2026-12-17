"use client"

import { useState, type FormEvent } from "react"
import { Check } from "lucide-react"
import { actions } from "@/lib/store"
import { todayKey } from "@/lib/dates"
import { ACTIVITY_TYPES, type ActivityType } from "@/lib/types"
import { ActivityIcon } from "./activity-icon"

const PRESETS = [15, 30, 45, 60]

export function LogActivityForm() {
  const [type, setType] = useState<ActivityType>("Run")
  const [minutes, setMinutes] = useState("30")
  const [date, setDate] = useState(todayKey())
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const mins = Number(minutes)
    if (!Number.isInteger(mins) || mins < 1 || mins > 1440) {
      setError("Enter a whole number of minutes between 1 and 1440.")
      return
    }
    if (date > todayKey()) {
      setError("You can't log activities in the future.")
      return
    }
    actions.addActivity({ type, minutes: mins, date, note: note.trim() })
    setError("")
    setNote("")
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
      <h2 className="font-display text-lg font-bold">Log an activity</h2>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Type</legend>
        <div className="grid grid-cols-4 gap-2">
          {ACTIVITY_TYPES.map((t) => (
            <label
              key={t}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                type === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-foreground hover:bg-muted"
              }`}
            >
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} className="sr-only" />
              <ActivityIcon type={t} className="size-5" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="minutes" className="text-sm font-medium">
            Duration (minutes)
          </label>
          <input
            id="minutes"
            type="number"
            inputMode="numeric"
            min={1}
            max={1440}
            required
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            className="h-11 rounded-lg border border-border bg-card px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
          />
          <div className="flex gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setMinutes(String(p))}
                className={`flex-1 rounded-md border px-2 py-1 text-xs font-medium ${
                  minutes === String(p) ? "border-foreground bg-foreground text-card" : "border-border hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="date" className="text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            type="date"
            required
            max={todayKey()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-11 rounded-lg border border-border bg-card px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="note" className="text-sm font-medium">
          Note <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="note"
          type="text"
          maxLength={280}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="5k easy pace, felt great"
          className="h-11 rounded-lg border border-border bg-card px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-primary">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-display text-base font-bold text-primary-foreground transition-transform hover:brightness-95 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        {saved ? (
          <>
            <Check className="size-5" aria-hidden="true" /> Logged
          </>
        ) : (
          "Log activity"
        )}
      </button>
      <p className="sr-only" aria-live="polite">
        {saved ? "Activity logged" : ""}
      </p>
    </form>
  )
}
