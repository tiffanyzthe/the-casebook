// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// A thread between two cards: line style by certainty (solid / dashed / dotted), a label you
// can click to edit or remove it (critique: the panel became a pop-up).
import {
  EdgeLabelRenderer,
  getStraightPath,
  useInternalNode,
  type Edge,
  type EdgeProps,
  type InternalNode,
} from '@xyflow/react'
import { cx } from '../../lib/cx'
import { DASH } from '../../lib/display'
import type { Certainty } from '../../store/types'
import { useBoardUi } from './boardUi'
import s from './Board.module.css'

export type ThreadEdgeType = Edge<
  { label: string; certainty: Certainty; pending?: boolean },
  'thread'
>

/** The middle of the side of card `a` that faces card `b`: the pin a thread should use. */
function facingPin(a: InternalNode, b: InternalNode) {
  const aw = a.measured.width ?? 0
  const ah = a.measured.height ?? 0
  const ax = a.internals.positionAbsolute.x + aw / 2
  const ay = a.internals.positionAbsolute.y + ah / 2
  const dx = b.internals.positionAbsolute.x + (b.measured.width ?? 0) / 2 - ax
  const dy = b.internals.positionAbsolute.y + (b.measured.height ?? 0) / 2 - ay
  // Left/right when the other card lies more to the side than above or below (scaled to shape).
  return Math.abs(dx) * ah >= Math.abs(dy) * aw
    ? { x: ax + Math.sign(dx) * (aw / 2), y: ay }
    : { x: ax, y: ay + Math.sign(dy) * (ah / 2) }
}

export function ThreadEdge({
  id,
  source,
  target,
  sourceX: fromX,
  sourceY: fromY,
  targetX: toX,
  targetY: toY,
  data,
}: EdgeProps<ThreadEdgeType>) {
  const ui = useBoardUi()
  const from = useInternalNode(source)
  const to = useInternalNode(target)
  // Each end sits on the pin facing the other card; React Flow's handle points are the fallback.
  const a = from && to ? facingPin(from, to) : { x: fromX, y: fromY }
  const b = from && to ? facingPin(to, from) : { x: toX, y: toY }
  const [sourceX, sourceY, targetX, targetY] = [a.x, a.y, b.x, b.y]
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
