import type { Workout, WorkoutSet } from '../data/types'
import { startOfWeek } from '../gorilla/rules'

/** Epley estimated one-rep max. Used only to rank sets against each other, never shown as a claim. */
export const e1rm = (s: WorkoutSet) => (s.reps === 1 ? s.weight : s.weight * (1 + s.reps / 30))

// Bodyweight sets (weight 0) have no load to estimate from, so reps decide between them.
const score = (s: WorkoutSet) => (s.weight === 0 ? s.reps : e1rm(s))

export const bestSet = (sets: WorkoutSet[]): WorkoutSet => sets.reduce((best, s) => (score(s) > score(best) ? s : best))

/** Best set per workout for one exercise, oldest first. `history` is newest first. */
export const progressFor = (history: Workout[], exerciseId: string) =>
  history
    .flatMap((w) => w.entries.filter((e) => e.exerciseId === exerciseId).map((e) => ({ date: w.date, ...bestSet(e.sets) })))
    .reverse()

/** `${workoutId}:${exerciseId}` for each workout whose best set beat every earlier one. A first attempt is not a record. */
export function recordsIn(history: Workout[]): Set<string> {
  const best = new Map<string, number>()
  const records = new Set<string>()
  for (const w of [...history].reverse()) {
    for (const e of w.entries) {
      const s = score(bestSet(e.sets))
      const prev = best.get(e.exerciseId)
      if (prev !== undefined && s > prev) records.add(`${w.id}:${e.exerciseId}`)
      if (prev === undefined || s > prev) best.set(e.exerciseId, s)
    }
  }
  return records
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** `locale` defaults to the user's; tests pin one so the label is deterministic. */
export function weekLabel(date: Date, now: Date, locale?: string): string {
  const week = startOfWeek(date)
  const thisWeek = startOfWeek(now)
  // Round rather than divide exactly: a daylight-saving change makes some weeks an hour short.
  const weeksAgo = Math.round((thisWeek.getTime() - week.getTime()) / WEEK_MS)
  if (weeksAgo === 0) return 'This week'
  if (weeksAgo === 1) return 'Last week'
  return `Week of ${week.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`
}
