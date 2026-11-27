/** Local midnight on the Monday of `now`'s week. Weeks run Monday to Sunday across the app. */
export function startOfWeek(now: Date): Date {
  const daysSinceMonday = (now.getDay() + 6) % 7 // getDay() is 0 on Sunday
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday)
}
