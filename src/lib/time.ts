// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Times are minutes from midnight at the start of the case's "day of". Values past 1440 run
// into the small hours of the next day, so a night can be one continuous axis.
import type { TimeRange } from '../store/types'

export const DAY = 1440

/** 1290 → "9:30 P.M.", 1740 → "5:00 A.M." */
export function formatTime(minutes: number): string {
  const m = ((Math.round(minutes) % DAY) + DAY) % DAY
  const h24 = Math.floor(m / 60)
  const mm = m % 60
  const suffix = h24 < 12 ? 'A.M.' : 'P.M.'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`
}

/** 1260 → "9 P.M.", 1290 → "9:30 P.M." */
export function formatHour(minutes: number): string {
  const full = formatTime(minutes)
  return full.replace(':00 ', ' ')
}

export function formatRange(r: TimeRange): string {
  if (r.end <= r.start) return formatTime(r.start)
  return `${formatTime(r.start)} – ${formatTime(r.end)}`
}

/** "9:30 pm" / "21:30" / "9pm" / "5:15 am" → minutes, or null. Small hours (before 6 A.M.)
 *  land after midnight when `nightOf` is true, so they sort after the evening. */
export function parseTime(input: string, nightOf = true): number | null {
  const s = input.trim().toLowerCase().replace(/\./g, '')
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/.exec(s)
  if (!match) return null
  let h = Number(match[1])
  const mm = match[2] ? Number(match[2]) : 0
  const ap = match[3]
  if (mm > 59) return null
  if (ap) {
    if (h < 1 || h > 12) return null
    if (ap === 'am') h = h === 12 ? 0 : h
    else h = h === 12 ? 12 : h + 12
  } else if (h > 23) return null
  let total = h * 60 + mm
  if (nightOf && total < 6 * 60) total += DAY
  return total
}

/** Value for an <input type="time"> (HH:MM, wrapping past midnight). */
export function toTimeInput(minutes: number): string {
  const m = ((Math.round(minutes) % DAY) + DAY) % DAY
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function fromTimeInput(value: string, nightOf = true): number | null {
  return parseTime(value, nightOf)
}

export function overlaps(a: TimeRange, b: TimeRange): boolean {
  const aEnd = Math.max(a.end, a.start)
  const bEnd = Math.max(b.end, b.start)
  return a.start <= bEnd && b.start <= aEnd
}

export function contains(r: TimeRange, minute: number): boolean {
  return minute >= r.start && minute <= Math.max(r.end, r.start)
}

export function snap(minutes: number, step = 15): number {
  return Math.round(minutes / step) * step
}

/** 15-minute steps from noon on the day through 6 A.M. the next morning (for pickers). */
export function timeSteps(from = 12 * 60, to = 30 * 60, step = 15): number[] {
  const out: number[] = []
  for (let m = from; m <= to; m += step) out.push(m)
  return out
}
