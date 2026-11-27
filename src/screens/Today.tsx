import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { ValidationError } from '../data/store'
import { useStore } from '../data/StoreContext'
import type { SceneId, Settings, Split, Workout } from '../data/types'
import { Landscape } from '../scene/Landscape'
import { skyLight } from '../scene/reveal'
import { clearDraft, loadDraft, saveDraft } from '../workout/draft'
import { addSet, buildSession, currentSet, logSet, nextDayIndex, progress, removeSet, SessionError, toWorkout, unlogSet, type Session } from '../workout/session'
import { summarize } from '../workout/summary'
import { startOfWeek } from '../workout/week'


type Loaded = { split: Split; history: Workout[]; names: Map<string, string>; settings: Settings }
type Finished = { dayName: string; light: number; unit: string } & ReturnType<typeof summarize>

const short = (name: string) => name.replace('Shoulders & Arms', 'S&A')
const fmt = (n: number | null) => (n === null ? '' : String(n))
const parse = (text: string) => (text.trim() === '' ? null : Number(text))

/** The saved draft, if it still belongs to a day of the active split (the split may have changed). */
function readDraft(split: Split): Session | null {
  const draft = loadDraft()
  return draft && split.days.some((d) => d.id === draft.splitDayId) ? draft : null
}

export function Today() {
  const store = useStore()
  const [data, setData] = useState<Loaded | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [busy, setBusy] = useState(false)
  // One timestamp per visit keeps the date line and week maths stable across re-renders.
  const [now] = useState(() => new Date())

  const load = useCallback(async () => {
    const [split, history, exercises, settings] = await Promise.all([
      store.getActiveSplit(),
      store.listWorkouts(),
      store.listExercises(),
      store.getSettings(),
    ])
    setData({ split, history, names: new Map(exercises.map((e) => [e.id, e.name])), settings })
    setSession(readDraft(split) ?? buildSession(split.days[nextDayIndex(split, history)], history))
  }, [store])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (session) saveDraft(session)
  }, [session])

  const weekDone = useMemo(() => {
    if (!data) return new Set<string>()
    const since = startOfWeek(now).toISOString()
    return new Set(data.history.filter((w) => w.date >= since).map((w) => w.splitDayId))
  }, [data, now])

  if (!data || !session) return <p className="p-6 text-mist-dim">Loading today…</p>

  const day = data.split.days.find((d) => d.id === session.splitDayId)!
  const dayIndex = data.split.days.indexOf(day)
  const { done, total } = progress(session)
  const current = currentSet(session)
  const unit = data.settings.weightUnit

  function switchDay(index: number) {
    if (!data || progress(session!).done > 0) return
    setSession(buildSession(data.split.days[index], data.history))
  }

  function edit(entry: number, set: number, field: 'reps' | 'weight', text: string) {
    setSession((s) =>
      s && {
        ...s,
        entries: s.entries.map((e, ei) => (ei !== entry ? e : { ...e, sets: e.sets.map((x, si) => (si !== set ? x : { ...x, [field]: parse(text) })) })),
      },
    )
  }

  function log(entry: number, set: number) {
    const x = session!.entries[entry].sets[set]
    try {
      setSession(logSet(session!, entry, set, { reps: x.reps, weight: x.weight }))
      setError(null)
    } catch (err) {
      if (err instanceof SessionError) setError(err.message)
      else throw err
    }
  }

  async function finish() {
    if (!data) return
    setBusy(true)
    try {
      const workout = await store.logWorkout(toWorkout(session!, new Date().toISOString()))
      const history = [workout, ...data.history]
      clearDraft()
      setData({ ...data, history })
      setFinished({ ...summarize(workout, history), dayName: workout.splitDayName, light: skyLight(done / total), unit })
      setSession(buildSession(data.split.days[nextDayIndex(data.split, history)], history))
      setError(null)
    } catch (err) {
      if (err instanceof SessionError || err instanceof ValidationError) setError(err.message)
      else throw err
    } finally {
      setBusy(false)
    }
  }

  const currentValues = current && session.entries[current.entry].sets[current.set]

  return (
    <div className="mx-auto grid max-w-[1120px] gap-5 px-5 pt-14 pb-44 lg:grid-cols-[420px_1fr] lg:gap-10 lg:pt-10">
      <section aria-labelledby="today-heading" className="lg:sticky lg:top-10 lg:self-start">
        <header className="mb-4 flex items-end justify-between">
          <div>
            <h1 id="today-heading" className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">
              {day.name}
            </h1>
            <p className="mt-2 text-sm text-mist-dim">
              {now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })} · day {dayIndex + 1} of {data.split.days.length}
            </p>
          </div>
        </header>

        <Landscape scene={data.settings.scene} light={skyLight(total ? done / total : 0)} className="h-[170px] lg:h-[300px]">
          <p className="absolute top-3 right-4 text-[13px] font-semibold text-mist-bright [text-shadow:0_1px_6px_rgb(0_0_0/0.5)]">
            {done} of {total} sets
          </p>
        </Landscape>

        <nav aria-label="Split days" className="mt-4">
          <ol className="grid grid-cols-5 gap-1">
            {data.split.days.map((d, i) => {
              const selected = d.id === day.id
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => switchDay(i)}
                    disabled={done > 0 && !selected}
                    aria-current={selected ? 'true' : undefined}
                    className={`flex h-12 w-full flex-col items-center justify-center gap-1 rounded-xl text-[11px] transition-colors disabled:opacity-50 ${selected ? 'bg-moss text-amber' : 'text-mist-dim hover:text-mist'}`}
                  >
                    <span className={`size-2.5 rounded-full ${weekDone.has(d.id) ? 'bg-lichen' : selected ? 'border-2 border-amber' : 'border border-[#4a5644]'}`} />
                    {short(d.name)}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </section>

      <section aria-label="Exercises" className="flex flex-col gap-3">
        {session.entries.map((e, ei) => {
          const doneHere = e.sets.filter((x) => x.done).length
          return (
            <article key={e.exerciseId} className="rounded-2xl border border-moss-line bg-moss p-3.5">
              <header className="mb-2 flex items-baseline justify-between">
                <h2 className="text-lg font-semibold text-mist-bright">{data.names.get(e.exerciseId) ?? e.exerciseId}</h2>
                <span className="text-xs text-mist-dim">
                  {doneHere} of {e.sets.length} sets
                </span>
              </header>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="text-left text-[11px] tracking-[0.06em] text-[#6f7b68] uppercase">
                    <th className="w-7 pb-1.5 font-medium">Set</th>
                    <th className="pb-1.5 font-medium">Last</th>
                    <th className="w-[84px] pb-1.5 font-medium">{unit}</th>
                    <th className="w-16 pb-1.5 font-medium">Reps</th>
                    <th className="w-12 pb-1.5"><span className="sr-only">Logged</span></th>
                  </tr>
                </thead>
                <tbody>
                  {e.sets.map((x, si) => {
                    const isCurrent = current?.entry === ei && current.set === si
                    return (
                      <tr key={si} className={`h-12 border-t border-moss-line text-base ${isCurrent ? 'bg-[#221f15]' : ''}`}>
                        <td className="text-[13px] text-[#6f7b68]">{si + 1}</td>
                        <td className="text-[13px] text-[#6f7b68]">{x.last ? `${x.last.weight} × ${x.last.reps}` : '—'}</td>
                        {x.done ? (
                          <>
                            <td className="pl-2 text-[#b9c4b0]">{x.weight}</td>
                            <td className="pl-2 text-[#b9c4b0]">{x.reps}</td>
                          </>
                        ) : (
                          <>
                            <td className="pr-2">
                              <input
                                inputMode="decimal"
                                aria-label={`Set ${si + 1} weight in ${unit}`}
                                value={fmt(x.weight)}
                                onChange={(ev) => edit(ei, si, 'weight', ev.target.value)}
                                className={`h-10 w-full rounded-[10px] border-[1.5px] bg-basalt text-center font-semibold text-mist-bright ${isCurrent ? 'border-amber' : 'border-moss-line'}`}
                              />
                            </td>
                            <td className="pr-2">
                              <input
                                inputMode="numeric"
                                aria-label={`Set ${si + 1} reps`}
                                value={fmt(x.reps)}
                                onChange={(ev) => edit(ei, si, 'reps', ev.target.value)}
                                className={`h-10 w-full rounded-[10px] border-[1.5px] bg-basalt text-center font-semibold text-mist-bright ${isCurrent ? 'border-amber' : 'border-moss-line'}`}
                              />
                            </td>
                          </>
                        )}
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() => (x.done ? setSession(unlogSet(session, ei, si)) : log(ei, si))}
                            aria-label={x.done ? `Undo set ${si + 1}` : `Log set ${si + 1}`}
                            className={`inline-grid size-11 place-items-center rounded-xl border-[1.5px] transition-transform active:scale-95 ${
                              x.done ? 'border-lichen bg-lichen text-basalt' : isCurrent ? 'border-amber' : 'border-[#3a4636]'
                            }`}
                          >
                            {x.done && (
                              <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                                <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSession(removeSet(session, ei))}
                  // Disabled rather than hidden so the pair keeps its place; removeSet's rules, mirrored.
                  disabled={e.sets.length <= 1 || e.sets[e.sets.length - 1].done}
                  aria-label={`Remove set ${e.sets.length} of ${data.names.get(e.exerciseId) ?? 'this exercise'}`}
                  className="h-11 rounded-xl text-sm font-medium text-mist-dim hover:bg-moss-raised hover:text-mist disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  Remove set
                </button>
                <button
                  type="button"
                  onClick={() => setSession(addSet(session, ei))}
                  aria-label={`Add a set to ${data.names.get(e.exerciseId) ?? 'this exercise'}`}
                  className="h-11 rounded-xl text-sm font-medium text-mist-dim hover:bg-moss-raised hover:text-mist"
                >
                  Add set
                </button>
              </div>
            </article>
          )
        })}
      </section>

      <div className="fixed inset-x-0 bottom-16 z-10 bg-gradient-to-t from-basalt via-basalt/95 to-transparent px-5 pt-6 pb-3">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-2 lg:flex-row lg:justify-end">
          <p role="alert" className="min-h-5 text-sm text-[#e8907a] lg:mr-auto lg:self-center">
            {error}
          </p>
          {current && currentValues && (
            <button
              type="button"
              onClick={() => log(current.entry, current.set)}
              className="h-14 rounded-2xl bg-amber px-6 text-[17px] font-bold text-amber-ink transition-[transform,background-color] hover:bg-[#f5b552] active:scale-[0.98] lg:min-w-[320px]"
            >
              Log set {current.set + 1}
              {currentValues.weight !== null && currentValues.reps !== null ? ` · ${currentValues.weight} × ${currentValues.reps}` : ''}
            </button>
          )}
          {done > 0 && (
            <button
              type="button"
              onClick={finish}
              disabled={busy}
              className={`h-14 rounded-2xl px-6 text-[17px] font-semibold transition-transform active:scale-[0.98] lg:min-w-[220px] ${
                current ? 'border border-moss-line bg-moss text-mist' : 'bg-amber font-bold text-amber-ink'
              }`}
            >
              {busy ? 'Saving…' : 'Finish workout'}
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {finished && <Completion finished={finished} scene={data.settings.scene} onClose={() => setFinished(null)} />}
      </AnimatePresence>
    </div>
  )
}

function Completion({ finished, scene, onClose }: { finished: Finished; scene: SceneId; onClose: () => void }) {
  // Start at the light the session ended on, then let the sun clear the ridge: a slow exhale, not a party.
  const [light, setLight] = useState(finished.light)
  useEffect(() => {
    const id = requestAnimationFrame(() => setLight(1))
    return () => cancelAnimationFrame(id)
  }, [])
  const facts = [
    `${finished.sets} ${finished.sets === 1 ? 'set' : 'sets'}`,
    ...(finished.volume > 0 ? [`${finished.volume.toLocaleString()} ${finished.unit} moved`] : []),
    ...(finished.records > 0 ? [`${finished.records} ${finished.records === 1 ? 'record' : 'records'}`] : []),
  ]
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="finish-heading"
      className="fixed inset-0 z-20 grid place-items-center bg-basalt/92 p-6 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="w-full max-w-[400px]">
        <Landscape scene={scene} light={light} className="h-[200px]" />
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <h2 id="finish-heading" className="mt-6 text-[28px] leading-tight font-bold tracking-[-0.02em] text-mist-bright">
            {finished.dayName} done
          </h2>
          <p className="mt-2 text-base text-mist">{facts.join(' · ')}</p>
          <button type="button" autoFocus onClick={onClose} className="mt-8 h-14 w-full rounded-2xl bg-amber text-[17px] font-bold text-amber-ink active:scale-[0.98]">
            Done
          </button>
        </motion.div>
      </div>
    </motion.div>
  )
}
