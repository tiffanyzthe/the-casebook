// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Pure state transitions. Each takes the current CaseData and returns the next one, so the
// cascades can be unit-tested without React or storage. The zustand store just calls these.
import { newId } from '../lib/ids'
import type {
  BoardNode,
  Case,
  CaseData,
  Category,
  Certainty,
  Character,
  Club,
  Connection,
  Evidence,
  Highlight,
  Lineup,
  Theory,
} from './types'

const now = () => Date.now()

function omit<T>(rec: Record<string, T>, keep: (v: T) => boolean): Record<string, T> {
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(rec)) if (keep(v)) out[k] = v
  return out
}

function mapValues<T>(rec: Record<string, T>, fn: (v: T) => T): Record<string, T> {
  const out: Record<string, T> = {}
  for (const [k, v] of Object.entries(rec)) out[k] = fn(v)
  return out
}

const without = (ids: string[], id: string) => ids.filter((x) => x !== id)

// ---------- lineup bookkeeping ----------

function emptyLineup(caseId: string): Lineup {
  return { caseId, rankedSuspectIds: [], history: [], marginNotes: [] }
}

/** Keep the lineup in step with the cast: every suspect appears exactly once, nobody else. */
export function syncLineup(s: CaseData, caseId: string): CaseData {
  const suspects = Object.values(s.characters)
    .filter((c) => c.caseId === caseId && c.role === 'suspect')
    .map((c) => c.id)
  const lineup = s.lineups[caseId] ?? emptyLineup(caseId)
  const kept = lineup.rankedSuspectIds.filter((id) => suspects.includes(id))
  const added = suspects.filter((id) => !kept.includes(id))
  const next = [...kept, ...added]
  if (s.lineups[caseId] && next.join() === lineup.rankedSuspectIds.join()) return s
  return { ...s, lineups: { ...s.lineups, [caseId]: { ...lineup, rankedSuspectIds: next } } }
}

function snapshot(lineup: Lineup, chapter: number): Lineup {
  const history = lineup.history.filter((h) => h.chapter !== chapter)
  history.push({ chapter, rankedSuspectIds: [...lineup.rankedSuspectIds] })
  history.sort((a, b) => a.chapter - b.chapter)
  return { ...lineup, history }
}

// ---------- cases ----------

export interface NewCaseInput {
  title: string
  author?: string
  medium: Case['medium']
  mysteryType: Case['mysteryType']
  chapterLabel: Case['chapterLabel']
  totalChapters: number
  currentChapter: number
}

export function createCase(s: CaseData, input: NewCaseInput, id = newId('case')): CaseData {
  const t = now()
  const total = Math.max(1, Math.round(input.totalChapters))
  const c: Case = {
    id,
    title: input.title.trim(),
    author: (input.author ?? '').trim(),
    chapterLabel: input.chapterLabel,
    totalChapters: total,
    currentChapter: Math.min(total, Math.max(1, Math.round(input.currentChapter))),
    boardBackground: s.settings.defaultPaper ?? 'ivory',
    boardPattern: s.settings.defaultPattern ?? 'plain',
    threadColour: s.settings.defaultThreadColour ?? 'burgundy',
    createdAt: t,
    lastOpenedAt: t,
    medium: input.medium,
    mysteryType: input.mysteryType,
    timelineRange: { start: 19 * 60, end: 23 * 60 },
    bookSource: null,
  }
  return {
    ...s,
    cases: { ...s.cases, [id]: c },
    lineups: { ...s.lineups, [id]: emptyLineup(id) },
  }
}

export function updateCase(s: CaseData, id: string, patch: Partial<Omit<Case, 'id'>>): CaseData {
  const c = s.cases[id]
  if (!c) return s
  const next = { ...c, ...patch }
  next.totalChapters = Math.max(1, Math.round(next.totalChapters))
  next.currentChapter = Math.min(next.totalChapters, Math.max(1, Math.round(next.currentChapter)))
  return { ...s, cases: { ...s.cases, [id]: next } }
}

export function setCurrentChapter(s: CaseData, caseId: string, chapter: number): CaseData {
  const c = s.cases[caseId]
  if (!c) return s
  const ch = Math.min(c.totalChapters, Math.max(1, Math.round(chapter)))
  let next = updateCase(s, caseId, { currentChapter: ch })
  next = syncLineup(next, caseId)
  const lineup = next.lineups[caseId]
  // Record where the ranking stood when the reader reached this chapter (if not already).
  if (lineup && !lineup.history.some((h) => h.chapter === ch)) {
    next = { ...next, lineups: { ...next.lineups, [caseId]: snapshot(lineup, ch) } }
  }
  return next
}

