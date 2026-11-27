import { useCallback, useEffect, useMemo, useState } from 'react'
import { MUSCLE_GROUPS } from '../data/seed'
import { ValidationError } from '../data/store'
import { useStore } from '../data/StoreContext'
import type { Exercise, MuscleGroup, Split } from '../data/types'
import { clearDraft, loggedSetsInDraft } from '../workout/draft'
import { addDay, copySplit, findByName, isPreset, moveExercise, newSplit, removeDay, renameDay, toggleExercise } from '../workout/splitDraft'

const GROUPS = MUSCLE_GROUPS
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const btn = 'h-11 rounded-xl px-4 text-sm font-semibold transition-[transform,background-color] active:scale-[0.97]'
const ghost = `${btn} border border-moss-line text-mist hover:bg-moss-raised`
const primary = `${btn} bg-amber text-amber-ink hover:bg-[#f5b552]`

export function Splits() {
  const store = useStore()
  const [splits, setSplits] = useState<Split[] | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [draft, setDraft] = useState<Split | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  // An inline confirmation on one card: switching would discard logged sets, or deleting.
  const [confirm, setConfirm] = useState<{ id: string; kind: 'switch' | 'delete'; sets?: number } | null>(null)

  const load = useCallback(async () => {
    const [all, active, ex] = await Promise.all([store.listSplits(), store.getActiveSplit(), store.listExercises()])
    // The split in use first, then the user's own, then presets.
    const rank = (s: Split) => (s.id === active.id ? 0 : isPreset(s) ? 2 : 1)
    setSplits([...all].sort((a, b) => rank(a) - rank(b)))
    setActiveId(active.id)
    setExercises(ex)
  }, [store])

  useEffect(() => {
    void load()
  }, [load])

  async function use(split: Split, force = false) {
    const sets = loggedSetsInDraft()
    if (sets > 0 && !force) return setConfirm({ id: split.id, kind: 'switch', sets })
    if (force) clearDraft()
    setConfirm(null)
    await store.setActiveSplit(split.id)
    setActiveId(split.id)
    setMessage(`${split.name} is now your split.`)
  }

  async function remove(split: Split) {
    try {
      await store.deleteSplit(split.id)
      setConfirm(null)
      setMessage(`${split.name} deleted.`)
      await load()
    } catch (err) {
      if (err instanceof ValidationError) setMessage(err.message)
      else throw err
    }
  }

  async function save() {
    if (!draft) return
    const empty = draft.days.find((d) => d.exerciseIds.length === 0)
    if (empty) return setMessage(`Add at least one exercise to ${empty.name || 'every day'}.`)
    try {
      await store.saveSplit({ ...draft, name: draft.name.trim(), days: draft.days.map((d) => ({ ...d, name: d.name.trim() })) })
      setDraft(null)
      setMessage(`${draft.name.trim()} saved.`)
      await load()
    } catch (err) {
      if (err instanceof ValidationError) setMessage(err.message)
      else throw err
    }
  }

  if (!splits) return <p className="p-6 text-mist-dim">Loading splits…</p>

  if (draft) {
    return (
      <Editor
        draft={draft}
        exercises={exercises}
        message={message}
        onChange={setDraft}
        onCancel={() => {
          setDraft(null)
          setMessage(null)
        }}
        onSave={save}
        onAddExercise={async (name, muscleGroup) => {
          try {
            const ex = await store.addExercise({ name, muscleGroup })
            setExercises((list) => [...list, ex])
            return ex
          } catch (err) {
            // Returned, not set on the editor: the picker is open over the editor's message line.
            if (err instanceof ValidationError) return err.message
            throw err
          }
        }}
      />
    )
  }

  const names = new Map(exercises.map((e) => [e.id, e.name]))
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-14 pb-28 lg:pt-10">
      <header className="flex items-end justify-between">
        <h1 className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">Splits</h1>
        <button type="button" className={primary} onClick={() => setDraft(newSplit())}>
          New split
        </button>
      </header>
      <p role="status" className="mt-3 min-h-5 text-sm text-mist-dim">
        {message}
      </p>
      <ul className="mt-2 flex flex-col gap-3">
        {splits.map((s) => {
          const active = s.id === activeId
          return (
            <li key={s.id} className={`rounded-2xl border bg-moss p-4 ${active ? 'border-lichen' : 'border-moss-line'}`}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-semibold text-mist-bright">{s.name}</h2>
                <span className="shrink-0 text-xs text-mist-dim">{active ? 'In use' : `${s.days.length} days`}</span>
              </div>
              <ol className="mt-2 flex flex-col gap-1 text-sm text-mist-dim">
                {s.days.map((d) => (
                  <li key={d.id} className="truncate">
                    <span className="text-mist">{d.name}</span> · {d.exerciseIds.map((id) => names.get(id) ?? id).join(', ')}
                  </li>
                ))}
              </ol>
              {confirm?.id === s.id ? (
                <div role="alert" className="mt-4 rounded-xl border border-[#4a3a22] bg-[#221f15] p-3">
                  <p className="text-sm text-mist">
                    {confirm.kind === 'switch'
                      ? `Switching discards the ${confirm.sets} ${confirm.sets === 1 ? 'set' : 'sets'} logged in today's workout.`
                      : `Delete ${s.name}? Past workouts keep their history.`}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button type="button" className={primary} onClick={() => (confirm.kind === 'switch' ? use(s, true) : remove(s))}>
                      {confirm.kind === 'switch' ? 'Switch anyway' : 'Delete split'}
                    </button>
                    <button type="button" className={ghost} onClick={() => setConfirm(null)}>
                      {confirm.kind === 'switch' ? 'Keep workout' : 'Keep split'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex gap-2">
                  {!active && (
                    <button type="button" className={primary} onClick={() => use(s)}>
                      Use this split
                    </button>
                  )}
                  <button type="button" className={ghost} onClick={() => setDraft(isPreset(s) ? copySplit(s, `My ${s.name}`) : s)}>
                    {isPreset(s) ? 'Customize' : 'Edit'}
                  </button>
                  {!active && !isPreset(s) && (
                    <button type="button" className={`${btn} ml-auto text-mist-dim hover:text-mist`} onClick={() => setConfirm({ id: s.id, kind: 'delete' })}>
                      Delete
                    </button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Editor({ draft, exercises, message, onChange, onCancel, onSave, onAddExercise }: {
  draft: Split
  exercises: Exercise[]
  message: string | null
  onChange: (s: Split) => void
  onCancel: () => void
  onSave: () => void
  onAddExercise: (name: string, group: MuscleGroup) => Promise<Exercise | string>
}) {
  const [picking, setPicking] = useState<number | null>(null)
  const names = new Map(exercises.map((e) => [e.id, e.name]))

  return (
    <div className="mx-auto max-w-[760px] px-5 pt-14 pb-48 lg:pt-10">
      <h1 className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">{draft.name.trim() || 'New split'}</h1>
      <label className="mt-6 block text-sm font-medium text-mist">
        Split name
        <input
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          placeholder="e.g. Upper / Lower"
          className="mt-2 h-12 w-full rounded-xl border border-moss-line bg-basalt px-4 text-base text-mist-bright placeholder:text-[#6f7b68]"
        />
      </label>

      <ol className="mt-6 flex flex-col gap-3">
        {draft.days.map((d, di) => (
          <li key={d.id} className="rounded-2xl border border-moss-line bg-moss p-4">
            <div className="flex items-center gap-2">
              <input
                value={d.name}
                onChange={(e) => onChange(renameDay(draft, di, e.target.value))}
                aria-label={`Day ${di + 1} name`}
                className="h-11 min-w-0 flex-1 rounded-xl border border-moss-line bg-basalt px-3 text-base font-semibold text-mist-bright"
              />
              <button type="button" className={`${btn} text-mist-dim hover:text-mist disabled:opacity-40`} disabled={draft.days.length <= 1} onClick={() => onChange(removeDay(draft, di))}>
                Remove day
              </button>
            </div>
            <ol className="mt-3 flex flex-col">
              {d.exerciseIds.map((id, ei) => (
                <li key={id} className="flex h-12 items-center gap-1 border-t border-moss-line text-[15px]">
                  <span className="min-w-0 flex-1 truncate text-mist">{names.get(id) ?? id}</span>
                  <IconButton label={`Move ${names.get(id)} up`} disabled={ei === 0} onClick={() => onChange(moveExercise(draft, di, ei, -1))} d="M5 12l5-5 5 5" />
                  <IconButton label={`Move ${names.get(id)} down`} disabled={ei === d.exerciseIds.length - 1} onClick={() => onChange(moveExercise(draft, di, ei, 1))} d="M5 8l5 5 5-5" />
                  <IconButton label={`Remove ${names.get(id)}`} onClick={() => onChange(toggleExercise(draft, di, id))} d="M6 6l8 8M14 6l-8 8" />
                </li>
              ))}
            </ol>
            <button type="button" className={`${ghost} mt-2 w-full`} onClick={() => setPicking(di)}>
              Choose exercises
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className={`${ghost} mt-3 w-full`} onClick={() => onChange(addDay(draft))}>
        Add day
      </button>

      <div className="fixed inset-x-0 bottom-16 z-10 bg-gradient-to-t from-basalt via-basalt/95 to-transparent px-5 pt-6 pb-3">
        <div className="mx-auto flex max-w-[760px] flex-col gap-2">
          <p role="alert" className="min-h-5 text-sm text-[#e8907a]">
            {message}
          </p>
          <div className="flex gap-2">
            <button type="button" className={`${ghost} h-14 flex-1`} onClick={onCancel}>
              Cancel
            </button>
            <button type="button" className={`${primary} h-14 flex-[2] text-[17px]`} onClick={onSave}>
              Save split
            </button>
          </div>
        </div>
      </div>

      {picking !== null && (
        <Picker
          dayName={draft.days[picking].name}
          selected={draft.days[picking].exerciseIds}
          exercises={exercises}
          onToggle={(id) => onChange(toggleExercise(draft, picking, id))}
          onAdd={async (name, group) => {
            const ex = await onAddExercise(name, group)
            if (typeof ex === 'string') return ex
            onChange(toggleExercise(draft, picking, ex.id))
            return null
          }}
          onClose={() => setPicking(null)}
        />
      )}
    </div>
  )
}

function IconButton({ label, d, onClick, disabled }: { label: string; d: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid size-11 place-items-center rounded-xl text-mist-dim hover:bg-moss-raised hover:text-mist disabled:opacity-30">
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function Picker({ dayName, selected, exercises, onToggle, onAdd, onClose }: {
  dayName: string
  selected: string[]
  exercises: Exercise[]
  onToggle: (id: string) => void
  /** Resolves to an error message, or null once the exercise is created and added. */
  onAdd: (name: string, group: MuscleGroup) => Promise<string | null>
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<MuscleGroup>('chest')
  const [creating, setCreating] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const q = query.trim().toLowerCase()
  const matches = useMemo(() => exercises.filter((e) => e.name.toLowerCase().includes(q)), [exercises, q])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="picker-heading" className="fixed inset-0 z-30 flex justify-center bg-basalt/80 backdrop-blur-sm lg:items-center lg:p-10">
      <div className="flex h-full w-full max-w-[560px] flex-col bg-basalt lg:h-[min(760px,100%)] lg:rounded-2xl lg:border lg:border-moss-line">
        <header className="flex items-center justify-between px-5 pt-12 pb-3 lg:pt-5">
          <h2 id="picker-heading" className="text-xl font-bold text-mist-bright">
            Exercises for {dayName || 'this day'}
          </h2>
          <button type="button" className={primary} onClick={onClose}>
            Done
          </button>
        </header>
        <div className="px-5">
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercises"
            aria-label="Search exercises"
            className="h-12 w-full rounded-xl border border-moss-line bg-moss px-4 text-base text-mist-bright placeholder:text-[#6f7b68]"
          />
          {/* Creating is always reachable, and only an exact name clash blocks it, so niche variants
              ("Dip" next to "Dips") can be added. It opens by itself when the search finds nothing. */}
          {creating || (q && matches.length === 0) ? (
            <form
              className="mt-3 rounded-2xl border border-moss-line bg-moss p-3"
              onSubmit={async (ev) => {
                ev.preventDefault()
                const error = await onAdd(query.trim(), group)
                setAddError(error)
                if (!error) {
                  setQuery('')
                  setCreating(false)
                }
              }}
            >
              <h3 className="text-sm font-semibold text-mist-bright">New exercise</h3>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Exercise name"
                aria-label="New exercise name"
                className="mt-2 h-11 w-full rounded-xl border border-moss-line bg-basalt px-3 text-base text-mist-bright placeholder:text-[#6f7b68]"
              />
              <fieldset className="mt-3">
                <legend className="text-sm text-mist-dim">Muscle group it trains</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {GROUPS.map((g) => (
                    <label key={g} className={`cursor-pointer rounded-lg border px-3 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-amber ${group === g ? 'border-amber text-mist-bright' : 'border-moss-line text-mist-dim'}`}>
                      <input type="radio" name="group" value={g} checked={group === g} onChange={() => setGroup(g)} className="sr-only" />
                      {cap(g)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <p role="alert" className="mt-2 min-h-5 text-sm text-[#e8907a]">
                {addError ?? (findByName(exercises, query) ? `“${query.trim()}” already exists; tick it below.` : '')}
              </p>
              <button type="submit" disabled={!q || !!findByName(exercises, query)} className={`${primary} w-full disabled:opacity-40`}>
                Create and add{q ? ` “${query.trim()}”` : ''}
              </button>
            </form>
          ) : (
            <button type="button" className={`${ghost} mt-3 w-full`} onClick={() => setCreating(true)}>
              Can’t find it? New exercise
            </button>
          )}
        </div>
        <div className="mt-3 flex-1 overflow-y-auto px-5 pb-8">
          {GROUPS.map((g) => {
            const list = matches.filter((e) => e.muscleGroup === g)
            if (list.length === 0) return null
            return (
              <section key={g} aria-label={cap(g)} className="mt-3">
                <h3 className="text-xs font-medium tracking-[0.06em] text-[#6f7b68] uppercase">{cap(g)}</h3>
                <ul>
                  {list.map((e) => {
                    const on = selected.includes(e.id)
                    return (
                      <li key={e.id}>
                        <label className="flex h-12 cursor-pointer items-center gap-3 border-b border-moss-line text-[15px] text-mist">
                          <input type="checkbox" checked={on} onChange={() => onToggle(e.id)} className="size-5 accent-[#9fb58a]" />
                          <span className={on ? 'text-mist-bright' : ''}>{e.name}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
