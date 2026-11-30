// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { describe, expect, it } from 'vitest'
import * as ops from './ops'
import { buildSeed, HOUND, STYLES } from './seed'
import type { CaseData } from './types'

function refsAreClean(s: CaseData) {
  for (const n of Object.values(s.boardNodes)) {
    const target = n.ref.type === 'evidence' ? s.evidence[n.ref.id] : s.characters[n.ref.id]
    expect(target, `node ${n.id} points at a missing ${n.ref.type}`).toBeDefined()
  }
  for (const c of Object.values(s.connections)) {
    expect(s.boardNodes[c.sourceNodeId], `thread ${c.id} source`).toBeDefined()
    expect(s.boardNodes[c.targetNodeId], `thread ${c.id} target`).toBeDefined()
  }
  for (const t of Object.values(s.theories)) {
    expect(s.characters[t.suspectId]).toBeDefined()
    for (const id of [
      ...t.supportingEvidenceIds,
      ...t.motive.evidenceIds,
      ...t.means.evidenceIds,
      ...t.opportunity.evidenceIds,
    ]) {
      expect(s.evidence[id], `theory ${t.id} cites missing ${id}`).toBeDefined()
    }
  }
  for (const e of Object.values(s.evidence)) {
    if (e.saidBy) expect(s.characters[e.saidBy]).toBeDefined()
    for (const id of e.characterIds) expect(s.characters[id]).toBeDefined()
  }
  for (const ch of Object.values(s.characters)) {
    for (const r of ch.relationships) expect(s.characters[r.toId]).toBeDefined()
  }
  for (const l of Object.values(s.lineups)) {
    for (const id of l.rankedSuspectIds) expect(s.characters[id]).toBeDefined()
    for (const h of l.history)
      for (const id of h.rankedSuspectIds) expect(s.characters[id]).toBeDefined()
  }
  for (const h of Object.values(s.highlights)) {
    if (h.evidenceId) expect(s.evidence[h.evidenceId]).toBeDefined()
  }
}

describe('seed integrity', () => {
  it('has no dangling references', () => refsAreClean(buildSeed()))
})

describe('deleting a clue cascades', () => {
  it('removes its board node, threads, theory citations and highlight links', () => {
    let s = buildSeed()
    expect(Object.values(s.boardNodes).some((n) => n.ref.id === 's-e12')).toBe(true)
    s = ops.deleteEvidence(s, 's-e12')
    expect(s.evidence['s-e12']).toBeUndefined()
    expect(Object.values(s.boardNodes).some((n) => n.ref.id === 's-e12')).toBe(false)
    expect(s.connections['s-c1']).toBeUndefined()
    expect(s.theories['s-t1']?.opportunity.evidenceIds).toEqual(['s-e15'])
    refsAreClean(s)

    s = ops.deleteEvidence(s, 's-e39')
    expect(s.highlights['s-h1']?.evidenceId).toBeUndefined()
    expect(s.highlights['s-h1']).toBeDefined()
    refsAreClean(s)
  })
})

describe('saving a theory', () => {
  it('drops citations of clues deleted while the draft was open', () => {
    let s = buildSeed()
    const draft = s.theories['s-t1']
    expect(draft).toBeDefined()
    if (!draft) return
    s = ops.deleteEvidence(s, 's-e12')
    s = ops.updateTheory(s, 's-t1', {
      opportunity: draft.opportunity,
      supportingEvidenceIds: [...draft.supportingEvidenceIds, 's-e12'],
    })
    expect(s.theories['s-t1']?.opportunity.evidenceIds).not.toContain('s-e12')
    expect(s.theories['s-t1']?.supportingEvidenceIds).not.toContain('s-e12')
    refsAreClean(s)
  })
})

describe('deleting a character cascades', () => {
  it('cleans nodes, threads, said-by, people, relationships, lineup, club and theories', () => {
    let s = buildSeed()
    s = ops.deleteCharacter(s, 's-alfred')
    expect(s.characters['s-alfred']).toBeUndefined()
    expect(s.boardNodes['s-n-alfred']).toBeUndefined()
    expect(
      Object.values(s.connections).every(
        (c) => c.sourceNodeId !== 's-n-alfred' && c.targetNodeId !== 's-n-alfred',
      ),
    ).toBe(true)
    expect(s.evidence['s-e15']?.saidBy).toBeUndefined()
    expect(s.evidence['s-e27']?.characterIds).not.toContain('s-alfred')
    expect(s.characters['s-evelyn']?.relationships.some((r) => r.toId === 's-alfred')).toBe(false)
    expect(s.lineups[STYLES]?.rankedSuspectIds).not.toContain('s-alfred')
    expect(s.lineups[STYLES]?.history.every((h) => !h.rankedSuspectIds.includes('s-alfred'))).toBe(
      true,
    )
    expect(s.clubs[STYLES]?.members.every((m) => !m.rankedSuspectIds.includes('s-alfred'))).toBe(
      true,
    )
    expect(s.theories['s-t1']).toBeUndefined()
    refsAreClean(s)
  })
})

