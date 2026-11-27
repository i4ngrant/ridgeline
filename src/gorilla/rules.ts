import type { Gorilla, GorillaStage } from '../data/types'
import { itemById, type ShopItem } from './catalog'

export class ShopError extends Error {
  override name = 'ShopError'
}

// Rewards count workouts, never sets or volume, so the gorilla can't be farmed with junk sets.
export const BANANAS_PER_WORKOUT = 10
export const WEEKLY_BONUS = 25
/** Workouts needed to reach each stage: about 2.5 and 8 weeks at five sessions a week. */
export const STAGE_THRESHOLDS = [0, 12, 40] as const

export function stageFor(growthPoints: number): GorillaStage {
  if (growthPoints >= STAGE_THRESHOLDS[2]) return 2
  if (growthPoints >= STAGE_THRESHOLDS[1]) return 1
  return 0
}

export function applyWorkout(gorilla: Gorilla, week: { workoutsThisWeek: number; plannedPerWeek: number }) {
  // Only the workout that lands exactly on the plan pays the bonus, so extra sessions don't repeat it.
  const weeklyBonus = week.workoutsThisWeek === week.plannedPerWeek
  const bananas = BANANAS_PER_WORKOUT + (weeklyBonus ? WEEKLY_BONUS : 0)
  const growthPoints = gorilla.growthPoints + 1
  const stage = stageFor(growthPoints)
  return {
    gorilla: { ...gorilla, bananas: gorilla.bananas + bananas, growthPoints, stage },
    earned: { bananas: BANANAS_PER_WORKOUT, weeklyBonus, grewTo: stage > gorilla.stage ? stage : null },
  }
}

function requireItem(itemId: string): ShopItem {
  const item = itemById(itemId)
  if (!item) throw new ShopError(`Unknown item "${itemId}"`)
  return item
}

export const owns = (gorilla: Gorilla, item: ShopItem) => item.price === 0 || gorilla.ownedItems.includes(item.id)

export function buy(gorilla: Gorilla, itemId: string): Gorilla {
  const item = requireItem(itemId)
  if (owns(gorilla, item)) throw new ShopError(`${item.name} is already yours`)
  if (gorilla.bananas < item.price) throw new ShopError(`${item.name} costs ${item.price} bananas`)
  return { ...gorilla, bananas: gorilla.bananas - item.price, ownedItems: [...gorilla.ownedItems, item.id] }
}

export function equip(gorilla: Gorilla, itemId: string): Gorilla {
  const item = requireItem(itemId)
  if (!owns(gorilla, item)) throw new ShopError(`Buy ${item.name} first`)
  const others = gorilla.equippedItems.filter((id) => itemById(id)?.slot !== item.slot)
  // The free default background is what shows when nothing is equipped, so it isn't stored.
  const ownedFree = item.price === 0 && !gorilla.ownedItems.includes(item.id)
  return { ...gorilla, equippedItems: ownedFree ? others : [...others, item.id] }
}

export function unequip(gorilla: Gorilla, itemId: string): Gorilla {
  return { ...gorilla, equippedItems: gorilla.equippedItems.filter((id) => id !== itemId) }
}

/** Local midnight on the Monday of `now`'s week; the weekly bonus resets then. */
export function startOfWeek(now: Date): Date {
  const daysSinceMonday = (now.getDay() + 6) % 7 // getDay() is 0 on Sunday
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday)
}
