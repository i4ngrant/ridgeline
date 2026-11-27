import { motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { ValidationError } from '../data/store'
import { useStore } from '../data/StoreContext'
import type { Gorilla as GorillaState } from '../data/types'
import { CATALOG, type ItemKind, type ShopItem } from '../gorilla/catalog'
import { Gorilla } from '../gorilla/Gorilla'
import { buy, equip, owns, ShopError, STAGE_THRESHOLDS, startOfWeek, unequip, WEEKLY_BONUS } from '../gorilla/rules'
import { Scene } from '../gorilla/Scene'

const STAGE_NAME = ['Baby', 'Growing', 'Silverback'] as const
const TABS: { kind: ItemKind; label: string }[] = [
  { kind: 'gear', label: 'Gear' },
  { kind: 'accessory', label: 'Accessories' },
  { kind: 'background', label: 'Backgrounds' },
]

type Week = { done: number; planned: number; dayNames: string[] }

export function GorillaHome() {
  const store = useStore()
  const [gorilla, setGorilla] = useState<GorillaState | null>(null)
  const [week, setWeek] = useState<Week | null>(null)
  const [tab, setTab] = useState<ItemKind>('gear')
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    const [g, workouts, split] = await Promise.all([store.getGorilla(), store.listWorkouts(), store.getActiveSplit()])
    const since = startOfWeek(new Date()).toISOString()
    setGorilla(g)
    setWeek({ done: workouts.filter((w) => w.date >= since).length, planned: split.days.length, dayNames: split.days.map((d) => d.name) })
  }, [store])

  useEffect(() => {
    void load()
  }, [load])

  async function change(next: (g: GorillaState) => GorillaState, done: string) {
    if (!gorilla) return
    try {
      const updated = next(gorilla)
      await store.saveGorilla(updated)
      setGorilla(updated)
      setMessage(done)
    } catch (err) {
      // Rule breaks are the user's to fix and are shown; anything else is a real bug and propagates.
      if (err instanceof ShopError || err instanceof ValidationError) setMessage(err.message)
      else throw err
    }
  }

  if (!gorilla || !week) return <p className="p-6 text-mist-dim">Loading your gorilla…</p>

  const background = gorilla.equippedItems.find((id) => id.startsWith('bg-')) ?? 'bg-dawn'
  const next = gorilla.stage < 2 ? STAGE_THRESHOLDS[gorilla.stage + 1] : null
  const from = STAGE_THRESHOLDS[gorilla.stage]
  const fraction = next === null ? 1 : (gorilla.growthPoints - from) / (next - from)

  return (
    <div className="mx-auto grid max-w-[1120px] gap-6 px-5 pt-14 pb-28 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:pt-10">
      <section aria-labelledby="gorilla-heading" className="lg:sticky lg:top-10 lg:self-start">
        <header className="mb-4 flex items-end justify-between">
          <h1 id="gorilla-heading" className="text-[34px] leading-none font-bold tracking-[-0.02em] text-mist-bright">
            Gorilla
          </h1>
          <motion.p
            key={gorilla.bananas}
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18 }}
            className="rounded-xl border border-[#3a3022] bg-[#1c1a12] px-3 py-2 text-sm font-semibold text-amber"
          >
            {gorilla.bananas} bananas
          </motion.p>
        </header>

        <Scene id={background} className="h-[340px] lg:h-[460px]">
          <Gorilla
            stage={gorilla.stage}
            equipped={gorilla.equippedItems}
            className="absolute bottom-[14%] left-1/2 h-[78%] -translate-x-1/2"
          />
        </Scene>

        <div className="mt-5 rounded-2xl border border-moss-line bg-moss p-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-semibold text-mist-bright">{STAGE_NAME[gorilla.stage]}</h2>
            <p className="text-sm text-mist-dim">
              {next === null ? 'Fully grown' : `${next - gorilla.growthPoints} workouts until ${STAGE_NAME[gorilla.stage + 1]}`}
            </p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-basalt" role="progressbar" aria-label="Growth to next stage" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fraction * 100)}>
            <motion.div className="h-full rounded-full bg-lichen" initial={false} animate={{ width: `${fraction * 100}%` }} transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.8 }} />
          </div>

          <h3 className="mt-5 text-sm font-medium text-mist">This week</h3>
          <ol className="mt-2 flex justify-between" aria-label={`${week.done} of ${week.planned} workouts done this week`}>
            {week.dayNames.map((name, i) => {
              const done = i < week.done
              return (
                <li key={name} className="flex flex-col items-center gap-1.5 text-[11px] text-mist-dim">
                  <span className={`size-3 rounded-full ${done ? 'bg-lichen' : 'border border-[#4a5644]'}`} />
                  {name.replace('Shoulders & Arms', 'S&A')}
                </li>
              )
            })}
          </ol>
          <p className="mt-3 text-sm text-mist-dim">
            {week.done >= week.planned ? `Week complete. Bonus of ${WEEKLY_BONUS} bananas earned.` : `Finish all ${week.planned} for a ${WEEKLY_BONUS}-banana bonus.`}
          </p>
        </div>
      </section>

      <section aria-labelledby="shop-heading">
        <h2 id="shop-heading" className="text-2xl font-bold tracking-[-0.02em] text-mist-bright lg:mt-1">
          Shop
        </h2>
        <div role="tablist" aria-label="Shop sections" className="mt-4 grid grid-cols-3 rounded-xl border border-moss-line bg-moss p-1">
          {TABS.map((t) => (
            <button
              key={t.kind}
              role="tab"
              aria-selected={tab === t.kind}
              onClick={() => setTab(t.kind)}
              className={`h-11 rounded-lg text-sm font-medium transition-colors ${tab === t.kind ? 'bg-moss-raised text-mist-bright' : 'text-mist-dim hover:text-mist'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <p role="status" className="mt-3 min-h-5 text-sm text-mist-dim">
          {message}
        </p>

        <ul role="tabpanel" className="mt-1 grid grid-cols-2 gap-3">
          {CATALOG.filter((item) => item.kind === tab).map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              gorilla={gorilla}
              active={item.kind === 'background' ? background === item.id : gorilla.equippedItems.includes(item.id)}
              onBuy={() => change((g) => buy(g, item.id), `${item.name} is yours.`)}
              onEquip={() => change((g) => equip(g, item.id), `${item.name} on.`)}
              onUnequip={() => change((g) => unequip(g, item.id), `${item.name} off.`)}
            />
          ))}
        </ul>
      </section>
    </div>
  )
}

function ItemCard({ item, gorilla, active, onBuy, onEquip, onUnequip }: {
  item: ShopItem
  gorilla: GorillaState
  active: boolean
  onBuy: () => void
  onEquip: () => void
  onUnequip: () => void
}) {
  const owned = owns(gorilla, item)
  const short = item.price - gorilla.bananas
  const isBackground = item.kind === 'background'

  let action: { label: string; onClick?: () => void; primary?: boolean }
  if (!owned) action = short > 0 ? { label: `Need ${short} more` } : { label: `Buy · ${item.price}`, onClick: onBuy, primary: true }
  else if (active) action = isBackground ? { label: 'In use' } : { label: 'Take off', onClick: onUnequip }
  else action = { label: isBackground ? 'Use' : 'Wear', onClick: onEquip }

  return (
    <li className={`flex flex-col rounded-2xl border bg-moss p-3 ${active ? 'border-lichen' : 'border-moss-line'}`}>
      {isBackground ? (
        <Scene id={item.id} className="h-28" progress={1}>
          {null}
        </Scene>
      ) : (
        <div className="grid h-28 place-items-center rounded-xl bg-basalt">
          <Gorilla stage={gorilla.stage} equipped={[item.id]} focus={item.slot === 'background' ? 'whole' : item.slot} className="h-24 w-full" />
        </div>
      )}
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold text-mist-bright">{item.name}</h3>
        {!owned && <span className="text-sm text-amber">{item.price}</span>}
      </div>
      <button
        type="button"
        onClick={action.onClick}
        disabled={!action.onClick}
        className={`mt-3 h-11 rounded-xl text-sm font-semibold transition-[transform,background-color] active:scale-[0.97] disabled:active:scale-100 ${
          action.primary
            ? 'bg-amber text-amber-ink hover:bg-[#f5b552]'
            : action.onClick
              ? 'border border-moss-line text-mist hover:bg-moss-raised'
              : 'text-mist-dim'
        }`}
      >
        {action.label}
      </button>
    </li>
  )
}