export function deleteCase(s: CaseData, caseId: string): CaseData {
  const keep = <T extends { caseId: string }>(v: T) => v.caseId !== caseId
  const { [caseId]: _c, ...cases } = s.cases
  const { [caseId]: _l, ...lineups } = s.lineups
  const { [caseId]: _k, ...clubs } = s.clubs
  return {
    ...s,
    cases,
    lineups,
    clubs,
    characters: omit(s.characters, keep),
    evidence: omit(s.evidence, keep),
    boardNodes: omit(s.boardNodes, keep),
    connections: omit(s.connections, keep),
    theories: omit(s.theories, keep),
    highlights: omit(s.highlights, keep),
  }
}

// ---------- characters ----------

export type NewCharacterInput = Omit<Character, 'id' | 'relationships' | 'notes'> &
  Partial<Pick<Character, 'relationships' | 'notes'>>

export function addCharacter(s: CaseData, input: NewCharacterInput, id = newId('chr')): CaseData {
  const c: Character = { relationships: [], notes: '', ...input, id }
  return syncLineup({ ...s, characters: { ...s.characters, [id]: c } }, c.caseId)
}

export function updateCharacter(
  s: CaseData,
  id: string,
  patch: Partial<Omit<Character, 'id' | 'caseId'>>,
): CaseData {
  const c = s.characters[id]
  if (!c) return s
  const next = {
    ...c,
    ...patch,
    relationships: (patch.relationships ?? c.relationships).filter((r) => r.toId !== id),
  }
  return syncLineup({ ...s, characters: { ...s.characters, [id]: next } }, c.caseId)
}

/** Removes board nodes (and their threads) that point at a given evidence or character. */
function removeNodesFor(s: CaseData, type: 'evidence' | 'character', refId: string): CaseData {
  const doomed = new Set(
    Object.values(s.boardNodes)
      .filter((n) => n.ref.type === type && n.ref.id === refId)
      .map((n) => n.id),
  )
  if (!doomed.size) return s
  return {
    ...s,
    boardNodes: omit(s.boardNodes, (n) => !doomed.has(n.id)),
    connections: omit(
      s.connections,
      (c) => !doomed.has(c.sourceNodeId) && !doomed.has(c.targetNodeId),
    ),
  }
}

export function deleteCharacter(s: CaseData, id: string): CaseData {
  const c = s.characters[id]
  if (!c) return s
  let next = removeNodesFor(s, 'character', id)
  const { [id]: _gone, ...characters } = next.characters
  next = {
    ...next,
    characters: mapValues(characters, (ch) =>
      ch.relationships.some((r) => r.toId === id)
        ? { ...ch, relationships: ch.relationships.filter((r) => r.toId !== id) }
        : ch,
    ),
    evidence: mapValues(next.evidence, (e) =>
      e.saidBy === id || e.characterIds.includes(id)
        ? {
            ...e,
            saidBy: e.saidBy === id ? undefined : e.saidBy,
            characterIds: without(e.characterIds, id),
          }
        : e,
    ),
    theories: omit(next.theories, (t) => t.suspectId !== id),
  }
  const lineup = next.lineups[c.caseId]
  if (lineup) {
    next = {
      ...next,
      lineups: {
        ...next.lineups,
        [c.caseId]: {
          ...lineup,
          rankedSuspectIds: without(lineup.rankedSuspectIds, id),
          history: lineup.history.map((h) => ({
            ...h,
            rankedSuspectIds: without(h.rankedSuspectIds, id),
          })),
          marginNotes: lineup.marginNotes.filter((m) => m.suspectId !== id),
        },
      },
    }
  }
  const club = next.clubs[c.caseId]
  if (club) {
    const cleaned: Club = {
      ...club,
      members: club.members.map((m) => ({
        ...m,
        rankedSuspectIds: without(m.rankedSuspectIds, id),
      })),
      myShare: club.myShare
        ? { ...club.myShare, rankedSuspectIds: without(club.myShare.rankedSuspectIds, id) }
        : undefined,
    }
    next = { ...next, clubs: { ...next.clubs, [c.caseId]: cleaned } }
  }
  return next
}

// ---------- evidence ----------

export type NewEvidenceInput = Pick<Evidence, 'caseId' | 'body' | 'chapter'> &
  Partial<Omit<Evidence, 'id' | 'caseId' | 'body' | 'chapter' | 'createdAt' | 'updatedAt'>>

export function addEvidence(s: CaseData, input: NewEvidenceInput, id = newId('ev')): CaseData {
  const t = now()
  const e: Evidence = {
    kind: 'text',
    category: 'inbox',
    narratorFlag: false,
    characterIds: [],
    verification: 'unverified',
    observations: [],
    ...input,
    id,
    createdAt: t,
    updatedAt: t,
  }
  if (e.saidBy && !e.characterIds.includes(e.saidBy)) e.characterIds = [...e.characterIds, e.saidBy]
  return { ...s, evidence: { ...s.evidence, [id]: e } }
}

