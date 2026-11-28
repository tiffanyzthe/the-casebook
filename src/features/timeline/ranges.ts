// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { formatHour } from '../../lib/time'
import type { TimeRange } from '../../store/types'

export const RANGES: TimeRange[] = [
  { start: 12 * 60, end: 16 * 60 },
  { start: 16 * 60, end: 20 * 60 },
  { start: 19 * 60, end: 23 * 60 },
  { start: 21 * 60, end: 25 * 60 },
  { start: 23 * 60, end: 27 * 60 },
  { start: 26 * 60, end: 30 * 60 },
  { start: 14 * 60, end: 30 * 60 },
]

export function rangeLabel(r: TimeRange): string {
  return `${formatHour(r.start).replace('.M.', 'M').replace('.', '')} – ${formatHour(r.end).replace('.M.', 'M').replace('.', '')}`
}

export function rangeKey(r: TimeRange): string {
  return `${r.start}-${r.end}`
}

/** Hour marks across a range. */
export function hours(r: TimeRange): number[] {
  const out: number[] = []
  const step = r.end - r.start > 6 * 60 ? 120 : 60
  for (let m = Math.ceil(r.start / 60) * 60; m <= r.end; m += step) out.push(m)
  return out
}
