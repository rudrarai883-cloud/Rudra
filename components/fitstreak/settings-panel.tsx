"use client"

import { useRef, useState, type ChangeEvent } from "react"
import { Download, RotateCcw, Upload } from "lucide-react"
import { actions, parseData } from "@/lib/store"
import { todayKey } from "@/lib/dates"
import type { AppData } from "@/lib/types"

const inputCls =
  "h-11 rounded-lg border border-border bg-card px-3 text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"

export function SettingsPanel({ data }: { data: AppData }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState("")
  const { settings } = data

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `fitstreak-backup-${todayKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMessage("Backup downloaded.")
  }

  async function importData(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (file.size > 5_000_000) {
      setMessage("That file is too large to be a FitStreak backup.")
      return
    }
    try {
      const parsed = parseData(JSON.parse(await file.text()))
      if (!window.confirm(`Replace current data with ${parsed.activities.length} activities from this backup?`)) return
      actions.replaceAll(parsed)
      setMessage(`Imported ${parsed.activities.length} activities.`)
    } catch {
      setMessage("Could not read that file. Make sure it is a FitStreak JSON backup.")
    }
  }

  function reset() {
    if (window.confirm("Delete all activities and settings from this browser? This cannot be undone.")) {
      actions.reset()
      setMessage("All data cleared.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <h2 className="font-display text-lg font-bold">Preferences</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="text-sm font-medium">
            Your name <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="name"
            type="text"
            maxLength={40}
            value={settings.name}
            onChange={(e) => actions.updateSettings({ name: e.target.value })}
            placeholder="Alex"
            className={inputCls}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="goal" className="flex justify-between text-sm font-medium">
            Weekly goal
            <span className="text-muted-foreground">{`${settings.weeklyGoalDays} active ${settings.weeklyGoalDays === 1 ? "day" : "days"}`}</span>
          </label>
          <input
            id="goal"
            type="range"
            min={1}
            max={7}
            value={settings.weeklyGoalDays}
            onChange={(e) => actions.updateSettings({ weeklyGoalDays: Number(e.target.value) })}
            className="accent-primary"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="min" className="text-sm font-medium">
            Minimum minutes for a streak day
          </label>
          <input
            id="min"
            type="number"
            min={1}
            max={240}
            value={settings.minDailyMinutes}
            onChange={(e) => actions.updateSettings({ minDailyMinutes: Number(e.target.value) || 1 })}
            className={inputCls}
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            A day counts toward your streak once its total logged time reaches this amount.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-lg font-bold">Your data</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {`Everything is saved in this browser's local storage. Export a backup to move it to another device.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportData} className="flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-card">
            <Download className="size-4" aria-hidden="true" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            <Upload className="size-4" aria-hidden="true" /> Import JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={importData} className="sr-only" tabIndex={-1} aria-hidden="true" />
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Reset all data
          </button>
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {message}
        </p>
      </div>
    </div>
  )
}
