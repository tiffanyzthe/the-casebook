// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Where a dnd-kit drag is (or ended) on screen, for mouse and touch alike. The last finger or
// mouse position is followed directly, because dnd-kit's own delta can include the scrolling
// of the list a card came from, which throws a drop far off on a touch screen.
import type { DragEndEvent, DragMoveEvent } from '@dnd-kit/core'

let last: { x: number; y: number } | null = null

if (typeof window !== 'undefined') {
  const onMouse = (e: MouseEvent) => (last = { x: e.clientX, y: e.clientY })
  const onTouch = (e: TouchEvent) => {
    const t = e.touches[0] ?? e.changedTouches[0]
    if (t) last = { x: t.clientX, y: t.clientY }
  }
  window.addEventListener('mousemove', onMouse, { passive: true, capture: true })
  window.addEventListener('touchmove', onTouch, { passive: true, capture: true })
  window.addEventListener('touchend', onTouch, { passive: true, capture: true })
}

export function pointerAt(ev: DragEndEvent | DragMoveEvent): { x: number; y: number } | null {
  if (last) return last
  const start = ev.activatorEvent as Event & {
    clientX?: number
    clientY?: number
    touches?: TouchList
  }
  const t = start.touches?.[0]
  const x = t ? t.clientX : start.clientX
  const y = t ? t.clientY : start.clientY
  if (x === undefined || y === undefined) return null
  return { x: x + ev.delta.x, y: y + ev.delta.y }
}
