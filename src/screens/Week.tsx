import { useCallback, useEffect, useMemo, useState } from 'react'
import { SCENES } from '../data/seed'
import { useStore } from '../data/StoreContext'
import type { SceneId, Settings, Split, Workout } from '../data/types'
import { Landscape } from '../scene/Landscape'
import { skyLight, weekReveal } from '../scene/reveal'
import { SCENE_DEFS } from '../scene/scenes'
import { summarize } from '../workout/summary'
import { startOfWeek } from '../workout/week'

type Loaded = { split: Split; history: Workout[]; settings: Settings }
const weekday = (iso: string) => new Date(iso).toLocaleDateString(undefined, { weekday: 'short' })

export function Week({ onStart }: { onStart: () => void }) {
  const store = useStore()
  const [data, setData] = useState<Loaded | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [now] = useState(() => new Date())

  const load = useCallback(async () => {
    const [split, history, settings] = await Promise.all([store.getActiveSplit(), store.listWorkouts(), store.getSettings()])
    setData({ split, history, settings })
  }, [store])

  useEffect(() => {
    void load()
  }, [load])

  const week = useMemo(() => {
    if (!data) return null
    const start = startOfWeek(now)
    const since = start.toISOString()
    const workouts = data.history.filter((w) => w.date >= since)
    const totals = workouts
      .map((w) => summarize(w, data.history))
      .reduce((a, b) => ({ sets: a.sets + b.sets, volume: a.volume + b.volume, records: a.records + b.records }), { sets: 0, volume: 0, records: 0 })
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
    return { start, end, workouts, totals }
  }, [data, now])

  if (!data || !week) return <p className="p-6 text-mist-dim">Loading this week…</p>

  async function choose(scene: SceneId) {
    if (!data) return
    try {
      const settings = await store.updateSettings({ scene })
      setData({ ...data, settings })
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Couldn’t change the scene')
    }
  }

  const planned = data.split.days.length
  const count = week.workouts.length
  const reveal = weekReveal(count, planned)
  const range = `${week.start.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} – ${week.end.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`
  const unit = data.settings.weightUnit
  // Oldest first reads as the week unfolding; each split day is matched to its latest session this week.
  const doneByDay = new Map([...week.workouts].reverse().map((w) => [w.splitDayId, w]))
  const offPlan = week.workouts.filter((w) => !data.split.days.some((d) => d.id === w.splitDayId))

  return (
    <div className="mx-auto grid max-w-[1120px] gap-8 px-5 pt-14 pb-28 lg:grid-cols-[1.25fr_1fr] lg:gap-10 lg:pt-10">
      <section aria-labelledby="week-heading">
        <h1 id="week-heading" className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">
          This week
        </h1>
        <p className="mt-2 text-sm text-mist-dim">
          {range} · {Math.min(count, planned)} of {planned} sessions
        </p>

        <Landscape
          scene={data.settings.scene}
          light={skyLight(reveal)}
          reveal={reveal}
          className="mt-4 h-[210px] lg:h-[340px]"
          label={`${SCENE_DEFS[data.settings.scene].name} landscape, ${Math.round(reveal * 100)}% drawn in`}
        />
        <p className="mt-3 text-sm text-mist-dim">
          {count === 0
            ? 'Each session this week draws in another layer of the landscape.'
            : count >= planned
              ? 'Every session in. The whole range is drawn.'
              : `${planned - count} more ${planned - count === 1 ? 'session' : 'sessions'} to draw in the rest.`}
        </p>

        <h2 className="mt-8 text-lg font-semibold text-mist-bright">Scene</h2>
        <div role="radiogroup" aria-label="Scene" className="mt-3 grid grid-cols-3 gap-3">
          {SCENES.map((id) => {
            const selected = id === data.settings.scene
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => void choose(id)}
                className={`rounded-2xl border-[1.5px] p-1.5 text-left transition-colors ${selected ? 'border-amber' : 'border-moss-line hover:border-[#3a4636]'}`}
              >
                <Landscape scene={id} light={1} className="h-16 rounded-xl lg:h-20" />
                <span className={`mt-1.5 block px-1 text-sm font-medium ${selected ? 'text-mist-bright' : 'text-mist-dim'}`}>{SCENE_DEFS[id].name}</span>
              </button>
            )
          })}
        </div>
        <p role="alert" className="mt-2 min-h-5 text-sm text-[#e8907a]">{error}</p>
      </section>

      <section aria-labelledby="sessions-heading" className="lg:pt-[72px]">
        <h2 id="sessions-heading" className="text-lg font-semibold text-mist-bright">Sessions</h2>
        <ol className="mt-3 divide-y divide-moss-line rounded-2xl border border-moss-line bg-moss">
          {data.split.days.map((d) => {
            const w = doneByDay.get(d.id)
            return (
              <li key={d.id} className="flex h-14 items-center gap-3 px-4">
                <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${w ? 'bg-lichen' : 'border border-[#4a5644]'}`} />
                <span className={`text-base ${w ? 'text-mist-bright' : 'text-mist-dim'}`}>{d.name}</span>
                <span className="ml-auto text-sm text-mist-dim">{w ? weekday(w.date) : <span className="sr-only">Not done yet</span>}</span>
              </li>
            )
          })}
          {offPlan.map((w) => (
            <li key={w.id} className="flex h-14 items-center gap-3 px-4">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-lichen" />
              <span className="text-base text-mist-bright">{w.splitDayName}</span>
              <span className="ml-auto text-sm text-mist-dim">{weekday(w.date)}</span>
            </li>
          ))}
        </ol>

        {count === 0 ? (
          <button type="button" onClick={onStart} className="mt-6 h-12 rounded-xl bg-amber px-5 font-semibold text-amber-ink active:scale-[0.97]">
            Start today's workout
          </button>
        ) : (
          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              ['Sets', week.totals.sets.toLocaleString()],
              [`Volume (${unit})`, week.totals.volume.toLocaleString()],
              ['Records', week.totals.records.toLocaleString()],
            ].map(([term, value]) => (
              <div key={term} className="rounded-2xl border border-moss-line bg-moss px-3.5 py-3">
                <dt className="text-xs text-mist-dim">{term}</dt>
                <dd className="mt-1 text-xl font-semibold text-mist-bright">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  )
}
