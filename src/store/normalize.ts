// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Fills in defaults for anything missing from persisted data. Used by the persist `migrate`,
// so older saved data (or a hand-edited localStorage) always comes back in the current shape.
import type {
  BoardNode,
  Case,
  CaseData,
  Character,
  Club,
  Connection,
  Evidence,
  Highlight,
  Lineup,
  Settings,
  Theory,
  TheorySlot,
} from './types'

type Loose = Record<string, unknown>

const isObj = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d)
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d)
const bool = (v: unknown, d = false): boolean => (typeof v === 'boolean' ? v : d)
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
const oneOf = <T extends string>(v: unknown, options: readonly T[], d: T): T =>
  typeof v === 'string' && (options as readonly string[]).includes(v) ? (v as T) : d
const range = (v: unknown): { start: number; end: number } | undefined =>
  isObj(v) && typeof v.start === 'number' && typeof v.end === 'number'
    ? { start: v.start, end: v.end }
    : undefined

function records<T>(v: unknown, fix: (x: Loose, key: string) => T | null): Record<string, T> {
  const out: Record<string, T> = {}
  if (!isObj(v)) return out
  for (const [k, raw] of Object.entries(v)) {
    if (!isObj(raw)) continue
    const fixed = fix(raw, k)
    if (fixed) out[k] = fixed
  }
  return out
}

export function normalizeCase(c: Loose, id: string): Case | null {
  const title = str(c.title)
  if (!title) return null
  const totalChapters = Math.max(1, Math.round(num(c.totalChapters, 1)))
  const cw = range(c.crimeWindow)
  const bookSource = isObj(c.bookSource)
    ? c.bookSource.kind === 'bundled' &&
      (c.bookSource.bookId === 'styles' || c.bookSource.bookId === 'hound')
      ? ({ kind: 'bundled', bookId: c.bookSource.bookId } as const)
      : c.bookSource.kind === 'upload' && typeof c.bookSource.mediaId === 'string'
        ? ({
            kind: 'upload',
            mediaId: c.bookSource.mediaId,
            fileName: str(c.bookSource.fileName, 'book.txt'),
          } as const)
        : null
    : null
  const pos = isObj(c.bookPosition)
    ? { chapter: num(c.bookPosition.chapter, 1), page: num(c.bookPosition.page, 0) }
    : undefined
  return {
    id: str(c.id, id),
    title,
    author: str(c.author),
    chapterLabel: oneOf(c.chapterLabel, ['Chapter', 'Episode'] as const, 'Chapter'),
    totalChapters,
    currentChapter: Math.min(totalChapters, Math.max(1, Math.round(num(c.currentChapter, 1)))),
    crimeWindow: cw
      ? {
          ...cw,
          label: str(
            isObj(c.crimeWindow) ? c.crimeWindow.label : '',
            'estimated time of the crime',
          ),
        }
      : undefined,
    boardBackground: oneOf(
      c.boardBackground,
      ['ivory', 'parchment', 'kraft', 'cork', 'slate'] as const,
      'parchment',
    ),
    createdAt: num(c.createdAt, Date.now()),
    medium: oneOf(c.medium, ['book', 'tv', 'game', 'podcast', 'real'] as const, 'book'),
    mysteryType: oneOf(
      c.mysteryType,
      [
        'whodunit',
        'disappearance',
        'heist',
        'locked-room',
        'conspiracy',
        'cold-case',
        'supernatural',
        'puzzle-hunt',
        'other',
      ] as const,
      'whodunit',
    ),
    lastOpenedAt: num(c.lastOpenedAt, num(c.createdAt, 0)),
    timelineTitle:
      typeof c.timelineTitle === 'string' && c.timelineTitle ? c.timelineTitle : undefined,
    timelineRange: range(c.timelineRange) ?? { start: 19 * 60, end: 23 * 60 },
    boardPattern: oneOf(c.boardPattern, ['plain', 'ruled', 'squared', 'dotted'] as const, 'plain'),
    threadColour: oneOf(c.threadColour, ['burgundy', 'ink', 'forest'] as const, 'burgundy'),
    bookSource,
    bookPosition: pos,
  }
}

