// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Demo case 2: Arthur Conan Doyle, The Hound of the Baskervilles (1902, public domain).
// Lighter and earlier in the book (Chapter 4 of 15). It exists to show that each case keeps
// its own progress. Reader's own words only; checked against chapters 1–4.
import type { BoardNode, Case, Character, Connection, Evidence, Lineup, Theory } from '../types'

export const HOUND = 'hound'

const T0 = Date.UTC(2026, 10, 20, 20, 0)
const at = (n: number) => T0 + n * 60_000

export const houndCase: Case = {
  id: HOUND,
  title: 'The Hound of the Baskervilles',
  author: 'Arthur Conan Doyle',
  chapterLabel: 'Chapter',
  totalChapters: 15,
  currentChapter: 4,
  boardBackground: 'ivory',
  boardPattern: 'dotted',
  threadColour: 'ink',
  createdAt: T0,
  lastOpenedAt: at(60 * 24 * 1), // before Styles, so Styles is the current case
  medium: 'book',
  mysteryType: 'supernatural',
  timelineRange: { start: 19 * 60, end: 23 * 60 },
  bookSource: { kind: 'bundled', bookId: 'hound' },
  bookPosition: { chapter: 4, page: 0 },
}

const c = (
  id: string,
  name: string,
  trait: string,
  role: Character['role'],
  notes: string,
  firstChapter: number,
  relationships: Character['relationships'] = [],
): Character => ({ id, caseId: HOUND, name, trait, role, notes, firstChapter, relationships })

export const houndCharacters: Character[] = [
  c(
    'h-charles',
    'Sir Charles Baskerville',
    'the late baronet',
    'victim',
    'Died on his nightly walk down the yew alley.',
    2,
  ),
  c(
    'h-henry',
    'Sir Henry Baskerville',
    'the heir from Canada',
    'other',
    'Next in line for Baskerville Hall. Just arrived in London.',
    2,
    [{ toId: 'h-charles', label: 'nephew of' }],
  ),
  c(
    'h-mortimer',
    'Dr James Mortimer',
    'the country doctor with the walking stick',
    'witness',
    "Sir Charles's doctor and friend. Brought the family legend to Holmes.",
    1,
    [{ toId: 'h-charles', label: 'doctor to' }],
  ),
  c(
    'h-barrymore',
    'Barrymore',
    'the butler who found the body',
    'suspect',
    'Has run Baskerville Hall for years.',
    2,
    [{ toId: 'h-charles', label: 'butler to' }],
  ),
  c(
    'h-bearded',
    'Unknown man',
    'the bearded man in the cab',
    'suspect',
    'Black beard. Shadowed Sir Henry through London.',
    4,
  ),
  c(
    'h-holmes',
    'Sherlock Holmes',
    'the detective',
    'other',
    'Watson tells the story, so we only see what Holmes chooses to share.',
    1,
  ),
]

let order = 0
const e = (
  seed: Omit<
    Evidence,
    | 'caseId'
    | 'createdAt'
    | 'updatedAt'
    | 'verification'
    | 'observations'
    | 'narratorFlag'
    | 'characterIds'
    | 'kind'
  > &
    Partial<Evidence>,
): Evidence => {
  order += 1
  const created = at(order * 60)
  return {
    kind: 'text',
    narratorFlag: false,
    characterIds: [],
    verification: 'unverified',
    observations: [],
    ...seed,
    caseId: HOUND,
    createdAt: created,
    updatedAt: created,
  }
}

