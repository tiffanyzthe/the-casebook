// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Demo case 1: Agatha Christie, The Mysterious Affair at Styles (1920, public domain in the US).
// The reader is at Chapter 6 (The Inquest). Every clue is a short note in the reader's own
// words, checked against chapters 1–6 of the text. Nothing here quotes the book or reveals
// anything past Chapter 6.
//
// Times are minutes from midnight at the start of Tuesday 17 July; values past 1440 are the
// small hours of the 18th.
import type {
  BoardNode,
  Case,
  Character,
  Club,
  Connection,
  Evidence,
  Highlight,
  Lineup,
  Theory,
} from '../types'

export const STYLES = 'styles'
export const PLAN_MEDIA_ID = 'seed-styles-floor-plan'

const T0 = Date.UTC(2026, 10, 2, 19, 0) // when the reader started the book (stable for tests)
const at = (n: number) => T0 + n * 60_000

export const stylesCase: Case = {
  id: STYLES,
  title: 'The Mysterious Affair at Styles',
  author: 'Agatha Christie',
  chapterLabel: 'Chapter',
  totalChapters: 13,
  currentChapter: 6,
  crimeWindow: {
    start: 1200,
    end: 1680,
    label: 'when the poison could have been given, my estimate from Ch. VI',
  },
  boardBackground: 'parchment',
  boardPattern: 'plain',
  threadColour: 'burgundy',
  createdAt: T0,
  lastOpenedAt: at(60 * 24 * 26), // most recently opened: the demo resumes here
  medium: 'book',
  mysteryType: 'whodunit',
  timelineTitle: 'The Night of the Murder',
  timelineRange: { start: 19 * 60, end: 23 * 60 },
  bookSource: { kind: 'bundled', bookId: 'styles' },
  bookPosition: { chapter: 6, page: 0 },
}

const c = (
  id: string,
  name: string,
  trait: string,
  role: Character['role'],
  notes: string,
  firstChapter: number,
  relationships: Character['relationships'] = [],
): Character => ({ id, caseId: STYLES, name, trait, role, notes, firstChapter, relationships })

export const stylesCharacters: Character[] = [
  c(
    's-emily',
    'Emily Inglethorp',
    'the wealthy stepmother',
    'victim',
    'Around seventy. Owns Styles for her lifetime and most of the money. Generous, but likes to be in charge.',
    1,
  ),
  c(
    's-alfred',
    'Alfred Inglethorp',
    'the much-younger husband',
    'suspect',
    'Huge black beard, pince-nez. Married Emily within months of turning up. Nobody in the family can stand him.',
    1,
    [{ toId: 's-emily', label: 'married to' }],
  ),
  c(
    's-evelyn',
    'Evelyn Howard',
    'the outspoken companion',
    'suspect',
    "Emily's companion and right hand for years. Walked out over Alfred in Ch. I, back after the death.",
    1,
    [
      { toId: 's-emily', label: 'companion to' },
      { toId: 's-alfred', label: "can't stand" },
    ],
  ),
  c(
    's-bauerstein',
    'Dr Bauerstein',
    'the bearded poisons expert',
    'suspect',
    'A toxicologist staying in the village. Turns up at odd moments.',
    1,
    [{ toId: 's-mary', label: 'often seen with' }],
  ),
  c(
    's-mary',
    'Mary Cavendish',
    "John's guarded wife",
    'suspect',
    'Works on the land, up at five. Hard to read.',
    1,
    [{ toId: 's-john', label: 'married to' }],
  ),
  c(
    's-john',
    'John Cavendish',
    'the elder stepson',
    'suspect',
    'Runs the estate like a country squire. Styles passes to him after Emily.',
    1,
    [{ toId: 's-emily', label: 'stepson of' }],
  ),
  c(
    's-lawrence',
    'Lawrence Cavendish',
    'the quiet younger stepson',
    'witness',
    'Trained as a doctor, gave it up for poetry. Woke Hastings on the night.',
    1,
    [
      { toId: 's-emily', label: 'stepson of' },
      { toId: 's-john', label: 'brother of' },
    ],
  ),
  c(
    's-cynthia',
    'Cynthia Murdoch',
    'the protégée in the dispensary',
    'witness',
    'An orphan Emily took in. Works with drugs at the Red Cross hospital in Tadminster.',
    1,
    [{ toId: 's-emily', label: 'taken in by' }],
  ),
  c(
    's-dorcas',
    'Dorcas',
    'the devoted parlourmaid',
    'witness',
    'Has been with Emily for years. Notices everything below stairs.',
    2,
    [{ toId: 's-emily', label: 'maid to' }],
  ),
  c(
    's-poirot',
    'Hercule Poirot',
    'the Belgian refugee detective',
    'other',
    "Hastings's old friend, lodging in the village thanks to Emily. The narrator's source for most of what we learn.",
    1,
  ),
]

