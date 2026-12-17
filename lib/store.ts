"use client"

import { useSyncExternalStore } from "react"
import { isValidKey } from "./dates"
import {
  ACTIVITY_TYPES,
  DEFAULT_SETTINGS,
  EMPTY_DATA,
  type Activity,
  type AppData,
  type Settings,
} from "./types"

const STORAGE_KEY = "fitstreak:v1"
const listeners = new Set<() => void>()

let cachedRaw: string | null | undefined
let cachedData: AppData = EMPTY_DATA

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function sanitizeActivity(input: unknown): Activity | null {
  if (!input || typeof input !== "object") return null
  const a = input as Record<string, unknown>
  if (!isValidKey(a.date)) return null
  const type = ACTIVITY_TYPES.includes(a.type as Activity["type"])
    ? (a.type as Activity["type"])
    : "Other"
  const minutes = clampInt(a.minutes, 1, 1440, 0)
  if (!minutes) return null
  return {
    id: typeof a.id === "string" && a.id ? a.id.slice(0, 64) : crypto.randomUUID(),
    date: a.date,
    type,
    minutes,
    note: typeof a.note === "string" ? a.note.slice(0, 280) : "",
    createdAt: Number.isFinite(Number(a.createdAt)) ? Number(a.createdAt) : Date.now(),
  }
}

function sanitizeSettings(input: unknown): Settings {
  const s = (input && typeof input === "object" ? input : {}) as Record<string, unknown>
  return {
    name: typeof s.name === "string" ? s.name.slice(0, 40) : DEFAULT_SETTINGS.name,
    weeklyGoalDays: clampInt(s.weeklyGoalDays, 1, 7, DEFAULT_SETTINGS.weeklyGoalDays),
    minDailyMinutes: clampInt(s.minDailyMinutes, 1, 240, DEFAULT_SETTINGS.minDailyMinutes),
  }
}

export function parseData(raw: unknown): AppData {
  if (!raw || typeof raw !== "object") return EMPTY_DATA
  const obj = raw as Record<string, unknown>
  const list = Array.isArray(obj.activities) ? obj.activities : []
  return {
    version: 1,
    activities: list
      .map(sanitizeActivity)
      .filter((a): a is Activity => a !== null)
      .slice(0, 20000),
    settings: sanitizeSettings(obj.settings),
  }
}

function read(): AppData {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return cachedData
  }
  if (raw === cachedRaw) return cachedData
  cachedRaw = raw
  try {
    cachedData = raw ? parseData(JSON.parse(raw)) : EMPTY_DATA
  } catch {
    cachedData = EMPTY_DATA
  }
  return cachedData
}

function write(next: AppData) {
  const raw = JSON.stringify(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Storage full or blocked (private mode); keep the in-memory copy so the session still works.
  }
  cachedRaw = raw
  cachedData = next
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function useAppData(): AppData {
  return useSyncExternalStore(subscribe, read, () => EMPTY_DATA)
}

const noopSubscribe = () => () => {}
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

export const actions = {
  addActivity(input: Omit<Activity, "id" | "createdAt">) {
    const activity = sanitizeActivity({ ...input, id: crypto.randomUUID(), createdAt: Date.now() })
    if (!activity) return
    const data = read()
    write({ ...data, activities: [activity, ...data.activities] })
  },
  updateActivity(id: string, patch: Partial<Omit<Activity, "id" | "createdAt">>) {
    const data = read()
    write({
      ...data,
      activities: data.activities.map((a) =>
        a.id === id ? (sanitizeActivity({ ...a, ...patch }) ?? a) : a,
      ),
    })
  },
  deleteActivity(id: string) {
    const data = read()
    write({ ...data, activities: data.activities.filter((a) => a.id !== id) })
  },
  updateSettings(patch: Partial<Settings>) {
    const data = read()
    write({ ...data, settings: sanitizeSettings({ ...data.settings, ...patch }) })
  },
  replaceAll(next: AppData) {
    write(parseData(next))
  },
  reset() {
    write(EMPTY_DATA)
  },
}