export function updateEvidence(
  s: CaseData,
  id: string,
  patch: Partial<Omit<Evidence, 'id' | 'caseId' | 'createdAt'>>,
): CaseData {
  const e = s.evidence[id]
  if (!e) return s
  const next: Evidence = { ...e, ...patch, updatedAt: now() }
  if ('time' in patch && patch.time === undefined) delete next.time
  return { ...s, evidence: { ...s.evidence, [id]: next } }
}

export function moveEvidenceToCategory(s: CaseData, id: string, category: Category): CaseData {
  return updateEvidence(s, id, { category })
}

export function addObservation(
  s: CaseData,
  evidenceId: string,
  text: string,
  chapter: number,
): CaseData {
  const e = s.evidence[evidenceId]
  const body = text.trim()
  if (!e || !body) return s
  return updateEvidence(s, evidenceId, {
    observations: [...e.observations, { id: newId('obs'), text: body, chapter, createdAt: now() }],
  })
}

/** Removes the clue and every reference to it. Returns the media id to delete, if any. */
export function deleteEvidence(s: CaseData, id: string): CaseData {
  if (!s.evidence[id]) return s
  let next = removeNodesFor(s, 'evidence', id)
  const { [id]: _gone, ...evidence } = next.evidence
  const strip = (slot: Theory['motive']) =>
    slot.evidenceIds.includes(id) ? { ...slot, evidenceIds: without(slot.evidenceIds, id) } : slot
  next = {
    ...next,
    evidence,
    theories: mapValues(next.theories, (t) => ({
      ...t,
      supportingEvidenceIds: without(t.supportingEvidenceIds, id),
      motive: strip(t.motive),
      means: strip(t.means),
      opportunity: strip(t.opportunity),
    })),
    highlights: mapValues(next.highlights, (h) =>
      h.evidenceId === id ? { ...h, evidenceId: undefined } : h,
    ),
  }
  return next
}

// ---------- board ----------

export function addBoardNode(
  s: CaseData,
  caseId: string,
  ref: BoardNode['ref'],
  x: number,
  y: number,
  id = newId('node'),
): CaseData {
  const existing = Object.values(s.boardNodes).find(
    (n) => n.caseId === caseId && n.ref.type === ref.type && n.ref.id === ref.id,
  )
  if (existing)
    return { ...s, boardNodes: { ...s.boardNodes, [existing.id]: { ...existing, x, y } } }
  const exists = ref.type === 'evidence' ? s.evidence[ref.id] : s.characters[ref.id]
  if (!exists) return s
  return { ...s, boardNodes: { ...s.boardNodes, [id]: { id, caseId, ref, x, y } } }
}

export function moveBoardNodes(
  s: CaseData,
  positions: Record<string, { x: number; y: number }>,
): CaseData {
  const boardNodes = { ...s.boardNodes }
  for (const [id, p] of Object.entries(positions)) {
    const n = boardNodes[id]
    if (n) boardNodes[id] = { ...n, x: p.x, y: p.y }
  }
  return { ...s, boardNodes }
}

export function removeBoardNode(s: CaseData, nodeId: string): CaseData {
  if (!s.boardNodes[nodeId]) return s
  const { [nodeId]: _gone, ...boardNodes } = s.boardNodes
  return {
    ...s,
    boardNodes,
    connections: omit(s.connections, (c) => c.sourceNodeId !== nodeId && c.targetNodeId !== nodeId),
  }
}

export interface NewConnectionInput {
  caseId: string
  sourceNodeId: string
  targetNodeId: string
  label?: string
  certainty?: Certainty
  source?: string
  storySays?: string
  interpretation?: string
}

export function addConnection(
  s: CaseData,
  input: NewConnectionInput,
  id = newId('conn'),
): CaseData {
  if (input.sourceNodeId === input.targetNodeId) return s
  if (!s.boardNodes[input.sourceNodeId] || !s.boardNodes[input.targetNodeId]) return s
  const c: Connection = {
    label: '',
    certainty: 'suspected',
    source: '',
    storySays: '',
    interpretation: '',
    ...input,
    id,
  }
  return { ...s, connections: { ...s.connections, [id]: c } }
}

export function updateConnection(
  s: CaseData,
  id: string,
  patch: Partial<Omit<Connection, 'id' | 'caseId'>>,
): CaseData {
  const c = s.connections[id]
  if (!c) return s
  return { ...s, connections: { ...s.connections, [id]: { ...c, ...patch } } }
}

export function deleteConnection(s: CaseData, id: string): CaseData {
  if (!s.connections[id]) return s
  const { [id]: _gone, ...connections } = s.connections
  return { ...s, connections }
}

// ---------- theories ----------