type EvidenceSeed = Omit<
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
  Partial<
    Pick<Evidence, 'verification' | 'observations' | 'narratorFlag' | 'characterIds' | 'kind'>
  >

let order = 0
const e = (seed: EvidenceSeed): Evidence => {
  order += 1
  const created = at(order * 90)
  return {
    kind: 'text',
    narratorFlag: false,
    characterIds: [],
    verification: 'unverified',
    observations: [],
    ...seed,
    caseId: STYLES,
    createdAt: created,
    updatedAt: created,
  }
}

export const stylesEvidence: Evidence[] = [
  // Chapter 1
  e({
    id: 's-e03',
    chapter: 1,
    category: 'fact',
    body: "John's father left Styles to Emily for her lifetime, with most of his income. It goes to John after she dies.",
    characterIds: ['s-emily', 's-john'],
  }),
  e({
    id: 's-e04',
    chapter: 1,
    category: 'testimony',
    saidBy: 's-evelyn',
    body: "Evie walked out after a row with Emily about Alfred. She's sure he's only after the money.",
    characterIds: ['s-evelyn', 's-alfred', 's-emily'],
    location: 'Styles Court',
  }),
  e({
    id: 's-e05',
    chapter: 1,
    category: 'conjecture',
    body: 'Evie told Hastings to watch the husband. Was that a warning, or is she pointing us at him?',
    characterIds: ['s-evelyn', 's-alfred'],
  }),
  e({
    id: 's-e06',
    chapter: 1,
    category: 'testimony',
    narratorFlag: true,
    sourceNote: 'Hastings, the narrator',
    body: "Hastings thinks Mary is far too taken with Dr Bauerstein. He's jealous, so take it with salt.",
    characterIds: ['s-mary', 's-bauerstein'],
  }),
  // Chapter 2
  e({
    id: 's-e07',
    chapter: 2,
    category: 'fact',
    body: 'Cynthia works in the hospital dispensary in Tadminster, right next to the poisons cupboard.',
    characterIds: ['s-cynthia'],
    location: 'Tadminster hospital',
  }),
  e({
    id: 's-e09',
    chapter: 2,
    category: 'testimony',
    saidBy: 's-cynthia',
    sourceNote: 'heard it from Dorcas',
    body: 'Cynthia says Emily and Alfred had an awful row that afternoon. Second-hand: she got it from Dorcas.',
    characterIds: ['s-cynthia', 's-emily', 's-alfred'],
  }),
  e({
    id: 's-e10',
    chapter: 2,
    category: 'testimony',
    narratorFlag: true,
    sourceNote: 'Hastings, the narrator',
    body: 'Through the boudoir window Hastings heard Mary asking to see a paper Emily had. Emily refused, and Mary said she was shielding someone.',
    characterIds: ['s-mary', 's-emily'],
    location: 'the boudoir',
    time: { start: 1080, end: 1090 },
  }),
  e({
    id: 's-e11',
    chapter: 2,
    category: 'fact',
    body: 'Emily had Dorcas light a fire in her bedroom on a sweltering July day.',
    characterIds: ['s-emily', 's-dorcas'],
    location: 'her bedroom',
  }),
  e({
    id: 's-e12',
    chapter: 2,
    category: 'fact',
    verification: 'verified',
    body: "After supper Alfred poured Emily's coffee himself and carried it out of the room.",
    characterIds: ['s-alfred', 's-emily'],
    location: 'the drawing room',
    time: { start: 1215, end: 1215 },
  }),
  e({
    id: 's-e13',
    chapter: 2,
    category: 'inbox',
    body: 'Bauerstein turned up after supper soaked and muddy. Says he slipped into a pond going after a rare fern.',
    characterIds: ['s-bauerstein'],
    location: 'the drawing room',
    time: { start: 1230, end: 1320 },
  }),
  e({
    id: 's-e14',
    chapter: 2,
    category: 'fact',
    verification: 'verified',
    body: 'Hastings, John and Cynthia all saw Emily carry her coffee up to bed untouched. Cynthia took up her despatch case.',
    characterIds: ['s-emily'],
    location: 'her bedroom',
    time: { start: 1245, end: 1740 },
  }),
  e({
    id: 's-e15',
    chapter: 2,
    category: 'testimony',
    saidBy: 's-alfred',
    body: 'Alfred said he was walking to the village with Bauerstein to go over estate accounts with the agent, and took the latch-key.',
    characterIds: ['s-alfred'],
    location: 'the village',
    time: { start: 1320, end: 1740 },
  }),
  e({
    id: 's-e16',
    chapter: 2,
    category: 'fact',
    narratorFlag: true,
    body: 'Mary, Cynthia and Hastings sat by the open drawing-room window after supper. Hot, still night.',
    characterIds: ['s-mary', 's-cynthia'],
    location: 'the drawing room',
    time: { start: 1215, end: 1320 },
  }),
  // Chapter 3
  e({
    id: 's-e22',
    chapter: 3,
    category: 'inbox',
    kind: 'photo',
    mediaId: PLAN_MEDIA_ID,
    body: 'Photo of the first-floor plan at the start of Ch. III',
  }),
  e({
    id: 's-e17',
    chapter: 3,
    category: 'fact',
    verification: 'verified',
    body: 'Around dawn Emily had violent fits behind bolted doors. John had to break one in.',
    characterIds: ['s-emily', 's-john'],
    location: 'her bedroom',
    time: { start: 1710, end: 1740 },
  }),
  e({
    id: 's-e18',
    chapter: 3,
    category: 'fact',
    body: "Alfred's bed hadn't been slept in. He wasn't anywhere in the house.",
    characterIds: ['s-alfred'],
  }),
  e({
    id: 's-e19',
    chapter: 3,
    category: 'fact',
    verification: 'verified',
    body: "Emily's last words were her husband's name.",
    characterIds: ['s-emily', 's-alfred'],
  }),
  e({
    id: 's-e20',
    chapter: 3,
    category: 'testimony',
    saidBy: 's-bauerstein',
    body: 'Bauerstein says he just happened to be passing the lodge gates as the car went out for Dr Wilkins.',
    characterIds: ['s-bauerstein'],
    location: 'the lodge gates',
    time: { start: 1720, end: 1720 },
  }),
  e({
    id: 's-e21',
    chapter: 3,
    category: 'conjecture',
    body: 'What was Bauerstein doing outside the gates at five in the morning?',
    characterIds: ['s-bauerstein'],
  }),
  // Chapter 4
  e({
    id: 's-e23',
    chapter: 4,
    category: 'fact',
    body: "In Emily's room: the coffee cup ground to powder, the purple despatch case with a key in the lock, a damp coffee stain by the window.",
    characterIds: ['s-emily'],
    location: 'her bedroom',
  }),
  e({
    id: 's-e26',
    chapter: 4,
    category: 'fact',
    body: 'A scrap of a burnt will in the bedroom grate.',
    characterIds: ['s-emily'],
    location: 'her bedroom',
  }),
  e({
    id: 's-e27',
    chapter: 4,
    category: 'testimony',
    saidBy: 's-dorcas',
    body: 'Dorcas heard Emily and Alfred quarrelling in the boudoir at about four, maybe a bit later.',
    characterIds: ['s-dorcas', 's-emily', 's-alfred'],
    location: 'the boudoir',
    time: { start: 960, end: 990 },
  }),
  e({
    id: 's-e29',
    chapter: 4,
    category: 'testimony',
    saidBy: 's-dorcas',
    body: "Emily's cocoa tray sat on the table in the left wing from about a quarter past seven until eight.",
    characterIds: ['s-dorcas'],
    location: 'the left wing',
    time: { start: 1155, end: 1200 },
  }),
  e({
    id: 's-e30',
    chapter: 4,
    category: 'conjecture',
    body: 'Poirot keeps coming back to the cocoa. Was the poison in the cocoa, not the coffee?',
    characterIds: ['s-poirot'],
  }),
  // Chapter 5
  e({
    id: 's-e31',
    chapter: 5,
    category: 'testimony',
    sourceNote: 'Manning, the gardener',
    body: 'The gardener says Emily had him and another gardener witness a new will just after four. She put it in the purple box.',
    characterIds: ['s-emily'],
    location: 'the boudoir',
    time: { start: 975, end: 975 },
  }),
  e({
    id: 's-e32',
    chapter: 5,
    category: 'fact',
    verification: 'verified',
    body: 'The post-mortem says strychnine.',
    characterIds: ['s-emily'],
  }),
  e({
    id: 's-e34',
    chapter: 5,
    category: 'inbox',
    body: "Poirot says Alfred mustn't be arrested yet. Does he know something that clears him?",
    characterIds: ['s-poirot', 's-alfred'],
  }),
  // Chapter 6
  e({
    id: 's-e35',
    chapter: 6,
    category: 'testimony',
    sourceNote: "Albert Mace, the chemist's assistant",
    body: "The chemist's assistant says he sold Alfred strychnine on the Monday evening, supposedly for a dog. The poison register has Alfred's signature.",
    characterIds: ['s-alfred'],
    location: "the chemist's shop",
  }),
  e({
    id: 's-e36',
    chapter: 6,
    category: 'testimony',
    saidBy: 's-alfred',
    body: "Alfred denies buying it and won't say where he was on Monday evening. Out walking, alone, he says.",
    characterIds: ['s-alfred'],
  }),
  e({
    id: 's-e37',
    chapter: 6,
    category: 'testimony',
    saidBy: 's-alfred',
    body: 'Alfred says there was no quarrel at all: he was away from the house the whole afternoon.',
    characterIds: ['s-alfred'],
    location: 'away from the house',
    time: { start: 840, end: 1110 },
  }),
  e({
    id: 's-e38',
    chapter: 6,
    category: 'testimony',
    saidBy: 's-mary',
    body: 'Mary says she was reading on the bench right outside the open boudoir window that afternoon.',
    characterIds: ['s-mary'],
    location: 'the bench outside the boudoir',
    time: { start: 960, end: 1000 },
  }),
  e({
    id: 's-e39',
    chapter: 6,
    category: 'fact',
    body: 'The London specialist says strychnine symptoms show one to two hours after it is swallowed.',
    characterIds: [],
  }),
  e({
    id: 's-e40',
    chapter: 6,
    category: 'conjecture',
    body: 'If symptoms start within two hours, coffee at eight is too early for fits at dawn. Unless something slowed it down?',
  }),
  e({
    id: 's-e42',
    chapter: 6,
    category: 'testimony',
    saidBy: 's-alfred',
    body: 'Alfred says Emily may have mistaken Bauerstein for him in the dim light: same height, both bearded.',
    characterIds: ['s-alfred', 's-bauerstein', 's-emily'],
  }),
  e({
    id: 's-e43',
    chapter: 6,
    category: 'inbox',
    body: 'Verdict: wilful murder by person or persons unknown. Two Scotland Yard men were watching.',
  }),
]

