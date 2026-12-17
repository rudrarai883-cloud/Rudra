export const ACTIVITY_TYPES = [
  "Run",
  "Walk",
  "Cycle",
  "Strength",
  "Yoga",
  "Swim",
  "HIIT",
  "Other",
] as const

export type ActivityType = (typeof ACTIVITY_TYPES)[number]

export type Activity = {
  id: string
  /** Local calendar day, YYYY-MM-DD */
  date: string
  type: ActivityType
  minutes: number
  note: string
  createdAt: number
}

export type Settings = {
  name: string
  /** Active days per week to hit the weekly goal (1-7) */
  weeklyGoalDays: number
  /** Minimum minutes in a day for it to count toward the streak */
  minDailyMinutes: number
}

export type AppData = {
  version: 1
  activities: Activity[]
  settings: Settings
}

export const DEFAULT_SETTINGS: Settings = {
  name: "",
  weeklyGoalDays: 4,
  minDailyMinutes: 10,
}

export const EMPTY_DATA: AppData = {
  version: 1,
  activities: [],
  settings: DEFAULT_SETTINGS,
}
