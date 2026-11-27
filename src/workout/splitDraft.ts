import type { Exercise, Split, SplitDay } from '../data/types'

// Pure edits for the split builder. Day ids are random because workouts point at days by id
// alone, so they must stay unique across every split, including copies of presets.
const dayId = () => crypto.randomUUID()

export const isPreset = (s: Split) => s.id.startsWith('preset-')

export const newSplit = (): Split => ({ id: crypto.randomUUID(), name: '', days: [{ id: dayId(), name: 'Day 1', exerciseIds: [] }] })

export const copySplit = (s: Split, name: string): Split => ({
  id: crypto.randomUUID(),
  name,
  days: s.days.map((d) => ({ ...d, id: dayId(), exerciseIds: [...d.exerciseIds] })),
})

const mapDay = (s: Split, i: number, f: (d: SplitDay) => SplitDay): Split => ({ ...s, days: s.days.map((d, di) => (di === i ? f(d) : d)) })

export const addDay = (s: Split): Split => ({ ...s, days: [...s.days, { id: dayId(), name: `Day ${s.days.length + 1}`, exerciseIds: [] }] })

/** A split always keeps at least one day; the store rejects an empty one anyway. */
export const removeDay = (s: Split, i: number): Split => (s.days.length <= 1 ? s : { ...s, days: s.days.filter((_, di) => di !== i) })

export const renameDay = (s: Split, i: number, name: string): Split => mapDay(s, i, (d) => ({ ...d, name }))

export const toggleExercise = (s: Split, day: number, id: string): Split =>
  mapDay(s, day, (d) => ({ ...d, exerciseIds: d.exerciseIds.includes(id) ? d.exerciseIds.filter((x) => x !== id) : [...d.exerciseIds, id] }))

export const moveExercise = (s: Split, day: number, from: number, by: -1 | 1): Split =>
  mapDay(s, day, (d) => {
    const to = from + by
    if (to < 0 || to >= d.exerciseIds.length) return d
    const ids = [...d.exerciseIds]
    ;[ids[from], ids[to]] = [ids[to], ids[from]]
    return { ...d, exerciseIds: ids }
  })

/** The exercise with exactly this name, ignoring case and spacing: the only clash that blocks creating one. */
export const findByName = (exercises: Exercise[], name: string): Exercise | undefined => {
  const n = name.trim().toLowerCase()
  return n ? exercises.find((e) => e.name.toLowerCase() === n) : undefined
}