const n = (
  id: string,
  type: BoardNode['ref']['type'],
  refId: string,
  x: number,
  y: number,
): BoardNode => ({
  id,
  caseId: STYLES,
  ref: { type, id: refId },
  x,
  y,
})

export const stylesNodes: BoardNode[] = [
  n('s-n-alfred', 'character', 's-alfred', 300, 230),
  n('s-n-emily', 'character', 's-emily', 640, 30),
  n('s-n-evelyn', 'character', 's-evelyn', 20, 40),
  n('s-n-bauerstein', 'character', 's-bauerstein', 40, 430),
  n('s-n-e12', 'evidence', 's-e12', 640, 210),
  n('s-n-e35', 'evidence', 's-e35', 600, 400),
  n('s-n-e26', 'evidence', 's-e26', 950, 120),
  n('s-n-e19', 'evidence', 's-e19', 330, 20),
]

const k = (
  id: string,
  sourceNodeId: string,
  targetNodeId: string,
  label: string,
  certainty: Connection['certainty'],
  extra: Partial<Pick<Connection, 'source' | 'storySays' | 'interpretation'>> = {},
): Connection => ({
  id,
  caseId: STYLES,
  sourceNodeId,
  targetNodeId,
  label,
  certainty,
  source: '',
  storySays: '',
  interpretation: '',
  ...extra,
})

