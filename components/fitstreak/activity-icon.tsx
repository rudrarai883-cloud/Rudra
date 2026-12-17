import { Bike, Dumbbell, Footprints, Flower2, Sparkles, Timer, Waves, Zap } from "lucide-react"
import type { ActivityType } from "@/lib/types"

const ICONS: Record<ActivityType, typeof Bike> = {
  Run: Timer,
  Walk: Footprints,
  Cycle: Bike,
  Strength: Dumbbell,
  Yoga: Flower2,
  Swim: Waves,
  HIIT: Zap,
  Other: Sparkles,
}

export function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
  const Icon = ICONS[type]
  return <Icon className={className} aria-hidden="true" />
}
