"use client"

import { useMemo, useState } from "react"
import { CalendarDays, ChartColumn, Medal, Plus, Settings2 } from "lucide-react"
import { useAppData, useHydrated } from "@/lib/store"
import { summarize } from "@/lib/stats"
import { StreakHero } from "./streak-hero"
import { LogActivityForm } from "./log-activity-form"
import { ActivityList } from "./activity-list"
import { HistoryPanel } from "./history-panel"
import { StatsPanel } from "./stats-panel"
import { BadgesPanel } from "./badges-panel"
import { SettingsPanel } from "./settings-panel"
import { todayKey } from "@/lib/dates"

const TABS = [
  { id: "log", label: "Log", icon: Plus },
  { id: "history", label: "History", icon: CalendarDays },
  { id: "stats", label: "Stats", icon: ChartColumn },
  { id: "badges", label: "Badges", icon: Medal },
  { id: "settings", label: "Settings", icon: Settings2 },
] as const

type TabId = (typeof TABS)[number]["id"]

export function FitStreakApp() {
  const hydrated = useHydrated()
  const data = useAppData()
  const [tab, setTab] = useState<TabId>("log")
  const today = useMemo(() => new Date(), [])
  const summary = useMemo(
    () => summarize(data.activities, data.settings, today),
    [data.activities, data.settings, today],
  )

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center p-6">
        <p className="text-sm text-muted-foreground">Loading your streak…</p>
      </div>
    )
  }

  const tKey = todayKey()
  const todays = data.activities.filter((a) => a.date === tKey)
  const earnedCount = summary.badges.filter((b) => b.earned).length

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-6 px-4 pb-16 pt-6 md:px-6 md:pt-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-lg bg-primary font-display text-sm font-extrabold text-primary-foreground"
          >
            FS
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">FitStreak</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {data.settings.name ? `Hi, ${data.settings.name}` : "No login needed"}
        </p>
      </header>

      <main className="flex flex-col gap-6">
        <StreakHero
          streak={summary.streak}
          byDay={summary.byDay}
          minMinutes={data.settings.minDailyMinutes}
          weekCount={summary.weekCount}
          weeklyGoal={data.settings.weeklyGoalDays}
          today={today}
        />

        <nav aria-label="Sections" className="sticky top-2 z-10">
          <div role="tablist" className="flex gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
            {TABS.map((t) => {
              const selected = tab === t.id
              return (
                <button
                  key={t.id}
                  role="tab"
                  id={`tab-${t.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${t.id}`}
                  onClick={() => setTab(t.id)}
                  className={`flex flex-1 flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary sm:flex-row sm:justify-center sm:text-sm ${
                    selected ? "bg-foreground text-card" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <t.icon className="size-4" aria-hidden="true" />
                  {t.label}
                  {t.id === "badges" && (
                    <span className="sr-only">{`(${earnedCount} earned)`}</span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        <section role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="animate-rise" key={tab}>
          {tab === "log" && (
            <div className="flex flex-col gap-6">
              <LogActivityForm />
              <div className="flex flex-col gap-3">
                <h2 className="font-display text-lg font-bold">{"Today's activity"}</h2>
                <ActivityList activities={todays} emptyText="Nothing logged today yet. One session keeps the streak alive." />
              </div>
            </div>
          )}
          {tab === "history" && <HistoryPanel activities={data.activities} byDay={summary.byDay} minMinutes={data.settings.minDailyMinutes} today={today} />}
          {tab === "stats" && <StatsPanel activities={data.activities} byDay={summary.byDay} streak={summary.streak} goalWeeks={summary.goalWeeks} today={today} />}
          {tab === "badges" && <BadgesPanel badges={summary.badges} />}
          {tab === "settings" && <SettingsPanel data={data} />}
        </section>
      </main>

      <footer className="text-center text-xs leading-relaxed text-muted-foreground">
        Free and open. Your data is stored only in this browser.
      </footer>
    </div>
  )
}
