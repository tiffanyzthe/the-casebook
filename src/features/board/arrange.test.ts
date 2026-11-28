// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { buildSeed } from '../../store/seed'
import { arrange } from './arrange'

describe('arrange', () => {
  const s = buildSeed()
  const nodes = Object.values(s.boardNodes).filter((n) => n.caseId === 'styles')

  it('places every card, without overlaps', () => {
    for (const by of ['person', 'chapter', 'type'] as const) {
      const pos = arrange(s, nodes, by)
      expect(Object.keys(pos)).toHaveLength(nodes.length)
      const spots = new Set(Object.values(pos).map((p) => `${p.x},${p.y}`))
      expect(spots.size).toBe(nodes.length)
    }
  })

  it('puts a person and the clues they said in the same column', () => {
    const pos = arrange(s, nodes, 'person')
    expect(pos['s-n-e12']?.x).toBe(pos['s-n-alfred']?.x)
    expect(pos['s-n-e35']?.x).toBe(pos['s-n-alfred']?.x)
    expect(pos['s-n-alfred']?.y).toBe(0)
  })

  it('is deterministic', () => {
    expect(arrange(s, nodes, 'type')).toEqual(arrange(s, nodes, 'type'))
  })
})
