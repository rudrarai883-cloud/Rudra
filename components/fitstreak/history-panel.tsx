"use client"

import { useMemo, useState } from "react"
import { addDays, startOfWeek, toKey } from "@/lib/dates"
import { ACTIVITY_TYPES, type Activity } from "@/lib/types"
import { ActivityList } from "./activity-list"

const WEEKS = 20

function level(mins: number, min: number) {
  if (mins <= 0) return "bg-muted"
  if (mins < min) return "bg-heat-1"
  if (mins < 30) return "bg-heat-2"
  if (mins < 60) return "bg-heat-3"
  return "bg-heat-4"
}

type Props = { activities: Activity[]; byDay: Map<string, number>; minMinutes: number; today: Date }

export function HistoryPanel({ activities, byDay, minMinutes, today }: Props) {
  const [filter, setFilter] = useState<string>("All")
  const start = addDays(startOfWeek(today), -7 * (WEEKS - 1))
  const todayK = toKey(today)

  const sorted = useMemo(
    () =>
      [...activities]
        .filter((a) => filter === "All" || a.type === filter)
        .sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1)),
    [activities, filter],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold">Activity calendar</h2>
          <p className="text-xs text-muted-foreground">{`Last ${WEEKS} weeks`}</p>
        </div>
        <div className="overflow-x-auto">
          <div className="flex gap-1" role="img" aria-label={`Activity heatmap for the last ${WEEKS} weeks`}>
            {Array.from({ length: WEEKS }, (_, w) => (
              <div key={w} className="flex flex-col gap-1">
                {Array.from({ length: 7 }, (_, d) => {
                  const day = addDays(start, w * 7 + d)
                  const k = toKey(day)
                  const future = k > todayK
                  const mins = byDay.get(k) ?? 0
                  return (
                    <span
                      key={d}
                      title={future ? undefined : `${day.toLocaleDateString()}: ${mins} min`}
                      className={`size-4 rounded-sm md:size-5 ${future ? "bg-transparent" : level(mins, minMinutes)} ${k === todayK ? "ring-2 ring-foreground" : ""}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground" aria-hidden="true">
          Less
          {["bg-muted", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"].map((c) => (
            <span key={c} className={`size-3 rounded-sm ${c}`} />
          ))}
          More
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold">{`All activities (${sorted.length})`}</h2>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Filter</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-9 rounded-lg border border-border bg-card px-2 text-sm"
            >
              <option>All</option>
              {ACTIVITY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <ActivityList activities={sorted} emptyText="No activities yet. Head to Log to add your first one." />
      </div>
    </div>
  )
}