export const stylesConnections: Connection[] = [
  k('s-c1', 's-n-alfred', 's-n-e12', 'poured', 'confirmed', {
    source: 'Chapter II, after supper',
    storySays: 'Alfred poured the coffee and left the room carrying it.',
  }),
  k('s-c2', 's-n-alfred', 's-n-e35', 'bought?', 'suspected', {
    source: "Chapter VI, the chemist's assistant",
    storySays: 'The poison register has his signature; he denies it.',
    interpretation: 'Why refuse an alibi if he was innocent?',
  }),
  k('s-c3', 's-n-evelyn', 's-n-alfred', 'accuses', 'testimony', {
    source: 'Chapter I, as Evie left',
  }),
  k('s-c4', 's-n-emily', 's-n-e26', 'burnt?', 'suspected', {
    interpretation: 'The fire in July only makes sense if she wanted something gone.',
  }),
  k('s-c5', 's-n-e19', 's-n-alfred', 'names', 'confirmed', { source: 'Chapter III' }),
  k('s-c6', 's-n-bauerstein', 's-n-alfred', 'looks like', 'suspected', {
    source: 'Chapter VI, the inquest',
    interpretation: 'Alfred raised this himself. Convenient.',
  }),
]

export const stylesTheories: Theory[] = [
  {
    id: 's-t1',
    caseId: STYLES,
    title: 'Alfred Inglethorp, the much-younger husband',
    suspectId: 's-alfred',
    confidence: 55,
    motive: {
      text: "Married her for the money, by everyone's account.",
      evidenceIds: ['s-e04'],
      status: 'suspected',
    },
    means: {
      text: 'The strychnine sale in the poison register.',
      evidenceIds: ['s-e35'],
      status: 'suspected',
    },
    opportunity: {
      text: 'Poured her coffee himself, then was out of the house all night.',
      evidenceIds: ['s-e12', 's-e15'],
      status: 'confirmed',
    },
    supportingEvidenceIds: ['s-e19', 's-e36', 's-e18', 's-e27', 's-e09', 's-e37'],
    argument:
      'Alfred married Emily for her money. After their quarrel he bought strychnine, poured her coffee himself, and made sure he was out all night. His denials at the inquest convince nobody.',
    createdAt: at(60 * 24 * 10),
  },
  {
    id: 's-t2',
    caseId: STYLES,
    title: 'Dr Bauerstein, the bearded poisons expert',
    suspectId: 's-bauerstein',
    confidence: 25,
    motive: {
      text: 'Unknown so far. Something to do with Mary?',
      evidenceIds: [],
      status: 'suspected',
    },
    means: {
      text: 'He is a toxicologist: nobody nearby knows poisons better.',
      evidenceIds: [],
      status: 'suspected',
    },
    opportunity: {
      text: 'In the house that evening, uninvited, and outside the gates at dawn.',
      evidenceIds: ['s-e13', 's-e20'],
      status: 'confirmed',
    },
    supportingEvidenceIds: ['s-e42'],
    argument:
      'Bauerstein came to the house the evening she was poisoned, looked enough like Alfred to be mistaken for him, and was conveniently close by when she was dying.',
    createdAt: at(60 * 24 * 12),
  },
]

