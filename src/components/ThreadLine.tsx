// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// A short sample of a thread's line style (legend, style guide). Confirmed = solid,
// suspected = dashed, testimony = dotted: never colour alone.
import { DASH } from '../lib/display'
import type { Certainty } from '../store/types'

export function ThreadLine({
  certainty,
  colour = 'var(--accent-red)',
  width = 34,
}: {
  certainty: Certainty
  colour?: string
  width?: number
}) {
  return (
    <svg
      width={width}
      height="8"
      viewBox={`0 0 ${width} 8`}
      aria-hidden="true"
      style={{ flex: 'none' }}
    >
      <line
        x1="0"
        y1="4"
        x2={width}
        y2="4"
        stroke={colour}
        strokeWidth="1.6"
        strokeDasharray={DASH[certainty]}
      />
    </svg>
  )
}
