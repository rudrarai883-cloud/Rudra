import { addDays, fromKey, startOfWeek, toKey } from "./dates"
import type { Activity, ActivityType, Settings } from "./types"

export function minutesByDay(activities: Activity[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const a of activities) map.set(a.date, (map.get(a.date) ?? 0) + a.minutes)
  return map
}

export function activeDays(byDay: Map<string, number>, minMinutes: number): Set<string> {
  const set = new Set<string>()
  byDay.forEach((m, k) => {
    if (m >= minMinutes) set.add(k)
  })
  return set
}

export type StreakInfo = {
  current: number
  longest: number
  activeToday: boolean
  /** True when yesterday was active but today isn't yet: the streak is at risk */
  atRisk: boolean
}

export function computeStreak(active: Set<string>, today: Date): StreakInfo {
  const todayK = toKey(today)
  const activeToday = active.has(todayK)
  let cursor = activeToday ? today : addDays(today, -1)
  let current = 0
  while (active.has(toKey(cursor))) {
    current++
    cursor = addDays(cursor, -1)
  }

  const sorted = [...active].sort()
  let longest = 0
  let run = 0
  let prev: Date | null = null
  for (const k of sorted) {
    const d = fromKey(k)
    run = prev && toKey(addDays(prev, 1)) === k ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = d
  }

  return { current, longest: Math.max(longest, current), activeToday, atRisk: !activeToday && current > 0 }
}

export function weekActiveCount(active: Set<string>, weekStart: Date): number {
  let count = 0
  for (let i = 0; i < 7; i++) if (active.has(toKey(addDays(weekStart, i)))) count++
  return count
}

export function weeksGoalHit(active: Set<string>, goal: number): number {
  const weeks = new Map<string, number>()
  active.forEach((k) => {
    const wk = toKey(startOfWeek(fromKey(k)))
    weeks.set(wk, (weeks.get(wk) ?? 0) + 1)
  })
  let hit = 0
  weeks.forEach((n) => {
    if (n >= goal) hit++
  })
  return hit
}

export function weeklyMinutes(byDay: Map<string, number>, today: Date, weeks: number) {
  const thisWeek = startOfWeek(today)
  const rows: { label: string; minutes: number }[] = []
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(thisWeek, -7 * w)
    let total = 0
    for (let i = 0; i < 7; i++) total += byDay.get(toKey(addDays(start, i))) ?? 0
    rows.push({
      label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      minutes: total,
    })
  }
  return rows
}

export function typeBreakdown(activities: Activity[]) {
  const map = new Map<ActivityType, number>()
  for (const a of activities) map.set(a.type, (map.get(a.type) ?? 0) + a.minutes)
  return [...map.entries()]
    .map(([type, minutes]) => ({ type, minutes }))
    .sort((a, b) => b.minutes - a.minutes)
}

export type Badge = {
  id: string
  title: string
  description: string
  earned: boolean
  progress: number
  target: number
}

export function computeBadges(
  activities: Activity[],
  streak: StreakInfo,
  goalWeeks: number,
): Badge[] {
  const totalMinutes = activities.reduce((s, a) => s + a.minutes, 0)
  const types = new Set(activities.map((a) => a.type)).size
  const best = streak.longest
  const defs: Omit<Badge, "earned">[] = [
    { id: "first", title: "First Step", description: "Log your first activity", progress: activities.length, target: 1 },
    { id: "s3", title: "Hat Trick", description: "Reach a 3-day streak", progress: best, target: 3 },
    { id: "s7", title: "Week Warrior", description: "Reach a 7-day streak", progress: best, target: 7 },
    { id: "s30", title: "Iron Habit", description: "Reach a 30-day streak", progress: best, target: 30 },
    { id: "goal", title: "Goal Getter", description: "Hit your weekly goal", progress: goalWeeks, target: 1 },
    { id: "goal4", title: "Consistent", description: "Hit your weekly goal 4 times", progress: goalWeeks, target: 4 },
    { id: "hours", title: "Ten Hours", description: "Train for 600 minutes total", progress: totalMinutes, target: 600 },
    { id: "variety", title: "All-Rounder", description: "Try 4 different activity types", progress: types, target: 4 },
  ]
  return defs.map((d) => ({ ...d, progress: Math.min(d.progress, d.target), earned: d.progress >= d.target }))
}

export function summarize(activities: Activity[], settings: Settings, today: Date) {
  const byDay = minutesByDay(activities)
  const active = activeDays(byDay, settings.minDailyMinutes)
  const streak = computeStreak(active, today)
  const weekCount = weekActiveCount(active, startOfWeek(today))
  const goalWeeks = weeksGoalHit(active, settings.weeklyGoalDays)
  return {
    byDay,
    active,
    streak,
    weekCount,
    goalWeeks,
    badges: computeBadges(activities, streak, goalWeeks),
  }
}