export const stylesLineup: Lineup = {
  caseId: STYLES,
  rankedSuspectIds: ['s-alfred', 's-evelyn', 's-bauerstein', 's-mary', 's-john'],
  history: [
    { chapter: 1, rankedSuspectIds: ['s-alfred', 's-john', 's-mary', 's-bauerstein', 's-evelyn'] },
    { chapter: 3, rankedSuspectIds: ['s-alfred', 's-bauerstein', 's-mary', 's-john', 's-evelyn'] },
    { chapter: 5, rankedSuspectIds: ['s-alfred', 's-bauerstein', 's-evelyn', 's-mary', 's-john'] },
    { chapter: 6, rankedSuspectIds: ['s-alfred', 's-evelyn', 's-bauerstein', 's-mary', 's-john'] },
  ],
  marginNotes: [],
}

// Marks in Chapter VI of the bundled text (paragraph index + character offsets).
export const stylesHighlights: Highlight[] = [
  {
    id: 's-h1',
    caseId: STYLES,
    chapter: 6,
    paragraph: 27,
    start: 64,
    end: 134,
    kind: 'fact',
    evidenceId: 's-e39',
    createdAt: at(30000),
  },
  {
    id: 's-h2',
    caseId: STYLES,
    chapter: 6,
    paragraph: 122,
    start: 10,
    end: 27,
    kind: 'testimony',
    evidenceId: 's-e35',
    createdAt: at(30010),
  },
  {
    id: 's-h3',
    caseId: STYLES,
    chapter: 6,
    paragraph: 172,
    start: 146,
    end: 195,
    kind: 'hunch',
    note: 'Away all afternoon, but Dorcas heard his voice at four. Who saw him?',
    createdAt: at(30020),
  },
]

export const stylesClub: Club = {
  caseId: STYLES,
  name: 'Thursday Mystery Club',
  nextMeeting: { weekday: 'Thursday', chapter: 8 },
  members: [
    {
      id: 'm-priya',
      name: 'Priya',
      readTo: 6,
      rankedSuspectIds: ['s-evelyn', 's-alfred', 's-mary', 's-bauerstein', 's-john'],
      sharedAt: at(60 * 24 * 19),
    },
    {
      id: 'm-ben',
      name: 'Ben',
      readTo: 5,
      rankedSuspectIds: ['s-bauerstein', 's-alfred', 's-john', 's-mary', 's-evelyn'],
      sharedAt: at(60 * 24 * 17),
    },
    {
      id: 'm-sofia',
      name: 'Sofía',
      readTo: 8,
      rankedSuspectIds: ['s-john', 's-alfred', 's-mary', 's-evelyn', 's-bauerstein'],
      sharedAt: at(60 * 24 * 21),
    },
  ],
}
