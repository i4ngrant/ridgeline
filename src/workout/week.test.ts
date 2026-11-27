import { describe, expect, test } from 'vitest'
import { startOfWeek } from './week'

describe('startOfWeek', () => {
  test.each([
    ['a Thursday', new Date(2026, 10, 27, 18, 30), new Date(2026, 10, 23)],
    ['a Monday morning', new Date(2026, 10, 23, 0, 5), new Date(2026, 10, 23)],
    ['a Sunday night, which ends the week', new Date(2026, 10, 29, 23, 59), new Date(2026, 10, 23)],
  ])('%s belongs to the week starting Monday 23 Nov', (_label, now, monday) => {
    expect(startOfWeek(now)).toEqual(monday)
  })
})
