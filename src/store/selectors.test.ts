// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { describe, expect, it } from 'vitest'
import * as ops from './ops'
import { buildSeed, STYLES, HOUND } from './seed'
import {
  lineupAt,
  mmoStatus,
  selectDoesNotAgreeWith,
  selectEvidenceAt,
  selectTimelineItems,
  selectUnexplained,
  selectVisibleEvidence,
  isUnlocked,
  meetingLineup,
} from './selectors'

describe('selectVisibleEvidence (the spoiler gate)', () => {
  it('includes the selected chapter and everything before it', () => {
    const s = buildSeed()
    const visible = selectVisibleEvidence(STYLES, 4)(s)
    expect(visible.length).toBeGreaterThan(0)
    expect(visible.every((e) => e.chapter <= 4)).toBe(true)
    expect(visible.some((e) => e.chapter === 4)).toBe(true)
  })

  it('never returns a clue from a later chapter', () => {
    let s = buildSeed()
    s = ops.addEvidence(s, { caseId: STYLES, chapter: 9, body: 'A later clue' }, 'late')
    for (let ch = 1; ch <= 8; ch++) {
      expect(selectVisibleEvidence(STYLES, ch)(s).map((e) => e.id)).not.toContain('late')
    }
    expect(selectVisibleEvidence(STYLES, 9)(s).map((e) => e.id)).toContain('late')
  })

  it('hides clues again when the chapter moves back', () => {
    const s = buildSeed()
    const at6 = selectVisibleEvidence(STYLES, 6)(s).length
    const at3 = selectVisibleEvidence(STYLES, 3)(s).length
    expect(at3).toBeLessThan(at6)
    expect(selectVisibleEvidence(STYLES, 0)(s)).toEqual([])
  })

  it('only returns clues from the requested case', () => {
    const s = buildSeed()
    expect(selectVisibleEvidence(HOUND, 99)(s).every((e) => e.caseId === HOUND)).toBe(true)
    expect(selectVisibleEvidence('nope', 99)(s)).toEqual([])
  })

  it('is ordered by chapter', () => {
    const chapters = selectVisibleEvidence(STYLES, 6)(buildSeed()).map((e) => e.chapter)
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b))
  })
})

describe('timeline (derived from evidence)', () => {
  it('puts a clue on the row of each person it names', () => {
    const items = selectTimelineItems(STYLES)(buildSeed()).filter((i) => i.evidence.id === 's-e27')
    expect(items.map((i) => i.characterId).sort()).toEqual(['s-alfred', 's-dorcas', 's-emily'])
  })

  it('takes certainty from the category, so re-filing updates the timeline', () => {
    let s = buildSeed()
    const before = selectTimelineItems(STYLES)(s).find((i) => i.evidence.id === 's-e15')
    expect(before?.certainty).toBe('claim')
    s = ops.moveEvidenceToCategory(s, 's-e15', 'fact')
    expect(selectTimelineItems(STYLES)(s).find((i) => i.evidence.id === 's-e15')?.certainty).toBe(
      'story',
    )
    s = ops.updateEvidence(s, 's-e15', { time: undefined })
    expect(selectTimelineItems(STYLES)(s).find((i) => i.evidence.id === 's-e15')).toBeUndefined()
  })

  it('lists who was where at 9:30 p.m.', () => {
    const ids = selectEvidenceAt(STYLES, 1290)(buildSeed()).map((e) => e.id)
    expect(ids).toContain('s-e14')
    expect(ids).toContain('s-e16')
    expect(ids).not.toContain('s-e17')
  })

  it('finds accounts that place the same person elsewhere at the same time', () => {
    const ids = selectDoesNotAgreeWith('s-e27')(buildSeed()).map((e) => e.id)
    expect(ids).toContain('s-e37')
  })
})

describe('theories', () => {
  it('lists unexplained clues deterministically and excludes cited ones', () => {
    const s = buildSeed()
    const ids = selectUnexplained('s-t1')(s).map((e) => e.id)
    expect(ids).toEqual(['s-e20', 's-e42'])
    const t2 = selectUnexplained('s-t2')(s).map((e) => e.id)
    expect(t2).not.toContain('s-e20')
    expect(t2).toContain('s-e12')
  })

  it('never lists clues past the reader’s chapter as unexplained', () => {
    let s = buildSeed()
    s = ops.addEvidence(
      s,
      { caseId: STYLES, chapter: 10, body: 'Later', category: 'fact', characterIds: ['s-alfred'] },
      'later',
    )
    expect(selectUnexplained('s-t1')(s).map((e) => e.id)).not.toContain('later')
  })

  it('fills lineup dots from theory slots with evidence', () => {
    const s = buildSeed()
    expect(mmoStatus(s, STYLES, 's-alfred')).toEqual({
      motive: true,
      means: true,
      opportunity: true,
    })
    expect(mmoStatus(s, STYLES, 's-bauerstein')).toEqual({
      motive: false,
      means: false,
      opportunity: true,
    })
    expect(mmoStatus(s, STYLES, 's-mary')).toEqual({
      motive: false,
      means: false,
      opportunity: false,
    })
  })

  it('replays the lineup as it stood at a chapter', () => {
    const s = buildSeed()
    expect(lineupAt(s, STYLES, 2)[0]).toBe('s-alfred')
    expect(lineupAt(s, STYLES, 3)[1]).toBe('s-bauerstein')
    expect(lineupAt(s, STYLES, 6)[1]).toBe('s-evelyn')
  })
})

describe('club locks', () => {
  it('unlocks a member only once the reader has reached their chapter', () => {
    expect(isUnlocked(6, 8)).toBe(false)
    expect(isUnlocked(8, 8)).toBe(true)
    expect(isUnlocked(9, 5)).toBe(true)
  })
})

describe('club meeting lineup (spoiler-safe)', () => {
  it('never names a suspect who first appears after the meeting chapter', () => {
    let s = buildSeed()
    s = ops.addCharacter(
      s,
      {
        caseId: STYLES,
        name: 'A Late Stranger',
        trait: 'the late arrival',
        role: 'suspect',
        firstChapter: 6,
      },
      'late-suspect',
    )
    expect(s.lineups[STYLES]?.rankedSuspectIds).toContain('late-suspect')
    for (let ch = 1; ch <= 5; ch++) {
      expect(meetingLineup(s, STYLES, ch)).not.toContain('late-suspect')
    }
    const ranked = meetingLineup(s, STYLES, 3)
    expect(ranked.every((id) => (s.characters[id]?.firstChapter ?? 99) <= 3)).toBe(true)
  })
})