describe('deleting a case', () => {
  it('removes everything in that case and nothing in the other', () => {
    const before = buildSeed()
    const houndCount = Object.values(before.evidence).filter((e) => e.caseId === HOUND).length
    const s = ops.deleteCase(before, STYLES)
    expect(s.cases[STYLES]).toBeUndefined()
    expect(Object.values(s.evidence).some((e) => e.caseId === STYLES)).toBe(false)
    expect(Object.values(s.characters).some((e) => e.caseId === STYLES)).toBe(false)
    expect(s.lineups[STYLES]).toBeUndefined()
    expect(s.clubs[STYLES]).toBeUndefined()
    expect(Object.values(s.evidence).filter((e) => e.caseId === HOUND)).toHaveLength(houndCount)
    refsAreClean(s)
  })
})

describe('case isolation', () => {
  it('keeps chapter progress and evidence separate', () => {
    let s = buildSeed()
    s = ops.setCurrentChapter(s, STYLES, 2)
    expect(s.cases[STYLES]?.currentChapter).toBe(2)
    expect(s.cases[HOUND]?.currentChapter).toBe(4)
    s = ops.addEvidence(s, { caseId: HOUND, chapter: 4, body: 'Hound only' }, 'hx')
    expect(
      Object.values(s.evidence)
        .filter((e) => e.caseId === STYLES)
        .map((e) => e.id),
    ).not.toContain('hx')
  })

  it('clamps chapters to the book', () => {
    let s = buildSeed()
    s = ops.setCurrentChapter(s, STYLES, 99)
    expect(s.cases[STYLES]?.currentChapter).toBe(13)
    s = ops.setCurrentChapter(s, STYLES, -3)
    expect(s.cases[STYLES]?.currentChapter).toBe(1)
  })
})

describe('board', () => {
  it('does not duplicate a card already on the board', () => {
    let s = buildSeed()
    const count = Object.keys(s.boardNodes).length
    s = ops.addBoardNode(s, STYLES, { type: 'character', id: 's-alfred' }, 5, 5)
    expect(Object.keys(s.boardNodes)).toHaveLength(count)
    expect(s.boardNodes['s-n-alfred']).toMatchObject({ x: 5, y: 5 })
  })

  it('refuses self-threads and threads to missing cards', () => {
    const s = buildSeed()
    expect(
      ops.addConnection(
        s,
        { caseId: STYLES, sourceNodeId: 's-n-alfred', targetNodeId: 's-n-alfred' },
        'x',
      ).connections.x,
    ).toBeUndefined()
    expect(
      ops.addConnection(
        s,
        { caseId: STYLES, sourceNodeId: 's-n-alfred', targetNodeId: 'gone' },
        'x',
      ).connections.x,
    ).toBeUndefined()
  })

  it('removing a card from the board drops its threads but keeps the clue', () => {
    const s = ops.removeBoardNode(buildSeed(), 's-n-e35')
    expect(s.connections['s-c2']).toBeUndefined()
    expect(s.evidence['s-e35']).toBeDefined()
  })
})

describe('lineup', () => {
  it('reorders and snapshots the current chapter', () => {
    let s = buildSeed()
    s = ops.reorderLineup(s, STYLES, ['s-evelyn', 's-alfred', 's-bauerstein', 's-mary', 's-john'])
    expect(s.lineups[STYLES]?.rankedSuspectIds.slice(0, 2)).toEqual(['s-evelyn', 's-alfred'])
    expect(s.lineups[STYLES]?.history.find((h) => h.chapter === 6)?.rankedSuspectIds[0]).toBe(
      's-evelyn',
    )
  })

  it('follows the cast: new suspects join, demoted ones leave', () => {
    let s = buildSeed()
    s = ops.addCharacter(
      s,
      {
        caseId: STYLES,
        name: 'Mr Wells',
        trait: 'the family solicitor',
        role: 'suspect',
        firstChapter: 5,
      },
      'wells',
    )
    expect(s.lineups[STYLES]?.rankedSuspectIds).toContain('wells')
    s = ops.updateCharacter(s, 'wells', { role: 'witness' })
    expect(s.lineups[STYLES]?.rankedSuspectIds).not.toContain('wells')
  })
})

describe('club sharing', () => {
  it('shares the lineup locked at the current chapter', () => {
    const s = ops.shareLineup(buildSeed(), STYLES)
    expect(s.clubs[STYLES]?.myShare?.chapter).toBe(6)
    expect(s.clubs[STYLES]?.myShare?.rankedSuspectIds[0]).toBe('s-alfred')
  })
})
