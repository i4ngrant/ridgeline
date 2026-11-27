import { useCallback, useEffect, useMemo, useState } from 'react'
import { useStore } from '../data/StoreContext'
import type { Settings, Workout } from '../data/types'
import { bestSet, progressFor, recordsIn, weekLabel } from '../workout/history'

type Loaded = { workouts: Workout[]; names: Map<string, string>; settings: Settings }
const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

export function History({ onStart }: { onStart: () => void }) {
  const store = useStore()
  const [data, setData] = useState<Loaded | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [exercise, setExercise] = useState<string | null>(null)
  const [now] = useState(() => new Date())

  const load = useCallback(async () => {
    const [workouts, exercises, settings] = await Promise.all([store.listWorkouts(), store.listExercises(), store.getSettings()])
    setData({ workouts, names: new Map(exercises.map((e) => [e.id, e.name])), settings })
  }, [store])

  useEffect(() => {
    void load()
  }, [load])

  const records = useMemo(() => (data ? recordsIn(data.workouts) : new Set<string>()), [data])

  // Exercises logged at least once, most often first; the chart defaults to the most frequent.
  const logged = useMemo(() => {
    const count = new Map<string, number>()
    data?.workouts.forEach((w) => w.entries.forEach((e) => count.set(e.exerciseId, (count.get(e.exerciseId) ?? 0) + 1)))
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
  }, [data])

  if (!data) return <p className="p-6 text-mist-dim">Loading history…</p>

  if (data.workouts.length === 0) {
    return (
      <div className="mx-auto max-w-[560px] px-5 pt-14 lg:pt-10">
        <h1 className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">History</h1>
        <p className="mt-6 text-base text-mist">No workouts yet. Each one you finish shows up here, with your best set for every exercise.</p>
        <button type="button" onClick={onStart} className="mt-6 h-12 rounded-xl bg-amber px-5 font-semibold text-amber-ink active:scale-[0.97]">
          Start today's workout
        </button>
      </div>
    )
  }

  const groups: { label: string; workouts: Workout[] }[] = []
  for (const w of data.workouts) {
    const label = weekLabel(new Date(w.date), now)
    const last = groups[groups.length - 1]
    if (last?.label === label) last.workouts.push(w)
    else groups.push({ label, workouts: [w] })
  }

  const chosen = exercise ?? logged[0]
  const unit = data.settings.weightUnit

  return (
    <div className="mx-auto grid max-w-[1120px] gap-8 px-5 pt-14 pb-28 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pt-10">
      <section aria-labelledby="history-heading">
        <h1 id="history-heading" className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">
          History
        </h1>
        {groups.map((g) => (
          <section key={g.label} aria-label={g.label} className="mt-6">
            <h2 className="text-sm font-medium text-mist-dim">
              {g.label} · {g.workouts.length} {g.workouts.length === 1 ? 'workout' : 'workouts'}
            </h2>
            <ul className="mt-2 flex flex-col gap-2">
              {g.workouts.map((w) => {
                const expanded = open === w.id
                const prs = w.entries.filter((e) => records.has(`${w.id}:${e.exerciseId}`)).length
                return (
                  <li key={w.id} className="rounded-2xl border border-moss-line bg-moss">
                    <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : w.id)} className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left">
                      <span>
                        <span className="block text-base font-semibold text-mist-bright">{w.splitDayName}</span>
                        <span className="text-sm text-mist-dim">
                          {day(w.date)} · {w.entries.reduce((n, e) => n + e.sets.length, 0)} sets
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        {prs > 0 && <span className="rounded-md bg-[#2a2416] px-2 py-1 text-xs font-semibold text-amber">{prs === 1 ? '1 record' : `${prs} records`}</span>}
                        <svg viewBox="0 0 20 20" className={`size-5 text-mist-dim transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true">
                          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </button>
                    {expanded && (
                      <ul className="border-t border-moss-line px-4 pb-3">
                        {w.entries.map((e) => {
                          const best = bestSet(e.sets)
                          return (
                            <li key={e.exerciseId} className="border-b border-moss-line py-3 last:border-0">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-medium text-mist">{data.names.get(e.exerciseId) ?? e.exerciseId}</span>
                                {records.has(`${w.id}:${e.exerciseId}`) && <span className="text-xs font-semibold text-amber">Record</span>}
                              </div>
                              <p className="mt-1 text-sm text-mist-dim">
                                {e.sets.map((s) => `${s.weight} × ${s.reps}`).join(', ')} {unit} · best {best.weight} × {best.reps}
                              </p>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="progress-heading" className="lg:sticky lg:top-10 lg:self-start">
        <h2 id="progress-heading" className="text-2xl font-bold tracking-[-0.02em] text-mist-bright lg:mt-1">
          Progress
        </h2>
        <label className="mt-4 block text-sm font-medium text-mist">
          Exercise
          <select value={chosen} onChange={(e) => setExercise(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-moss-line bg-moss px-3 text-base text-mist-bright">
            {logged.map((id) => (
              <option key={id} value={id}>
                {data.names.get(id) ?? id}
              </option>
            ))}
          </select>
        </label>
        <ProgressChart points={progressFor(data.workouts, chosen)} unit={unit} title={`Best set per workout, ${data.names.get(chosen) ?? chosen}`} />
      </section>
    </div>
  )
}

type Point = { date: string; weight: number; reps: number }

/** Best set per workout over time. One series, so no legend; the hover tooltip and a hidden table carry exact values. */
function ProgressChart({ points, unit, title }: { points: Point[]; unit: string; title: string }) {
  const [hover, setHover] = useState<number | null>(null)
  // Bodyweight exercises have no load to plot, so they chart reps instead.
  const byReps = points.every((p) => p.weight === 0)
  const value = (p: Point) => (byReps ? p.reps : p.weight)

  const W = 600
  const H = 240
  const pad = { l: 44, r: 16, t: 16, b: 28 }
  const values = points.map(value)
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const span = hi - lo || Math.max(hi * 0.1, 1)
  const yMin = Math.max(0, lo - span * 0.25)
  const yMax = hi + span * 0.25
  const t0 = new Date(points[0].date).getTime()
  const t1 = new Date(points[points.length - 1].date).getTime()
  const x = (p: Point) => (t1 === t0 ? (pad.l + W - pad.r) / 2 : pad.l + ((new Date(p.date).getTime() - t0) / (t1 - t0)) * (W - pad.l - pad.r))
  const y = (v: number) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b)
  const ticks = [yMin, (yMin + yMax) / 2, yMax].map((v) => Math.round(v))

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    let nearest = 0
    points.forEach((p, i) => {
      if (Math.abs(x(p) - px) < Math.abs(x(points[nearest]) - px)) nearest = i
    })
    setHover(nearest)
  }

  const h = hover === null ? null : points[hover]
  return (
    <figure className="relative mt-4 rounded-2xl border border-moss-line bg-moss p-3">
      <figcaption className="mb-1 px-1 text-sm text-mist-dim">{byReps ? 'Best reps per workout' : `Best set per workout, ${unit}`}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none" role="img" aria-label={title} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#263022" strokeWidth="1" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-[#8e9a86] text-[12px]">
              {t}
            </text>
          </g>
        ))}
        <text x={pad.l} y={H - 6} className="fill-[#8e9a86] text-[12px]">{day(points[0].date)}</text>
        {points.length > 1 && (
          <text x={W - pad.r} y={H - 6} textAnchor="end" className="fill-[#8e9a86] text-[12px]">
            {day(points[points.length - 1].date)}
          </text>
        )}
        {h && <line x1={x(h)} x2={x(h)} y1={pad.t} y2={H - pad.b} stroke="#8e9a86" strokeWidth="1" strokeDasharray="3 3" />}
        <polyline points={points.map((p) => `${x(p)},${y(value(p))}`).join(' ')} fill="none" stroke="#9fb58a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle key={p.date} cx={x(p)} cy={y(value(p))} r={hover === i ? 6 : 4.5} fill="#9fb58a" stroke="#1a2019" strokeWidth="2" />
        ))}
      </svg>
      {h && (
        <div className="pointer-events-none absolute top-3 right-4 rounded-lg border border-moss-line bg-basalt px-3 py-2 text-sm" aria-hidden="true">
          <span className="font-semibold text-mist-bright">
            {h.weight} × {h.reps}
          </span>
          <span className="ml-2 text-mist-dim">{day(h.date)}</span>
        </div>
      )}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Weight ({unit})</th>
            <th>Reps</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.date}>
              <td>{day(p.date)}</td>
              <td>{p.weight}</td>
              <td>{p.reps}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
