// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import type { BoardNode } from '../../store/types'

/** Somewhere clear to pin a card that wasn't dropped at a position (keyboard "Pin to the board"). */
export function freeSpot(nodes: BoardNode[]): { x: number; y: number } {
  if (nodes.length === 0) return { x: 0, y: 0 }
  const maxX = Math.max(...nodes.map((n) => n.x))
  const inLast = nodes.filter((n) => n.x > maxX - 200)
  const maxY = Math.max(...inLast.map((n) => n.y))
  return maxY > 400 ? { x: maxX + 270, y: 0 } : { x: maxX, y: maxY + 150 }
}