function normalizeCharacter(c: Loose, id: string): Character | null {
  if (!str(c.caseId)) return null
  return {
    id: str(c.id, id),
    caseId: str(c.caseId),
    trait: str(c.trait),
    name: str(c.name),
    role: oneOf(c.role, ['suspect', 'witness', 'victim', 'other'] as const, 'other'),
    relationships: Array.isArray(c.relationships)
      ? c.relationships
          .filter(isObj)
          .map((r) => ({ toId: str(r.toId), label: str(r.label) }))
          .filter((r) => r.toId)
      : [],
    notes: str(c.notes),
    firstChapter: Math.max(1, Math.round(num(c.firstChapter, 1))),
  }
}

function normalizeEvidence(e: Loose, id: string): Evidence | null {
  if (!str(e.caseId)) return null
  const created = num(e.createdAt, Date.now())
  return {
    id: str(e.id, id),
    caseId: str(e.caseId),
    kind: oneOf(e.kind, ['text', 'photo', 'voice'] as const, 'text'),
    body: str(e.body),
    mediaId: typeof e.mediaId === 'string' ? e.mediaId : undefined,
    chapter: Math.max(1, Math.round(num(e.chapter, 1))),
    category: oneOf(e.category, ['inbox', 'fact', 'testimony', 'conjecture'] as const, 'inbox'),
    saidBy: typeof e.saidBy === 'string' && e.saidBy ? e.saidBy : undefined,
    narratorFlag: bool(e.narratorFlag),
    characterIds: strArr(e.characterIds),
    location: typeof e.location === 'string' && e.location ? e.location : undefined,
    time: range(e.time),
    createdAt: created,
    updatedAt: num(e.updatedAt, created),
    verification: oneOf(e.verification, ['unverified', 'verified'] as const, 'unverified'),
    observations: Array.isArray(e.observations)
      ? e.observations.filter(isObj).map((o) => ({
          id: str(o.id, `obs-${Math.random().toString(36).slice(2, 8)}`),
          text: str(o.text),
          chapter: num(o.chapter, 1),
          createdAt: num(o.createdAt, created),
        }))
      : [],
    page: typeof e.page === 'number' ? e.page : undefined,
    sourceNote: typeof e.sourceNote === 'string' && e.sourceNote ? e.sourceNote : undefined,
  }
}

function normalizeNode(n: Loose, id: string): BoardNode | null {
  if (!str(n.caseId) || !isObj(n.ref)) return null
  const type =
    n.ref.type === 'character' ? 'character' : n.ref.type === 'evidence' ? 'evidence' : null
  if (!type || !str(n.ref.id)) return null
  return {
    id: str(n.id, id),
    caseId: str(n.caseId),
    ref: { type, id: str(n.ref.id) },
    x: num(n.x, 0),
    y: num(n.y, 0),
  }
}

function normalizeConnection(c: Loose, id: string): Connection | null {
  if (!str(c.caseId) || !str(c.sourceNodeId) || !str(c.targetNodeId)) return null
  return {
    id: str(c.id, id),
    caseId: str(c.caseId),
    sourceNodeId: str(c.sourceNodeId),
    targetNodeId: str(c.targetNodeId),
    label: str(c.label),
    certainty: oneOf(c.certainty, ['confirmed', 'suspected', 'testimony'] as const, 'suspected'),
    source: str(c.source),
    storySays: str(c.storySays),
    interpretation: str(c.interpretation),
  }
}

function slot(v: unknown): TheorySlot {
  if (!isObj(v)) return { text: '', evidenceIds: [], status: 'suspected' }
  return {
    text: str(v.text),
    evidenceIds: strArr(v.evidenceIds),
    status: oneOf(v.status, ['confirmed', 'suspected'] as const, 'suspected'),
  }
}

function normalizeTheory(t: Loose, id: string): Theory | null {
  if (!str(t.caseId) || !str(t.suspectId)) return null
  return {
    id: str(t.id, id),
    caseId: str(t.caseId),
    title: str(t.title),
    suspectId: str(t.suspectId),
    confidence: Math.min(100, Math.max(0, Math.round(num(t.confidence, 50)))),
    motive: slot(t.motive),
    means: slot(t.means),
    opportunity: slot(t.opportunity),
    supportingEvidenceIds: strArr(t.supportingEvidenceIds),
    argument: str(t.argument),
    createdAt: num(t.createdAt, Date.now()),
  }
}