export const houndEvidence: Evidence[] = [
  e({
    id: 'h-e01',
    chapter: 1,
    category: 'fact',
    body: 'Our visitor left a walking stick engraved to James Mortimer from his friends of the C.C.H.',
    characterIds: ['h-mortimer'],
  }),
  e({
    id: 'h-e02',
    chapter: 1,
    category: 'testimony',
    saidBy: 'h-holmes',
    narratorFlag: true,
    body: 'Holmes reads the stick: a young country doctor, once at Charing Cross Hospital, who owns a dog.',
    characterIds: ['h-holmes', 'h-mortimer'],
  }),
  e({
    id: 'h-e03',
    chapter: 2,
    category: 'testimony',
    saidBy: 'h-mortimer',
    body: 'Mortimer reads out an old family legend about a hellish hound that hunts the Baskervilles.',
    characterIds: ['h-mortimer', 'h-charles'],
  }),
  e({
    id: 'h-e04',
    chapter: 2,
    category: 'fact',
    verification: 'verified',
    body: 'Sir Charles was found dead at the end of the yew alley. No sign of violence, but his face was twisted.',
    characterIds: ['h-charles', 'h-barrymore'],
    location: 'the yew alley',
  }),
  e({
    id: 'h-e05',
    chapter: 2,
    category: 'testimony',
    saidBy: 'h-barrymore',
    body: 'Barrymore says the footprints changed partway down the alley, as if Sir Charles went on his toes.',
    characterIds: ['h-barrymore', 'h-charles'],
    location: 'the yew alley',
  }),
  e({
    id: 'h-e06',
    chapter: 2,
    category: 'testimony',
    saidBy: 'h-mortimer',
    body: 'Mortimer saw the footprints of an enormous hound near the body, and kept it out of the inquest.',
    characterIds: ['h-mortimer', 'h-charles'],
    location: 'the yew alley',
  }),
  e({
    id: 'h-e07',
    chapter: 3,
    category: 'conjecture',
    body: 'Why would a man with a weak heart stand waiting at the moor gate? Who was he waiting for?',
    characterIds: ['h-charles'],
  }),
  e({
    id: 'h-e08',
    chapter: 4,
    category: 'fact',
    verification: 'verified',
    body: 'Sir Henry got an anonymous note at his hotel, made of words cut from a newspaper, warning him off the moor. Only the word moor was written by hand.',
    characterIds: ['h-henry'],
    location: 'the Northumberland Hotel',
  }),
  e({
    id: 'h-e09',
    chapter: 4,
    category: 'fact',
    body: "One of Sir Henry's new tan boots went missing from outside his hotel room.",
    characterIds: ['h-henry'],
    location: 'the Northumberland Hotel',
  }),
  e({
    id: 'h-e10',
    chapter: 4,
    category: 'inbox',
    body: 'A man with a black beard in a cab was following Sir Henry down Regent Street. Holmes got the cab number.',
    characterIds: ['h-bearded', 'h-henry'],
    location: 'Regent Street',
  }),
  e({
    id: 'h-e11',
    chapter: 4,
    category: 'conjecture',
    body: 'Who knew Sir Henry would be staying at the Northumberland?',
    characterIds: ['h-henry'],
  }),
]

export const houndNodes: BoardNode[] = [
  { id: 'h-n-henry', caseId: HOUND, ref: { type: 'character', id: 'h-henry' }, x: 380, y: 200 },
  { id: 'h-n-bearded', caseId: HOUND, ref: { type: 'character', id: 'h-bearded' }, x: 40, y: 60 },
  { id: 'h-n-e08', caseId: HOUND, ref: { type: 'evidence', id: 'h-e08' }, x: 60, y: 330 },
]

export const houndConnections: Connection[] = [
  {
    id: 'h-c1',
    caseId: HOUND,
    sourceNodeId: 'h-n-bearded',
    targetNodeId: 'h-n-henry',
    label: 'followed',
    certainty: 'confirmed',
    source: 'Chapter IV',
    storySays: '',
    interpretation: '',
  },
  {
    id: 'h-c2',
    caseId: HOUND,
    sourceNodeId: 'h-n-e08',
    targetNodeId: 'h-n-henry',
    label: 'warns',
    certainty: 'confirmed',
    source: 'Chapter IV',
    storySays: '',
    interpretation: 'Someone wants him kept away. Is that a threat or protection?',
  },
]

export const houndTheories: Theory[] = [
  {
    id: 'h-t1',
    caseId: HOUND,
    title: 'Unknown man, the bearded man in the cab',
    suspectId: 'h-bearded',
    confidence: 40,
    motive: {
      text: 'Wants Sir Henry away from Baskerville Hall.',
      evidenceIds: ['h-e08'],
      status: 'suspected',
    },
    means: { text: 'Unknown yet.', evidenceIds: [], status: 'suspected' },
    opportunity: {
      text: 'He is in London, watching Sir Henry.',
      evidenceIds: ['h-e10'],
      status: 'confirmed',
    },
    supportingEvidenceIds: ['h-e09'],
    argument:
      'Someone in London is shadowing Sir Henry and wants him off the moor. Whoever sent the note and took the boot is the same person.',
    createdAt: at(400),
  },
]

export const houndLineup: Lineup = {
  caseId: HOUND,
  rankedSuspectIds: ['h-bearded', 'h-barrymore'],
  history: [
    { chapter: 2, rankedSuspectIds: ['h-barrymore'] },
    { chapter: 4, rankedSuspectIds: ['h-bearded', 'h-barrymore'] },
  ],
  marginNotes: [],
}
