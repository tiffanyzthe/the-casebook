// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Board cards: a person (portrait, trait, name) and a clue (a clipping). Each has a visible
// connect handle (○); while a thread is being drawn, the whole card becomes a drop target.
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { useState } from 'react'
import { EvidenceClipping } from '../../components/EvidenceClipping'
import { Portrait } from '../../components/Portrait'
import { cx } from '../../lib/cx'
import { useStore } from '../../store/store'
import { tiltFor, useBoardUi } from './boardUi'
import s from './Board.module.css'

export type CharacterNodeType = Node<{ refId: string }, 'character'>
export type EvidenceNodeType = Node<{ refId: string }, 'evidence'>

function Handles({ id, hovered }: { id: string; hovered: boolean }) {
  const ui = useBoardUi()
  const drawing = ui.mode === 'draw'
  const target = ui.connectingFrom !== null && ui.connectingFrom !== id
  return (
    <>
      <Handle
        type="source"
        position={Position.Right}
        id="out"
        className={cx(s.handle, (hovered || drawing) && s.handleOn)}
        aria-label="Drag from here to connect"
        title="Drag from here to connect"
      />
      {/* In Draw thread mode the whole card starts a thread. */}
      {drawing && ui.connectingFrom === null && (
        <Handle type="source" position={Position.Top} id="body" className={s.handleCover} />
      )}
      {/* While a thread is being drawn, letting go anywhere on another card connects it. */}
      {target && (
        <Handle
          type="target"
          position={Position.Left}
          id="in"
          className={s.handleCover}
          isConnectableStart={false}
        />
      )}
      {hovered && ui.connectingFrom === null && !drawing && (
        <span className={s.connectTip}>Drag from here to connect</span>
      )}
    </>
  )
}

function DropTip({ id, hovered, name }: { id: string; hovered: boolean; name: string }) {
  const ui = useBoardUi()
  if (!hovered || !ui.connectingFrom || ui.connectingFrom === id) return null
  return (
    <span className={s.dropTip}>
      Let go on {name} to connect it to {ui.connectingFromName}
    </span>
  )
}

export function CharacterNode({ id, data, selected }: NodeProps<CharacterNodeType>) {
  const ch = useStore((st) => st.characters[data.refId])
  const [hovered, setHovered] = useState(false)
  if (!ch) return null
  return (
    <div
      className={cx(s.person, selected && s.personSelected)}
      style={{ transform: `rotate(${tiltFor(id)}deg)` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Portrait
        name={ch.name}
        tone={ch.role === 'suspect' ? 'burgundy' : ch.role === 'witness' ? 'forest' : 'ink'}
      />
      <span className={s.personText}>
        <span className={s.personTrait}>{ch.trait}</span>
        <span className={s.personName}>{ch.name}</span>
      </span>
      <Handles id={id} hovered={hovered} />
      <DropTip id={id} hovered={hovered} name={ch.name} />
    </div>
  )
}

export function EvidenceNode({ id, data, selected }: NodeProps<EvidenceNodeType>) {
  const e = useStore((st) => st.evidence[data.refId])
  const [hovered, setHovered] = useState(false)
  if (!e) return null
  return (
    <div
      className={s.clue}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <EvidenceClipping
        e={e}
        compact
        selected={selected}
        pinned
        tilt={tiltFor(id)}
        showMedia={false}
      />
      <Handles id={id} hovered={hovered} />
      <DropTip
        id={id}
        hovered={hovered}
        name={e.kind === 'photo' ? 'the photo' : 'this clipping'}
      />
    </div>
  )
}
