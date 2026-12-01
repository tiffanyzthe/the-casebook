// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { describe, expect, it } from 'vitest'
import { assignLanes, hours, rangeLabel } from './ranges'

describe('assignLanes', () => {
  const none = () => 0
  it('keeps separate spans on one lane', () => {
    const lanes = assignLanes(
      [
        { start: 60, end: 120 },
        { start: 130, end: 200 },
      ],
      none,
    )
    expect(lanes.map((l) => l.lane)).toEqual([0, 0])
  })

  it('gives every overlapping span its own lane, however many there are', () => {
    const lanes = assignLanes(
      [
        { start: 0, end: 300 },
        { start: 10, end: 200 },
        { start: 20, end: 100 },
      ],
      none,
    )
    expect(new Set(lanes.map((l) => l.lane)).size).toBe(3)
  })

  it('counts a label as taking room, so a point next to a long label moves down', () => {
    const lanes = assignLanes(
      [
        { start: 0, end: 0 },
        { start: 30, end: 90 },
      ],
      () => 60,
    )
    expect(lanes.map((l) => l.lane)).toEqual([0, 1])
  })
})

describe('ranges', () => {
  it('labels and marks the default evening', () => {
    expect(rangeLabel({ start: 19 * 60, end: 23 * 60 })).toBe('7 PM – 11 PM')
    expect(hours({ start: 19 * 60, end: 23 * 60 })).toHaveLength(5)
  })
})
