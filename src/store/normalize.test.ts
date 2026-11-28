// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { normalizeState } from './normalize'
import { buildSeed } from './seed'

describe('persist migrate (normalizeState)', () => {
  it('round-trips current data unchanged', () => {
    const seed = buildSeed()
    expect(normalizeState(JSON.parse(JSON.stringify(seed)))).toEqual(
      JSON.parse(JSON.stringify(seed)),
    )
  })

  it('fills defaults for fields older saves did not have', () => {
    const old = {
      cases: {
        c1: {
          id: 'c1',
          title: 'Old case',
          author: 'Someone',
          chapterLabel: 'Chapter',
          totalChapters: 10,
          currentChapter: 3,
          boardBackground: 'ivory',
          createdAt: 1,
        },
      },
      evidence: {
        e1: {
          id: 'e1',
          caseId: 'c1',
          kind: 'text',
          body: 'x',
          chapter: 2,
          category: 'fact',
          narratorFlag: false,
          characterIds: [],
          createdAt: 1,
          updatedAt: 1,
        },
      },
      connections: {
        k1: {
          id: 'k1',
          caseId: 'c1',
          sourceNodeId: 'a',
          targetNodeId: 'b',
          label: 'saw',
          certainty: 'confirmed',
        },
      },
      lineups: { c1: { caseId: 'c1', rankedSuspectIds: [], history: [] } },
    }
    const s = normalizeState(old)
    expect(s.cases.c1).toMatchObject({
      medium: 'book',
      mysteryType: 'whodunit',
      boardPattern: 'plain',
      threadColour: 'burgundy',
      bookSource: null,
    })
    expect(s.cases.c1?.timelineRange).toEqual({ start: 1140, end: 1380 })
    expect(s.evidence.e1).toMatchObject({ verification: 'unverified', observations: [] })
    expect(s.connections.k1).toMatchObject({ source: '', storySays: '', interpretation: '' })
    expect(s.lineups.c1?.marginNotes).toEqual([])
    expect(s.settings.boardHintDismissed).toBe(false)
  })

  it('survives garbage without throwing', () => {
    expect(normalizeState(null).cases).toEqual({})
    expect(normalizeState({ cases: { x: 'nope' }, evidence: [1, 2] }).cases).toEqual({})
    const s = normalizeState({ cases: { c: { title: 'T', totalChapters: 5, currentChapter: 50 } } })
    expect(s.cases.c?.currentChapter).toBe(5)
  })
})
