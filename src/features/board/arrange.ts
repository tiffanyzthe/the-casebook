// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// "Arrange: Person / Chapter / Type" (frame 04): lays the board's cards out in columns, grouped
// by that key. Deterministic, so the same board always arranges the same way.
import type { BoardNode, CaseData } from '../../store/types'

export type ArrangeBy = 'person' | 'chapter' | 'type'

const COL = 270
const ROW = 150

function keyFor(s: CaseData, n: BoardNode, by: ArrangeBy): string {
  if (n.ref.type === 'character') {
    const ch = s.characters[n.ref.id]
    if (by === 'person') return n.ref.id
    if (by === 'chapter') return String(ch?.firstChapter ?? 0).padStart(4, '0')
    return '0-people'
  }
  const e = s.evidence[n.ref.id]
  if (!e) return '~'
  if (by === 'person') return e.saidBy ?? e.characterIds[0] ?? '~'
  if (by === 'chapter') return String(e.chapter).padStart(4, '0')
  return { fact: '1-fact', testimony: '2-testimony', conjecture: '3-conjecture', inbox: '4-inbox' }[
    e.category
  ]
}

export function arrange(
  s: CaseData,
  nodes: BoardNode[],
  by: ArrangeBy,
): Record<string, { x: number; y: number }> {
  const groups = new Map<string, BoardNode[]>()
  for (const n of nodes) {
    const k = keyFor(s, n, by)
    groups.set(k, [...(groups.get(k) ?? []), n])
  }
  const keys = [...groups.keys()].sort()
  const out: Record<string, { x: number; y: number }> = {}
  keys.forEach((k, col) => {
    const members = (groups.get(k) ?? []).sort((a, b) => {
      if (a.ref.type !== b.ref.type) return a.ref.type === 'character' ? -1 : 1
      return a.id.localeCompare(b.id)
    })
    members.forEach((n, row) => {
      out[n.id] = { x: col * COL, y: row * ROW }
    })
  })
  return out
}
