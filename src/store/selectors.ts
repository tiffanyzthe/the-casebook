// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Read-side helpers. Every function takes ids first and returns a selector over the state, so
// views can use them with `useStore(useShallow(selectX(...)))`.
//
// SPOILER SAFETY: `selectVisibleEvidence` is the ONLY place that decides which clues are visible
// up to a chapter. Recap and club sharing must go through it.
import { contains, overlaps } from '../lib/time'
import type { CaseData, Category, Character, Evidence, Theory } from './types'

const byChapterThenTime = (a: Evidence, b: Evidence) =>
  a.chapter - b.chapter || a.createdAt - b.createdAt

/** Clues from chapters 1…uptoChapter (inclusive), oldest chapter first. Never anything later. */
export const selectVisibleEvidence =
  (caseId: string, uptoChapter: number) =>
  (s: CaseData): Evidence[] =>
    Object.values(s.evidence)
      .filter((e) => e.caseId === caseId && e.chapter <= uptoChapter)
      .sort(byChapterThenTime)

export const selectCaseEvidence =
  (caseId: string) =>
  (s: CaseData): Evidence[] =>
    Object.values(s.evidence)
      .filter((e) => e.caseId === caseId)
      .sort(byChapterThenTime)

export const selectCaseCharacters =
  (caseId: string) =>
  (s: CaseData): Character[] =>
    Object.values(s.characters)
      .filter((c) => c.caseId === caseId)
      .sort((a, b) => a.firstChapter - b.firstChapter || a.name.localeCompare(b.name))

export const selectCaseTheories =
  (caseId: string) =>
  (s: CaseData): Theory[] =>
    Object.values(s.theories)
      .filter((t) => t.caseId === caseId)
      .sort((a, b) => a.createdAt - b.createdAt)

export const selectCaseNodes = (caseId: string) => (s: CaseData) =>
  Object.values(s.boardNodes).filter((n) => n.caseId === caseId)

export const selectCaseConnections = (caseId: string) => (s: CaseData) =>
  Object.values(s.connections).filter((c) => c.caseId === caseId)

/** Clues linked to a character: they said it, or they're named in it. */
export const selectEvidenceForCharacter =
  (characterId: string) =>
  (s: CaseData): Evidence[] =>
    Object.values(s.evidence)
      .filter((e) => e.saidBy === characterId || e.characterIds.includes(characterId))
      .sort(byChapterThenTime)

// ---------- timeline (derived; there is no timeline table) ----------

export type TimelineCertainty = 'story' | 'claim' | 'hunch'

export function certaintyOf(category: Category): TimelineCertainty {
  if (category === 'fact') return 'story'
  if (category === 'conjecture') return 'hunch'
  return 'claim'
}

export interface TimelineItem {
  evidence: Evidence
  /** Row the span sits on. A clue naming several people appears on each of their rows. */
  characterId: string | null
  start: number
  end: number
  certainty: TimelineCertainty
}

/** Builds new objects each call: use with useMemo over `evidence`, not with useShallow. */
export const selectTimelineItems =
  (caseId: string) =>
  (s: Pick<CaseData, 'evidence'>): TimelineItem[] => {
    const items: TimelineItem[] = []
    for (const e of Object.values(s.evidence)) {
      if (e.caseId !== caseId || !e.time) continue
      const rows = e.characterIds.length ? e.characterIds : e.saidBy ? [e.saidBy] : [null]
      for (const characterId of rows) {
        items.push({
          evidence: e,
          characterId,
          start: e.time.start,
          end: Math.max(e.time.end, e.time.start),
          certainty: certaintyOf(e.category),
        })
      }
    }
    return items.sort((a, b) => a.start - b.start)
  }

/** Clues that place someone at a given minute (spans that contain it, or moments within 15 min). */
export const selectEvidenceAt =
  (caseId: string, minute: number) =>
  (s: CaseData): Evidence[] =>
    Object.values(s.evidence)
      .filter((e) => {
        if (e.caseId !== caseId || !e.time) return false
        if (e.time.end > e.time.start) return contains(e.time, minute)
        return Math.abs(e.time.start - minute) <= 15
      })
      .sort((a, b) => (a.time?.start ?? 0) - (b.time?.start ?? 0))

