"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { typeBreakdown, weeklyMinutes, type StreakInfo } from "@/lib/stats"
import type { Activity } from "@/lib/types"
import { ActivityIcon } from "./activity-icon"

type Props = {
  activities: Activity[]
  byDay: Map<string, number>
  streak: StreakInfo
  goalWeeks: number
  today: Date
}

export function StatsPanel({ activities, byDay, streak, goalWeeks, today }: Props) {
  const weeks = weeklyMinutes(byDay, today, 8)
  const breakdown = typeBreakdown(activities)
  const totalMinutes = activities.reduce((s, a) => s + a.minutes, 0)
  const maxType = breakdown[0]?.minutes ?? 1

  const tiles = [
    { label: "Total time", value: totalMinutes >= 60 ? `${(totalMinutes / 60).toFixed(1)}h` : `${totalMinutes}m` },
    { label: "Sessions", value: activities.length },
    { label: "Active days", value: byDay.size },
    { label: "Goal weeks", value: goalWeeks },
  ]

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">{t.label}</dt>
            <dd className="font-display text-3xl font-extrabold">{t.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <h2 className="font-display text-lg font-bold">Minutes per week</h2>
        <div className="h-56 w-full" role="img" aria-label={`Weekly minutes: ${weeks.map((w) => `${w.label} ${w.minutes}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeks} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip
                cursor={{ fill: "var(--muted)" }}
                formatter={(v) => [`${v} min`, "Minutes"]}
                contentStyle={{ borderRadius: 10, border: "1px solid var(--border)", fontSize: 12 }}
              />
              <Bar dataKey="minutes" fill="var(--primary)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-bold">By activity type</h2>
          <p className="text-xs text-muted-foreground">{`Best streak: ${streak.longest} ${streak.longest === 1 ? "day" : "days"}`}</p>
        </div>
        {breakdown.length === 0 ? (
          <p className="text-sm text-muted-foreground">Log a few activities to see your mix.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {breakdown.map((b) => (
              <li key={b.type} className="flex items-center gap-3">
                <ActivityIcon type={b.type} className="size-4 shrink-0 text-muted-foreground" />
                <span className="w-16 shrink-0 text-sm font-medium">{b.type}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-foreground" style={{ width: `${(b.minutes / maxType) * 100}%` }} />
                </span>
                <span className="w-16 shrink-0 text-right text-sm tabular-nums text-muted-foreground">{`${b.minutes} min`}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