export function addTheory(
  s: CaseData,
  caseId: string,
  suspectId: string,
  id = newId('thy'),
): CaseData {
  const suspect = s.characters[suspectId]
  if (!suspect) return s
  const t: Theory = {
    id,
    caseId,
    title: `${suspect.name}, ${suspect.trait}`,
    suspectId,
    confidence: 50,
    motive: { text: '', evidenceIds: [], status: 'suspected' },
    means: { text: '', evidenceIds: [], status: 'suspected' },
    opportunity: { text: '', evidenceIds: [], status: 'suspected' },
    supportingEvidenceIds: [],
    argument: '',
    createdAt: now(),
  }
  return { ...s, theories: { ...s.theories, [id]: t } }
}

export function updateTheory(
  s: CaseData,
  id: string,
  patch: Partial<Omit<Theory, 'id' | 'caseId'>>,
): CaseData {
  const t = s.theories[id]
  if (!t) return s
  const next = { ...t, ...patch }
  next.confidence = Math.min(100, Math.max(0, Math.round(next.confidence)))
  // A draft saved after one of its clues was deleted must not bring the reference back.
  const exists = (ids: string[]) => ids.filter((e) => !!s.evidence[e])
  next.supportingEvidenceIds = exists(next.supportingEvidenceIds)
  for (const k of ['motive', 'means', 'opportunity'] as const)
    next[k] = { ...next[k], evidenceIds: exists(next[k].evidenceIds) }
  return { ...s, theories: { ...s.theories, [id]: next } }
}

export function addSupportingEvidence(s: CaseData, theoryId: string, evidenceId: string): CaseData {
  const t = s.theories[theoryId]
  if (!t || !s.evidence[evidenceId] || t.supportingEvidenceIds.includes(evidenceId)) return s
  return updateTheory(s, theoryId, {
    supportingEvidenceIds: [...t.supportingEvidenceIds, evidenceId],
  })
}

export function deleteTheory(s: CaseData, id: string): CaseData {
  if (!s.theories[id]) return s
  const { [id]: _gone, ...theories } = s.theories
  return { ...s, theories }
}

// ---------- lineup ----------

export function reorderLineup(s: CaseData, caseId: string, rankedSuspectIds: string[]): CaseData {
  const c = s.cases[caseId]
  const synced = syncLineup(s, caseId)
  const lineup = synced.lineups[caseId]
  if (!c || !lineup) return s
  const valid = rankedSuspectIds.filter((id) => lineup.rankedSuspectIds.includes(id))
  const missing = lineup.rankedSuspectIds.filter((id) => !valid.includes(id))
  const next = snapshot({ ...lineup, rankedSuspectIds: [...valid, ...missing] }, c.currentChapter)
  return { ...synced, lineups: { ...synced.lineups, [caseId]: next } }
}

export function addMarginNote(
  s: CaseData,
  caseId: string,
  suspectId: string,
  text: string,
): CaseData {
  const c = s.cases[caseId]
  const lineup = s.lineups[caseId] ?? emptyLineup(caseId)
  const body = text.trim()
  if (!c || !body) return s
  const note = {
    id: newId('mn'),
    suspectId,
    chapter: c.currentChapter,
    text: body,
    createdAt: now(),
  }
  return {
    ...s,
    lineups: { ...s.lineups, [caseId]: { ...lineup, marginNotes: [...lineup.marginNotes, note] } },
  }
}

// ---------- highlights ----------

export type NewHighlightInput = Omit<Highlight, 'id' | 'createdAt'>

export function addHighlight(s: CaseData, input: NewHighlightInput, id = newId('hl')): CaseData {
  if (input.end <= input.start) return s
  return { ...s, highlights: { ...s.highlights, [id]: { ...input, id, createdAt: now() } } }
}

export function updateHighlight(
  s: CaseData,
  id: string,
  patch: Partial<Omit<Highlight, 'id' | 'caseId'>>,
): CaseData {
  const h = s.highlights[id]
  if (!h) return s
  return { ...s, highlights: { ...s.highlights, [id]: { ...h, ...patch } } }
}

export function deleteHighlight(s: CaseData, id: string): CaseData {
  if (!s.highlights[id]) return s
  const { [id]: _gone, ...highlights } = s.highlights
  return { ...s, highlights }
}

// ---------- club ----------

export function shareLineup(s: CaseData, caseId: string): CaseData {
  const c = s.cases[caseId]
  const club = s.clubs[caseId]
  const synced = syncLineup(s, caseId)
  const lineup = synced.lineups[caseId]
  if (!c || !club || !lineup) return s
  return {
    ...synced,
    clubs: {
      ...synced.clubs,
      [caseId]: {
        ...club,
        myShare: {
          chapter: c.currentChapter,
          rankedSuspectIds: [...lineup.rankedSuspectIds],
          sharedAt: now(),
        },
      },
    },
  }
}
