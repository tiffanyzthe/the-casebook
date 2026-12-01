// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Cuts a paragraph into plain and marked runs. Where marks overlap, the newest one shows,
// so a highlight made over an older one is never hidden.

export interface MarkSpan {
  id: string
  start: number
  end: number
  createdAt: number
}

export interface Segment<M extends MarkSpan> {
  text: string
  mark?: M
  /** True on the mark's last visible run, where its margin number goes. */
  last?: boolean
}

export function segments<M extends MarkSpan>(text: string, marks: M[]): Segment<M>[] {
  const valid = marks.filter((m) => m.start < m.end && m.end <= text.length && m.start >= 0)
  const cuts = [...new Set([0, text.length, ...valid.flatMap((m) => [m.start, m.end])])].sort(
    (a, b) => a - b,
  )
  const out: Segment<M>[] = []
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i] as number
    const to = cuts[i + 1] as number
    const mark = valid
      .filter((m) => m.start <= from && m.end >= to)
      .sort((a, b) => b.createdAt - a.createdAt)[0]
    const prev = out[out.length - 1]
    if (prev && prev.mark === mark) prev.text += text.slice(from, to)
    else out.push({ text: text.slice(from, to), mark })
  }
  const seen = new Set<string>()
  for (let i = out.length - 1; i >= 0; i--) {
    const m = out[i]?.mark
    if (m && !seen.has(m.id)) {
      seen.add(m.id)
      ;(out[i] as Segment<M>).last = true
    }
  }
  return out
}
