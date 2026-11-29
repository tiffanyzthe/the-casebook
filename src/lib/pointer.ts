// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Where a dnd-kit drag ended on screen, for mouse and touch alike. dnd-kit reports the event
// that started the drag plus how far it moved; a touch start keeps its point in `touches`.
import type { DragEndEvent, DragMoveEvent } from '@dnd-kit/core'

export function pointerAt(ev: DragEndEvent | DragMoveEvent): { x: number; y: number } | null {
  const start = ev.activatorEvent as Event & {
    clientX?: number
    clientY?: number
    touches?: TouchList
    changedTouches?: TouchList
  }
  const t = start.touches?.[0] ?? start.changedTouches?.[0]
  const x = t ? t.clientX : start.clientX
  const y = t ? t.clientY : start.clientY
  if (x === undefined || y === undefined) return null
  return { x: x + ev.delta.x, y: y + ev.delta.y }
}
