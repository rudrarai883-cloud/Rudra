import { Flame } from "lucide-react"
import { addDays, toKey } from "@/lib/dates"
import type { StreakInfo } from "@/lib/stats"

type Props = {
  streak: StreakInfo
  byDay: Map<string, number>
  minMinutes: number
  weekCount: number
  weeklyGoal: number
  today: Date
}

export function StreakHero({ streak, byDay, minMinutes, weekCount, weeklyGoal, today }: Props) {
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13))
  const status = streak.activeToday
    ? "Today is done. See you tomorrow."
    : streak.atRisk
      ? "Log an activity today to keep your streak."
      : "Log an activity to start a new streak."
  const goalPct = Math.min(100, Math.round((weekCount / weeklyGoal) * 100))

  return (
    <section aria-labelledby="streak-heading" className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-6 p-5 md:flex-row md:items-end md:justify-between md:p-7">
        <div className="flex flex-col gap-1">
          <h1 id="streak-heading" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            <Flame className={`size-4 ${streak.current > 0 ? "text-primary" : ""}`} aria-hidden="true" />
            Current streak
          </h1>
          <p className="flex items-baseline gap-3">
            <span
              className="font-display text-8xl font-black leading-none tracking-tighter text-foreground md:text-9xl"
              style={{ fontStretch: "75%" }}
            >
              {streak.current}
            </span>
            <span className="font-display text-xl font-bold text-muted-foreground">
              {streak.current === 1 ? "day" : "days"}
            </span>
          </p>
          <p className={`text-sm leading-relaxed ${streak.atRisk ? "font-medium text-primary" : "text-muted-foreground"}`}>
            {status}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-4 md:min-w-64">
          <div className="flex flex-col gap-1">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">Best streak</dt>
            <dd className="font-display text-2xl font-extrabold">{streak.longest}</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs uppercase tracking-wider text-muted-foreground">This week</dt>
            <dd className="font-display text-2xl font-extrabold">
              {weekCount}
              <span className="text-base font-bold text-muted-foreground">{`/${weeklyGoal}`}</span>
            </dd>
          </div>
          <div className="col-span-2 flex flex-col gap-1">
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Weekly goal progress"
              aria-valuenow={goalPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${goalPct}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">
              {weekCount >= weeklyGoal
                ? "Weekly goal reached!"
                : `${weeklyGoal - weekCount} more active ${weeklyGoal - weekCount === 1 ? "day" : "days"} to hit your weekly goal`}
            </p>
          </div>
        </dl>
      </div>

      <div className="border-t border-border px-5 py-4 md:px-7">
        <p className="sr-only">Last 14 days</p>
        <ol className="flex gap-1" aria-label="Last 14 days">
          {days.map((d) => {
            const k = toKey(d)
            const mins = byDay.get(k) ?? 0
            const hit = mins >= minMinutes
            const isToday = k === toKey(today)
            return (
              <li key={k} className="flex flex-1 flex-col items-center gap-1">
                <span
                  className={`h-8 w-full rounded-md ${hit ? "bg-primary" : mins > 0 ? "bg-heat-1" : "bg-muted"} ${isToday ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : ""}`}
                  title={`${d.toLocaleDateString()}: ${mins} min`}
                />
                <span className="text-[10px] font-medium text-muted-foreground" aria-hidden="true">
                  {d.toLocaleDateString(undefined, { weekday: "narrow" })}
                </span>
                <span className="sr-only">{`${d.toLocaleDateString()}: ${mins} minutes${hit ? ", streak day" : ""}`}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
