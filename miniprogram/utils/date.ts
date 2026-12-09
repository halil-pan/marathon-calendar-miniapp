const MS_PER_DAY = 24 * 60 * 60 * 1000

/** 抹掉时分秒，按本地时区归一到当天 00:00 */
export function startOfDay(date: Date): Date {
  const next = new Date(date.getTime())
  next.setHours(0, 0, 0, 0)
  return next
}

/** 从 from 到 to 相差的整天数，to 在未来为正数 */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY)
}

/** 距离赛事日剩余天数，赛事当天为 0，已过期为负数 */
export function daysUntil(target: Date, now: Date = new Date()): number {
  return daysBetween(now, target)
}

/** 2026-08 → 2026 年 8 月 */
export function formatMonthLabel(date: Date): string {
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`
}

/** 2026-08-15 */
export function formatDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}
