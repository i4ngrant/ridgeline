import { describe, expect, test } from 'vitest'
import type { Gorilla } from '../data/types'
import { applyWorkout, buy, equip, unequip, ShopError, stageFor, startOfWeek } from './rules'

const fresh = (patch: Partial<Gorilla> = {}): Gorilla => ({
  stage: 0,
  growthPoints: 0,
  bananas: 0,
  equippedItems: [],
  ownedItems: [],
  ...patch,
})

describe('growth', () => {
  test.each([
    [0, 0],
    [11, 0],
    [12, 1],
    [39, 1],
    [40, 2],
    [500, 2],
  ])('%i workouts is stage %i', (points, stage) => {
    expect(stageFor(points)).toBe(stage)
  })
})

describe('applyWorkout', () => {
  test('a workout earns 10 bananas and 1 growth point', () => {
    const after = applyWorkout(fresh({ bananas: 5 }), { workoutsThisWeek: 1, plannedPerWeek: 5 })
    expect(after.gorilla).toMatchObject({ bananas: 15, growthPoints: 1 })
    expect(after.earned).toEqual({ bananas: 10, weeklyBonus: false, grewTo: null })
  })

  test('the workout that completes the planned week adds a 25-banana bonus', () => {
    const after = applyWorkout(fresh(), { workoutsThisWeek: 5, plannedPerWeek: 5 })
    expect(after.gorilla.bananas).toBe(35)
    expect(after.earned.weeklyBonus).toBe(true)
  })

  test('extra workouts past the plan earn no second bonus', () => {
    const after = applyWorkout(fresh(), { workoutsThisWeek: 6, plannedPerWeek: 5 })
    expect(after.gorilla.bananas).toBe(10)
  })

  test('the 12th workout grows the baby and reports it', () => {
    const after = applyWorkout(fresh({ growthPoints: 11 }), { workoutsThisWeek: 1, plannedPerWeek: 5 })
    expect(after.gorilla.stage).toBe(1)
    expect(after.earned.grewTo).toBe(1)
  })
})

describe('shop', () => {
  test('buying spends bananas and adds the item', () => {
    const g = buy(fresh({ bananas: 100 }), 'headband')
    expect(g.bananas).toBe(70)
    expect(g.ownedItems).toEqual(['headband'])
  })

  test.each([
    ['too few bananas', fresh({ bananas: 29 }), 'headband'],
    ['an item already owned', fresh({ bananas: 100, ownedItems: ['headband'] }), 'headband'],
    ['an unknown item', fresh({ bananas: 1000 }), 'jetpack'],
  ])('refuses to buy with %s', (_label, gorilla, item) => {
    expect(() => buy(gorilla, item)).toThrow(ShopError)
  })

  test('the dawn ridge background is free and owned from the start', () => {
    expect(() => equip(fresh(), 'bg-dawn')).not.toThrow()
  })

  test('equipping replaces the item in the same slot only', () => {
    const owned = fresh({ ownedItems: ['headband', 'cap', 'belt'], equippedItems: ['headband', 'belt'] })
    expect(equip(owned, 'cap').equippedItems.sort()).toEqual(['belt', 'cap'])
  })

  test('refuses to equip an item that is not owned', () => {
    expect(() => equip(fresh(), 'cap')).toThrow(ShopError)
  })

  test('unequip removes only that item', () => {
    const g = unequip(fresh({ ownedItems: ['cap', 'belt'], equippedItems: ['cap', 'belt'] }), 'cap')
    expect(g.equippedItems).toEqual(['belt'])
  })
})

describe('startOfWeek', () => {
  test.each([
    ['a Thursday', new Date(2026, 10, 27, 18, 30), new Date(2026, 10, 23)],
    ['a Monday morning', new Date(2026, 10, 23, 0, 5), new Date(2026, 10, 23)],
    ['a Sunday night, which ends the week', new Date(2026, 10, 29, 23, 59), new Date(2026, 10, 23)],
  ])('%s belongs to the week starting Monday 23 Nov', (_label, now, monday) => {
    expect(startOfWeek(now)).toEqual(monday)
  })
})
