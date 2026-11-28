// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The one data model every view reads from. Keep changes additive: new fields need a default in
// `normalizeState` (persist migrate) and a bump of STORE_VERSION in store.ts.

export type ChapterLabel = 'Chapter' | 'Episode'
export type Medium = 'book' | 'tv' | 'game' | 'podcast' | 'real'
export type MysteryType =
  | 'whodunit'
  | 'disappearance'
  | 'heist'
  | 'locked-room'
  | 'conspiracy'
  | 'cold-case'
  | 'supernatural'
  | 'puzzle-hunt'
  | 'other'

export type PaperId = 'ivory' | 'parchment' | 'kraft' | 'cork' | 'slate'
export type PatternId = 'plain' | 'ruled' | 'squared' | 'dotted'
export type ThreadColourId = 'burgundy' | 'ink' | 'forest'

/** Minutes from midnight at the start of the case's "day of" (may exceed 1440 past midnight). */
export interface TimeRange {
  start: number
  end: number
}

export type BookSource =
  | { kind: 'bundled'; bookId: 'styles' | 'hound' }
  | { kind: 'upload'; mediaId: string; fileName: string }
  | null

export interface Case {
  id: string
  title: string
  author: string
  chapterLabel: ChapterLabel
  totalChapters: number
  currentChapter: number
  crimeWindow?: TimeRange & { label: string }
  boardBackground: PaperId
  createdAt: number
  // additive (v1)
  medium: Medium
  mysteryType: MysteryType
  lastOpenedAt: number
  timelineTitle?: string
  timelineRange: TimeRange
  boardPattern: PatternId
  threadColour: ThreadColourId
  bookSource: BookSource
  /** Where the reader left off in The Book: chapter + page index within it. */
  bookPosition?: { chapter: number; page: number }
}

export type Role = 'suspect' | 'witness' | 'victim' | 'other'

export interface Relationship {
  toId: string
  label: string
}

export interface Character {
  id: string
  caseId: string
  trait: string
  name: string
  role: Role
  relationships: Relationship[]
  notes: string
  firstChapter: number
}

export type EvidenceKind = 'text' | 'photo' | 'voice'
export type Category = 'inbox' | 'fact' | 'testimony' | 'conjecture'
export type Verification = 'unverified' | 'verified'

export interface Observation {
  id: string
  text: string
  chapter: number
  createdAt: number
}

export interface Evidence {
  id: string
  caseId: string
  kind: EvidenceKind
  body: string
  mediaId?: string
  chapter: number
  category: Category
  saidBy?: string
  narratorFlag: boolean
  characterIds: string[]
  location?: string
  time?: TimeRange
  createdAt: number
  updatedAt: number
  // additive (v1)
  verification: Verification
  observations: Observation[]
  page?: number
  /** Free-text source when the speaker isn't in the cast (e.g. "the chemist's assistant"). */
  sourceNote?: string
}

export interface BoardNode {
  id: string
  caseId: string
  ref: { type: 'evidence' | 'character'; id: string }
  x: number
  y: number
}

export type Certainty = 'confirmed' | 'suspected' | 'testimony'

export interface Connection {
  id: string
  caseId: string
  sourceNodeId: string
  targetNodeId: string
  label: string
  certainty: Certainty
  // additive (v1): fields from the thread pop-up (frames 04b/04c)
  source: string
  storySays: string
  interpretation: string
}

export type SlotStatus = 'confirmed' | 'suspected'
export interface TheorySlot {
  text: string
  evidenceIds: string[]
  status: SlotStatus
}

export interface Theory {
  id: string
  caseId: string
  title: string
  suspectId: string
  confidence: number
  motive: TheorySlot
  means: TheorySlot
  opportunity: TheorySlot
  supportingEvidenceIds: string[]
  argument: string
  createdAt: number
}

export interface MarginNote {
  id: string
  suspectId: string
  chapter: number
  text: string
  createdAt: number
}

export interface Lineup {
  caseId: string
  rankedSuspectIds: string[]
  history: { chapter: number; rankedSuspectIds: string[] }[]
  // additive (v1): devil's advocate answers
  marginNotes: MarginNote[]
}

export type HighlightKind = 'fact' | 'testimony' | 'hunch'
export interface Highlight {
  id: string
  caseId: string
  chapter: number
  /** Paragraph index within the chapter, and character offsets within that paragraph. */
  paragraph: number
  start: number
  end: number
  kind: HighlightKind
  note?: string
  evidenceId?: string
  createdAt: number
}

export interface ClubMember {
  id: string
  name: string
  readTo: number
  rankedSuspectIds: string[]
  sharedAt: number
}

export interface Club {
  caseId: string
  name: string
  nextMeeting: { weekday: string; chapter: number }
  members: ClubMember[]
  myShare?: { chapter: number; rankedSuspectIds: string[]; sharedAt: number }
}

export interface Settings {
  defaultPaper?: PaperId
  defaultPattern?: PatternId
  defaultThreadColour?: ThreadColourId
  boardHintDismissed: boolean
}

/** Everything that is persisted. */
export interface CaseData {
  cases: Record<string, Case>
  characters: Record<string, Character>
  evidence: Record<string, Evidence>
  boardNodes: Record<string, BoardNode>
  connections: Record<string, Connection>
  theories: Record<string, Theory>
  lineups: Record<string, Lineup>
  highlights: Record<string, Highlight>
  clubs: Record<string, Club>
  settings: Settings
}
