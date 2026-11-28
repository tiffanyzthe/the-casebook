// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import type { Character, Evidence } from '../store/types'

export type EvidenceOrder = 'chapter' | 'person' | 'newest'

export function orderEvidence(
  list: Evidence[],
  order: EvidenceOrder,
  people: Record<string, Character>,
): Evidence[] {
  const name = (e: Evidence) => {
    const id = e.saidBy ?? e.characterIds[0]
    return (id && people[id]?.name) || '~'
  }
  const copy = [...list]
  if (order === 'newest') return copy.sort((a, b) => b.createdAt - a.createdAt)
  if (order === 'person')
    return copy.sort((a, b) => name(a).localeCompare(name(b)) || a.chapter - b.chapter)
  return copy.sort((a, b) => a.chapter - b.chapter || a.createdAt - b.createdAt)
}
