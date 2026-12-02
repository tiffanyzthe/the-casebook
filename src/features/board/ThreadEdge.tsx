// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// A thread between two cards: line style by certainty (solid / dashed / dotted), a label you
// can click to edit or remove it (critique: the panel became a pop-up).
import { EdgeLabelRenderer, getStraightPath, type Edge, type EdgeProps } from '@xyflow/react'
import { cx } from '../../lib/cx'
import { DASH } from '../../lib/display'
import type { Certainty } from '../../store/types'
import { useBoardUi } from './boardUi'
import s from './Board.module.css'

export type ThreadEdgeType = Edge<
  { label: string; certainty: Certainty; pending?: boolean },
  'thread'
>

export function ThreadEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}: EdgeProps<ThreadEdgeType>) {
  const ui = useBoardUi()
  const [path, labelX, labelY] = getStraightPath({ sourceX, sourceY, targetX, targetY })
  const certainty = data?.certainty ?? 'suspected'
  const label = data?.label || (certainty === 'suspected' ? '?' : '')
  const suspected = certainty === 'suspected'
  return (
    <>
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth={14}
        className="react-flow__edge-interaction"
      />
      <path
        d={path}
        fill="none"
        stroke={ui.threadColour}
        strokeWidth={1.6}
        strokeDasharray={DASH[certainty]}
        opacity={data?.pending ? 0.6 : 1}
      />
      <circle cx={sourceX} cy={sourceY} r={3.2} fill={ui.threadColour} />
      <circle cx={targetX} cy={targetY} r={3.2} fill={ui.threadColour} />
      {!data?.pending && (
        <EdgeLabelRenderer>
          <button
            type="button"
            className={cx(
              s.threadLabel,
              suspected && s.threadLabelSuspect,
              'nodrag',
              'nopan',
              'tap-target',
            )}
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
            onClick={() => ui.openThread(id)}
            aria-label={`Thread: ${label || 'no label'} (${certainty}). Edit or remove`}
          >
            {label || 'name it'}
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
