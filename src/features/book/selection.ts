// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Maps a text selection on the page to (paragraph, start, end) offsets in the chapter text.
// Margin-note numbers are drawn with CSS, so they never count as text.

export interface TextSpot {
  paragraph: number
  start: number
  end: number
  text: string
  /** Where to put the toolbar, relative to the container. */
  left: number
  top: number
  /** The toolbar caret's x within the toolbar, pointing at the middle of the selection. */
  caret: number
}

function paraOf(node: Node | null): HTMLElement | null {
  let el: Node | null = node
  while (el && !(el instanceof HTMLElement && el.dataset.para !== undefined)) el = el.parentNode
  return el as HTMLElement | null
}

function offsetIn(p: HTMLElement, node: Node, offset: number): number {
  const r = document.createRange()
  r.selectNodeContents(p)
  r.setEnd(node, offset)
  return r.toString().length
}

export function readSelection(container: HTMLElement): TextSpot | null {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  if (!container.contains(range.commonAncestorContainer)) return null
  const startP = paraOf(range.startContainer)
  const endP = paraOf(range.endContainer)
  if (!startP) return null
  const paragraph = Number(startP.dataset.para)
  const start = offsetIn(startP, range.startContainer, range.startOffset)
  // A selection running into the next paragraph is clipped to the end of the first one.
  const end =
    endP === startP
      ? offsetIn(startP, range.endContainer, range.endOffset)
      : (startP.textContent ?? '').length
  const text = (startP.textContent ?? '').slice(start, end)
  if (!text.trim() || end <= start) return null
  const rect = range.getBoundingClientRect()
  const box = container.getBoundingClientRect()
  const mid = rect.left - box.left + rect.width / 2
  const left = Math.max(10, Math.min(box.width - 360, mid - 180))
  const caret = Math.max(14, Math.min(346, mid - left))
  // On a touch screen the selection's end handle hangs below the text, so leave it room.
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches
  return {
    paragraph,
    start,
    end,
    text,
    left,
    top: rect.bottom - box.top + (coarse ? 34 : 10),
    caret,
  }
}