function normalizeLineup(l: Loose, key: string): Lineup {
  return {
    caseId: str(l.caseId, key),
    rankedSuspectIds: strArr(l.rankedSuspectIds),
    history: Array.isArray(l.history)
      ? l.history.filter(isObj).map((h) => ({
          chapter: num(h.chapter, 1),
          rankedSuspectIds: strArr(h.rankedSuspectIds),
        }))
      : [],
    marginNotes: Array.isArray(l.marginNotes)
      ? l.marginNotes.filter(isObj).map((m) => ({
          id: str(m.id, `mn-${Math.random().toString(36).slice(2, 8)}`),
          suspectId: str(m.suspectId),
          chapter: num(m.chapter, 1),
          text: str(m.text),
          createdAt: num(m.createdAt, 0),
        }))
      : [],
  }
}

function normalizeHighlight(h: Loose, id: string): Highlight | null {
  if (!str(h.caseId)) return null
  return {
    id: str(h.id, id),
    caseId: str(h.caseId),
    chapter: num(h.chapter, 1),
    paragraph: num(h.paragraph, 0),
    start: num(h.start, 0),
    end: num(h.end, 0),
    kind: oneOf(h.kind, ['fact', 'testimony', 'hunch'] as const, 'hunch'),
    note: typeof h.note === 'string' && h.note ? h.note : undefined,
    evidenceId: typeof h.evidenceId === 'string' ? h.evidenceId : undefined,
    createdAt: num(h.createdAt, 0),
  }
}

function normalizeClub(c: Loose, key: string): Club {
  const nm = isObj(c.nextMeeting) ? c.nextMeeting : {}
  const share = isObj(c.myShare) ? c.myShare : undefined
  return {
    caseId: str(c.caseId, key),
    name: str(c.name, 'Book club'),
    nextMeeting: { weekday: str(nm.weekday, 'Thursday'), chapter: num(nm.chapter, 1) },
    members: Array.isArray(c.members)
      ? c.members.filter(isObj).map((m) => ({
          id: str(m.id),
          name: str(m.name),
          readTo: num(m.readTo, 1),
          rankedSuspectIds: strArr(m.rankedSuspectIds),
          sharedAt: num(m.sharedAt, 0),
        }))
      : [],
    myShare: share
      ? {
          chapter: num(share.chapter, 1),
          rankedSuspectIds: strArr(share.rankedSuspectIds),
          sharedAt: num(share.sharedAt, 0),
        }
      : undefined,
  }
}

function normalizeSettings(s: unknown): Settings {
  const o = isObj(s) ? s : {}
  return {
    defaultPaper: o.defaultPaper
      ? oneOf(o.defaultPaper, ['ivory', 'parchment', 'kraft', 'cork', 'slate'] as const, 'ivory')
      : undefined,
    defaultPattern: o.defaultPattern
      ? oneOf(o.defaultPattern, ['plain', 'ruled', 'squared', 'dotted'] as const, 'plain')
      : undefined,
    defaultThreadColour: o.defaultThreadColour
      ? oneOf(o.defaultThreadColour, ['burgundy', 'ink', 'forest'] as const, 'burgundy')
      : undefined,
    boardHintDismissed: bool(o.boardHintDismissed),
  }
}

export function normalizeState(raw: unknown): CaseData {
  const s = isObj(raw) ? raw : {}
  return {
    cases: records(s.cases, normalizeCase),
    characters: records(s.characters, normalizeCharacter),
    evidence: records(s.evidence, normalizeEvidence),
    boardNodes: records(s.boardNodes, normalizeNode),
    connections: records(s.connections, normalizeConnection),
    theories: records(s.theories, normalizeTheory),
    lineups: records(s.lineups, normalizeLineup),
    highlights: records(s.highlights, normalizeHighlight),
    clubs: records(s.clubs, normalizeClub),
    settings: normalizeSettings(s.settings),
  }
}
