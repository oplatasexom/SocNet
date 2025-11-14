export type DurationUnit = 'hours' | 'days'

export function useProductPlural(n: number): string {
  return plural(n, 'товар', 'товара', 'товаров')
}

export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return many
  if (last > 1 && last < 5) return few
  if (last === 1) return one
  return many
}

export function formatDuration(hours: number): string {
  if (hours <= 0) return '—'
  if (hours % 24 === 0) {
    const d = hours / 24
    return `${d} ${plural(d, 'день', 'дня', 'дней')}`
  }
  return `${hours} ${plural(hours, 'час', 'часа', 'часов')}`
}

export function formatDurationShort(hours: number): string {
  if (hours <= 0) return '—'
  return hours % 24 === 0 ? `${hours / 24} дн.` : `${hours} час.`
}

export function unitFor(hours: number): DurationUnit {
  return hours > 0 && hours % 24 === 0 ? 'days' : 'hours'
}

export const toHours = (value: number, unit: DurationUnit) => (unit === 'days' ? value * 24 : value)
export const fromHours = (hours: number, unit: DurationUnit) => (unit === 'days' ? hours / 24 : hours)

export function remainingLabel(until: string | undefined, now = Date.now()): string {
  if (!until) return ''
  const ms = new Date(until).getTime() - now
  if (ms <= 0) return ''
  const hours = Math.ceil(ms / 3_600_000)
  if (hours < 24) return `осталось ${hours} ${plural(hours, 'час', 'часа', 'часов')}`
  const days = Math.ceil(hours / 24)
  return `осталось ${days} ${plural(days, 'день', 'дня', 'дней')}`
}
