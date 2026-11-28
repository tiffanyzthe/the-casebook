// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The "Previously, in…" paragraphs. Built only from clues that passed the spoiler gate
// (selectVisibleEvidence), with a fixed template. No AI, no text the reader didn't write.
import { numberWord } from '../../lib/words'
import type { Character, Evidence } from '../../store/types'

function sentence(s: string): string {
  const t = s.trim()
  return /[.?!]$/.test(t) ? t : `${t}.`
}

export function recapProse(
  visible: Evidence[],
  people: Record<string, Character>,
  label: string,
  upto: number,
): string[] {
  const unit = label.toLowerCase()
  if (visible.length === 0) {
    return [
      `You haven’t noted anything up to ${unit} ${numberWord(upto)} yet. Clippings you capture while you read will be summarised here, and nothing from later ${unit}s ever appears.`,
    ]
  }
  const facts = visible.filter((e) => e.category === 'fact')
  const victimIds = new Set(
    Object.values(people)
      .filter((p) => p.role === 'victim')
      .map((p) => p.id),
  )
  const opening =
    facts.find((e) => e.characterIds.some((id) => victimIds.has(id))) ?? facts[0] ?? visible[0]
  const first: string[] = []
  if (opening) first.push(`In ${unit} ${numberWord(opening.chapter)}: ${sentence(opening.body)}`)
  const testimony = visible.filter((e) => e.category === 'testimony' && e.id !== opening?.id)
  const keyClaim =
    [...testimony].reverse().find((e) => e.verification === 'unverified') ??
    testimony[testimony.length - 1]
  if (keyClaim) {
    const who = keyClaim.saidBy ? people[keyClaim.saidBy]?.name : keyClaim.sourceNote
    first.push(
      `By ${unit} ${numberWord(keyClaim.chapter)}${who ? `, on ${who}’s word` : ''}: ${sentence(keyClaim.body)}${keyClaim.verification === 'unverified' ? ' You have not verified it.' : ''}`,
    )
  }
  const second: string[] = []
  const photo = visible.find((e) => e.kind === 'photo')
  if (photo) {
    const what = photo.body.replace(/^(a )?photo(graph)? of /i, '')
    second.push(
      `In ${unit} ${numberWord(photo.chapter)} you photographed ${sentence(what.charAt(0).toLowerCase() + what.slice(1))}`,
    )
  }
  const hunch = [...visible].reverse().find((e) => e.category === 'conjecture')
  if (hunch)
    second.push(
      `In the margin of ${unit} ${numberWord(hunch.chapter)} you wrote: ${sentence(hunch.body)}`,
    )
  const lastFact = [...facts].reverse().find((e) => e.id !== opening?.id)
  if (lastFact)
    second.push(
      `The latest fact, from ${unit} ${numberWord(lastFact.chapter)}: ${sentence(lastFact.body)}`,
    )
  return [first.join(' '), second.join(' ')].filter(Boolean)
}

/** Questions the reader left themselves: hunches with a question in them, kept whole. */
export function openQuestions(visible: Evidence[]): string[] {
  return visible
    .filter((e) => e.category === 'conjecture' && e.body.includes('?'))
    .map((e) => e.body.trim())
}
