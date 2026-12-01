// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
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

/**
 * Stacks a row's spans into lanes so no two labels collide. Each item claims its own span plus
 * room for its label (`labelMinutes`), and goes in the first lane that is free by then.
 */
export function assignLanes<T extends { start: number; end: number }>(
  items: T[],
  labelMinutes: (item: T) => number,
): { item: T; lane: number }[] {
  const laneEnds: number[] = []
  return [...items]
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map((item) => {
      const reach = Math.max(item.end, item.start + labelMinutes(item))
      let lane = laneEnds.findIndex((end) => end < item.start)
      if (lane === -1) lane = laneEnds.length
      laneEnds[lane] = reach
      return { item, lane }
    })
}

/** What the reader's crime window is called if they don't name it. */
export const DEFAULT_WINDOW_LABEL = 'estimated time of death'

/** Where a new time-of-death estimate starts: the middle hour of what the timeline shows. */
export function suggestWindow(range: TimeRange): TimeRange {
  const mid = Math.round((range.start + range.end) / 2 / 15) * 15
  return { start: Math.max(12 * 60, mid - 30), end: Math.min(30 * 60, mid + 30) }
}
