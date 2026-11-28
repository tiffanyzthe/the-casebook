// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { buildSeed, HOUND, STYLES } from './seed'

describe('demo data', () => {
  const s = buildSeed()
  const styles = Object.values(s.evidence).filter((e) => e.caseId === STYLES)

  it('has a realistic amount of Styles evidence across chapters and categories', () => {
    expect(styles.length).toBeGreaterThanOrEqual(25)
    expect(styles.length).toBeLessThanOrEqual(35)
    const cats = new Set(styles.map((e) => e.category))
    expect([...cats].sort()).toEqual(['conjecture', 'fact', 'inbox', 'testimony'])
    expect(new Set(styles.map((e) => e.chapter)).size).toBeGreaterThanOrEqual(5)
  })

  it('never has a clue past the reader’s chapter', () => {
    for (const e of Object.values(s.evidence)) {
      expect(e.chapter).toBeLessThanOrEqual(s.cases[e.caseId]?.currentChapter ?? 0)
    }
  })

  it('writes clues as notes, not quotations from the book', () => {
    for (const e of Object.values(s.evidence)) {
      expect(e.body, e.id).not.toMatch(/[“”"]/)
    }
  })

  it('has 8–10 Styles characters with trait headlines, two theories and a club', () => {
    const chars = Object.values(s.characters).filter((c) => c.caseId === STYLES)
    expect(chars.length).toBeGreaterThanOrEqual(8)
    expect(chars.length).toBeLessThanOrEqual(10)
    expect(chars.every((c) => c.trait.startsWith('the ') || c.trait.includes("'s "))).toBe(true)
    expect(Object.values(s.theories).filter((t) => t.caseId === STYLES)).toHaveLength(2)
    expect(
      s.clubs[STYLES]?.members.some((m) => m.readTo > (s.cases[STYLES]?.currentChapter ?? 0)),
    ).toBe(true)
  })

  it('keeps Hound earlier and lighter', () => {
    expect(s.cases[HOUND]?.currentChapter).toBeLessThan(s.cases[STYLES]?.currentChapter ?? 0)
    expect(Object.values(s.evidence).filter((e) => e.caseId === HOUND).length).toBeLessThan(
      styles.length,
    )
  })

  it('supports the demo scenario', () => {
    const lineup = s.lineups[STYLES]?.rankedSuspectIds ?? []
    expect(lineup.indexOf('s-alfred')).toBeLessThan(lineup.indexOf('s-evelyn'))
    expect(s.characters['s-dorcas']?.trait).toContain('maid')
    const cw = s.cases[STYLES]?.crimeWindow
    expect(cw && cw.start <= 1290 && cw.end >= 1290).toBe(true)
  })
})
