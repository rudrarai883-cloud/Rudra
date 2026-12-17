import { Lock, Medal } from "lucide-react"
import type { Badge } from "@/lib/stats"

export function BadgesPanel({ badges }: { badges: Badge[] }) {
  const earned = badges.filter((b) => b.earned).length
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold">Achievements</h2>
        <p className="text-sm text-muted-foreground">{`${earned} of ${badges.length} earned`}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {badges.map((b) => (
          <li
            key={b.id}
            className={`flex flex-col gap-3 rounded-2xl border p-4 ${b.earned ? "border-primary bg-card" : "border-border bg-card/60"}`}
          >
            <span
              className={`flex size-10 items-center justify-center rounded-full ${b.earned ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {b.earned ? <Medal className="size-5" aria-hidden="true" /> : <Lock className="size-4" aria-hidden="true" />}
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-bold">
                {b.title}
                <span className="sr-only">{b.earned ? " (earned)" : " (locked)"}</span>
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{b.description}</p>
            </div>
            {!b.earned && (
              <div className="mt-auto flex flex-col gap-1">
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-foreground" style={{ width: `${(b.progress / b.target) * 100}%` }} />
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground">{`${b.progress} / ${b.target}`}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