/**
 * Accounts that place the same person somewhere else at an overlapping time. Shown as
 * "Does not agree with", never labelled a contradiction (R7): the reader decides.
 */
export const selectDoesNotAgreeWith =
  (evidenceId: string) =>
  (s: CaseData): Evidence[] => {
    const e = s.evidence[evidenceId]
    if (!e?.time || !e.location) return []
    const t = e.time
    return Object.values(s.evidence).filter(
      (o) =>
        o.id !== e.id &&
        o.caseId === e.caseId &&
        !!o.time &&
        !!o.location &&
        o.location.trim().toLowerCase() !== e.location?.trim().toLowerCase() &&
        o.characterIds.some((id) => e.characterIds.includes(id)) &&
        overlaps(o.time, t),
    )
  }

// ---------- theories ----------

export function citedBy(t: Theory): Set<string> {
  return new Set([
    ...t.supportingEvidenceIds,
    ...t.motive.evidenceIds,
    ...t.means.evidenceIds,
    ...t.opportunity.evidenceIds,
  ])
}

/**
 * "Leaves unexplained" (deterministic, no AI): clues the reader has filed as fact or testimony,
 * up to their current chapter, that either another theory relies on or that involve this
 * theory's suspect, and that this theory doesn't cite.
 */
export const selectUnexplained =
  (theoryId: string) =>
  (s: CaseData): Evidence[] => {
    const t = s.theories[theoryId]
    const c = t ? s.cases[t.caseId] : undefined
    if (!t || !c) return []
    const mine = citedBy(t)
    const others = new Set<string>()
    for (const o of Object.values(s.theories)) {
      if (o.caseId === t.caseId && o.id !== t.id) citedBy(o).forEach((id) => others.add(id))
    }
    return selectVisibleEvidence(
      t.caseId,
      c.currentChapter,
    )(s).filter(
      (e) =>
        (e.category === 'fact' || e.category === 'testimony') &&
        !mine.has(e.id) &&
        (others.has(e.id) || e.saidBy === t.suspectId || e.characterIds.includes(t.suspectId)),
    )
  }

export const selectCitedEvidence =
  (theoryId: string) =>
  (s: CaseData): Evidence[] => {
    const t = s.theories[theoryId]
    if (!t) return []
    return [...citedBy(t)]
      .map((id) => s.evidence[id])
      .filter((e): e is Evidence => !!e)
      .sort(byChapterThenTime)
  }

/** Lineup dots: filled when any theory about this suspect cites evidence in that slot. */
export function mmoStatus(s: Pick<CaseData, 'theories'>, caseId: string, suspectId: string) {
  const ts = Object.values(s.theories).filter(
    (t) => t.caseId === caseId && t.suspectId === suspectId,
  )
  return {
    motive: ts.some((t) => t.motive.evidenceIds.length > 0),
    means: ts.some((t) => t.means.evidenceIds.length > 0),
    opportunity: ts.some((t) => t.opportunity.evidenceIds.length > 0),
  }
}

/** The ranking as it stood at a chapter: the latest snapshot at or before it. */
export function lineupAt(s: CaseData, caseId: string, chapter: number): string[] {
  const l = s.lineups[caseId]
  if (!l) return []
  const past = l.history.filter((h) => h.chapter <= chapter)
  const last = past[past.length - 1]
  if (last) return last.rankedSuspectIds.filter((id) => s.characters[id])
  return l.rankedSuspectIds.filter((id) => s.characters[id])
}

/**
 * Your lineup as safe to show a club meeting held at `chapter`: the ranking as it stood then,
 * with nobody who first appears later. A slower reader can't learn of a later suspect from it.
 */
export function meetingLineup(s: CaseData, caseId: string, chapter: number): string[] {
  return lineupAt(s, caseId, chapter).filter(
    (id) => (s.characters[id]?.firstChapter ?? Infinity) <= chapter,
  )
}

/** A club member's lineup is visible only once your chapter has reached theirs. */
export function isUnlocked(readerChapter: number, memberReadTo: number): boolean {
  return readerChapter >= memberReadTo
}
