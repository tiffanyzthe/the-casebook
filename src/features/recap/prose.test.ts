// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { buildSeed } from '../../store/seed'
import { selectVisibleEvidence } from '../../store/selectors'
import { openQuestions, recapProse } from './prose'

describe('recap prose', () => {
  const s = buildSeed()
  it('never mentions a clue from after the chosen chapter', () => {
    for (let ch = 1; ch <= 6; ch++) {
      const visible = selectVisibleEvidence('styles', ch)(s)
      const later = Object.values(s.evidence).filter((e) => e.caseId === 'styles' && e.chapter > ch)
      const text =
        recapProse(visible, s.characters, 'Chapter', ch).join(' ') +
        openQuestions(visible).join(' ')
      for (const e of later) expect(text).not.toContain(e.body)
    }
  })
  it('handles an empty case', () => {
    expect(recapProse([], {}, 'Episode', 3)[0]).toContain('episode three')
  })
  it('pulls out the questions the reader asked', () => {
    const q = openQuestions(selectVisibleEvidence('styles', 6)(s))
    expect(q).toContain('What was Bauerstein doing outside the gates at five in the morning?')
    expect(q.every((x) => x.includes('?'))).toBe(true)
  })
})
