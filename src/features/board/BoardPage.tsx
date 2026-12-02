// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The evidence board (frames 04, 04a–04d): an in-tray of everything not yet pinned, a canvas
// of people and clippings joined by labelled threads, Move / Draw thread modes, Arrange, and
// the paper picker.
import {
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  type Connection as FlowConnection,
  type Node,
  type OnConnectStart,
} from '@xyflow/react'
import '@xyflow/react/dist/base.css'
import {
  DndContext,
  DragOverlay,
  useDraggable,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCaseUi } from '../../app/caseUi'
import { Button } from '../../components/Button'
import { Choice } from '../../components/Choice'
import { EvidenceClipping } from '../../components/EvidenceClipping'
import { Menu } from '../../components/Menu'
import { Portrait } from '../../components/Portrait'
import { ThreadLine } from '../../components/ThreadLine'
import { cx } from '../../lib/cx'
import { pointerAt } from '../../lib/pointer'
import { useDragSensors } from '../../lib/sensors'
import { boardBackground, paperById, threadColour } from '../../lib/paper'
import { toRoman } from '../../lib/roman'
import { useCurrentCase } from '../../store/hooks'
import { selectCaseConnections, selectCaseNodes } from '../../store/selectors'
import { pickData, useStore } from '../../store/store'
import type { BoardNode, Case } from '../../store/types'
import { arrange, type ArrangeBy } from './arrange'
import { BoardUiContext, type BoardMode, type BoardUi } from './boardUi'
import { EDGE_TYPES, NODE_TYPES } from './flowTypes'
import { PaperPopover } from './PaperPopover'
import type { ThreadEdgeType } from './ThreadEdge'
import { ThreadPopup, type ThreadDraft } from './ThreadPopup'
import s from './Board.module.css'

type ThreadState =
  { kind: 'new'; source: string; target: string } | { kind: 'edit'; id: string } | null
type TrayOrder = 'newest' | 'oldest' | 'chapter'

function toFlow(n: BoardNode): Node<{ refId: string }> {
  return { id: n.id, type: n.ref.type, position: { x: n.x, y: n.y }, data: { refId: n.ref.id } }
}

export function BoardPage() {
  return (
    <ReactFlowProvider>
      <Board />
    </ReactFlowProvider>
  )
}

function Board() {
  const c = useCurrentCase()
  const [mode, setMode] = useState<BoardMode>('move')
  const [arrangeBy, setArrangeBy] = useState<ArrangeBy | ''>('')
  const [paperOpen, setPaperOpen] = useState(false)
  const paperBtn = useRef<HTMLButtonElement>(null)
  const { fitView } = useReactFlow()
  const nodes = useStore(useShallow(selectCaseNodes(c.id)))
  const moveBoardNodes = useStore((st) => st.moveBoardNodes)
  const addBoardNode = useStore((st) => st.addBoardNode)
  const { screenToFlowPosition } = useReactFlow()
  // Cards travel from the in-tray to the canvas with dnd-kit rather than HTML drag and drop,
  // which an iPad's web view doesn't support reliably. A finger presses and holds to lift.
  const sensors = useDragSensors()
  const [lifted, setLifted] = useState<BoardNode['ref'] | null>(null)
  const onTrayDragStart = (e: DragStartEvent) =>
    setLifted((e.active.data.current as { ref: BoardNode['ref'] } | undefined)?.ref ?? null)
  const onTrayDragEnd = (e: DragEndEvent) => {
    setLifted(null)
    const ref = (e.active.data.current as { ref: BoardNode['ref'] } | undefined)?.ref
    const pt = pointerAt(e)
    if (!ref || !pt) return
    const onCanvas = document
      .elementsFromPoint(pt.x, pt.y)
      .some((el) => el instanceof HTMLElement && el.dataset.boardCanvas === 'true')
    if (!onCanvas) return
    const p = screenToFlowPosition({ x: pt.x, y: pt.y })
    addBoardNode(c.id, ref, p.x - 100, p.y - 40)
  }

  const doArrange = (by: ArrangeBy) => {
    setArrangeBy(by)
    moveBoardNodes(arrange(pickData(useStore.getState()), nodes, by))
    window.setTimeout(() => void fitView({ padding: 0.15, maxZoom: 1, duration: 250 }), 30)
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onTrayDragStart}
      onDragEnd={onTrayDragEnd}
      onDragCancel={() => setLifted(null)}
    >
      <div className={s.layout}>
        <Tray c={c} />
        <section className={s.main} aria-labelledby="board-title">
          <div className={s.head}>
            <div>
              <h1 id="board-title" className={s.title}>
                Evidence board
              </h1>
              <p className={s.sub}>
                Everyone and everything you have found.
                <br />
                Drag to arrange; draw threads to connect.
              </p>
            </div>
            <div className={s.tools}>
              <div className={s.modes} role="group" aria-label="Board mode">
                <button
                  type="button"
                  aria-pressed={mode === 'move'}
                  className={cx(s.mode, mode === 'move' && s.modeOn, 'tap-target')}
                  onClick={() => setMode('move')}
                >
                  Move
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'draw'}
                  className={cx(s.mode, mode === 'draw' && s.modeOn, 'tap-target')}
                  onClick={() => setMode('draw')}
                >
                  ⁄ Draw thread
                </button>
              </div>
              <span className={s.arrange}>
                <span className={s.arrangeLabel}>Arrange</span>
                <Choice
                  label="Arrange by"
                  size="s"
                  value={arrangeBy as ArrangeBy}
                  onChange={doArrange}
                  options={[
                    { value: 'person', label: 'Person' },
                    { value: 'chapter', label: 'Chapter' },
                    { value: 'type', label: 'Type' },
                  ]}
                />
              </span>
              <span className={s.paperWrap}>
                <button
                  ref={paperBtn}
                  type="button"
                  className={cx(s.paperButton, 'tap-target')}
                  aria-expanded={paperOpen}
                  onClick={() => setPaperOpen((o) => !o)}
                >
                  <span
                    className={s.paperSwatch}
                    style={{ background: paperById(c.boardBackground).colour }}
                  />{' '}
                  Paper ▾
                </button>
                {paperOpen && (
                  <PaperPopover c={c} onClose={() => setPaperOpen(false)} anchorRef={paperBtn} />
                )}
              </span>
            </div>
          </div>
          <Canvas c={c} mode={mode} trayDragging={!!lifted} />
          <div className={s.legend}>
            <span>
              <ThreadLine certainty="confirmed" colour={threadColour(c.threadColour, 'ivory')} />{' '}
              confirmed
            </span>
            <span>
              <ThreadLine certainty="suspected" colour={threadColour(c.threadColour, 'ivory')} />{' '}
              suspected
            </span>
            <span>
              <ThreadLine certainty="testimony" colour={threadColour(c.threadColour, 'ivory')} />{' '}
              testimony
            </span>
            <span className={s.legendNote}>Tap a thread’s label to edit or remove it.</span>
          </div>
        </section>
      </div>
      <DragOverlay dropAnimation={null}>{lifted && <LiftedCard ref_={lifted} />}</DragOverlay>
    </DndContext>
  )
}

/** The card under the finger while it travels from the in-tray to the board. */
function LiftedCard({ ref_ }: { ref_: BoardNode['ref'] }) {
  const e = useStore((st) => (ref_.type === 'evidence' ? st.evidence[ref_.id] : undefined))
  const p = useStore((st) => (ref_.type === 'character' ? st.characters[ref_.id] : undefined))
  return (
    <div className={s.lifted}>
      {e && <EvidenceClipping e={e} compact selected tilt={-3} />}
      {p && (
        <div className={cx(s.trayItem, s.trayPerson)}>
          <Portrait name={p.name} size="s" />
          <span>
            <span className={s.personTrait}>{p.trait}</span>
            <span className={s.personName}>{p.name}</span>
          </span>
        </div>
      )}
    </div>
  )
}

/** One in-tray card: press and hold (or drag with a mouse) to carry it onto the board. */
function TrayCard({
  dragRef,
  label,
  className,
  onOpen,
  children,
}: {
  dragRef: BoardNode['ref']
  label: string
  className?: string
  onOpen: () => void
  children: ReactNode
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `${dragRef.type}:${dragRef.id}`,
    data: { ref: dragRef },
  })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cx(s.trayItem, className, isDragging && s.trayItemAway)}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onOpen}
      onKeyDown={(ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault()
          onOpen()
        }
      }}
    >
      {children}
    </div>
  )
}

function Canvas({ c, mode, trayDragging }: { c: Case; mode: BoardMode; trayDragging: boolean }) {
  const storeNodes = useStore(useShallow(selectCaseNodes(c.id)))
  const conns = useStore(useShallow(selectCaseConnections(c.id)))
  const characters = useStore((st) => st.characters)
  const evidence = useStore((st) => st.evidence)
  const hintDismissed = useStore((st) => st.settings.boardHintDismissed)
  const updateSettings = useStore((st) => st.updateSettings)
  const moveBoardNodes = useStore((st) => st.moveBoardNodes)
  const removeBoardNode = useStore((st) => st.removeBoardNode)
  const addConnection = useStore((st) => st.addConnection)
  const updateConnection = useStore((st) => st.updateConnection)
  const deleteConnection = useStore((st) => st.deleteConnection)
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<{ refId: string }>>(
    storeNodes.map(toFlow),
  )
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [thread, setThread] = useState<ThreadState>(null)

  // Keep the canvas in step with the store (adds, removals, arrange, other screens' edits).
  useEffect(() => {
    setNodes((prev) => {
      const byId = new Map(prev.map((n) => [n.id, n]))
      return storeNodes.map((n) => {
        const old = byId.get(n.id)
        const next = toFlow(n)
        return old ? { ...old, position: next.position, data: next.data, type: next.type } : next
      })
    })
  }, [storeNodes, setNodes])

  const nameOf = (nodeId: string | null): string => {
    const n = nodeId ? storeNodes.find((x) => x.id === nodeId) : undefined
    if (!n) return ''
    if (n.ref.type === 'character') return characters[n.ref.id]?.name ?? 'this person'
    const e = evidence[n.ref.id]
    return e ? (e.body.length > 60 ? `${e.body.slice(0, 57)}…` : e.body) : 'this clipping'
  }
  const typeOf = (nodeId: string) => storeNodes.find((x) => x.id === nodeId)?.ref.type ?? 'evidence'
  const paper = paperById(c.boardBackground)
  const colour = threadColour(c.threadColour, c.boardBackground)

  const edges: ThreadEdgeType[] = useMemo(() => {
    const list: ThreadEdgeType[] = conns.map((k) => ({
      id: k.id,
      source: k.sourceNodeId,
      target: k.targetNodeId,
      sourceHandle: 'out',
      targetHandle: null,
      type: 'thread',
      data: { label: k.label, certainty: k.certainty },
    }))
    if (thread?.kind === 'new') {
      list.push({
        id: 'pending',
        source: thread.source,
        target: thread.target,
        type: 'thread',
        data: { label: '', certainty: 'suspected', pending: true },
      })
    }
    return list
  }, [conns, thread])

  const ui: BoardUi = {
    mode,
    connectingFrom,
    connectingFromName: nameOf(connectingFrom),
    threadColour: colour,
    dark: paper.dark,
    openThread: (id) => setThread({ kind: 'edit', id }),
  }

  const onConnectStart: OnConnectStart = (_e, params) => setConnectingFrom(params.nodeId ?? null)
  const onConnect = (conn: FlowConnection) => {
    if (!conn.source || !conn.target || conn.source === conn.target) return
    setThread({ kind: 'new', source: conn.source, target: conn.target })
  }

  const editing = thread?.kind === 'edit' ? conns.find((k) => k.id === thread.id) : undefined
  const defaultSource = `${c.chapterLabel} ${toRoman(c.currentChapter)}`

  return (
    <BoardUiContext.Provider value={ui}>
      <div
        className={cx(s.canvas, mode === 'draw' && s.drawing, paper.dark && s.dark)}
        style={boardBackground(c.boardBackground, c.boardPattern)}
        data-board-canvas="true"
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onNodesChange={onNodesChange}
          onNodeDragStop={(ev, _n, dragged) => {
            const pt = 'clientX' in ev ? ev : ev.changedTouches[0]
            const overTray =
              !!pt &&
              document
                .elementsFromPoint(pt.clientX, pt.clientY)
                .some((el) => el instanceof HTMLElement && el.dataset.trayDrop === 'true')
            if (overTray) {
              dragged.forEach((n) => removeBoardNode(n.id))
              return
            }
            moveBoardNodes(
              Object.fromEntries(dragged.map((n) => [n.id, { x: n.position.x, y: n.position.y }])),
            )
          }}
          onNodesDelete={(ns) => ns.forEach((n) => removeBoardNode(n.id))}
          onConnectStart={onConnectStart}
          onConnectEnd={() => setConnectingFrom(null)}
          onConnect={onConnect}
          isValidConnection={(conn) => conn.source !== conn.target}
          connectionMode={ConnectionMode.Loose}
          connectionLineStyle={{ stroke: colour, strokeWidth: 1.6, strokeDasharray: '7 4' }}
          connectionRadius={40}
          nodesDraggable={mode === 'move'}
          nodesConnectable
          elementsSelectable
          deleteKeyCode={['Backspace', 'Delete']}
          fitView
          fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
          minZoom={0.3}
          maxZoom={1.6}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
          aria-label="Evidence board canvas"
        />
        {!hintDismissed && (
          <aside className={s.hint} aria-label="How to draw a thread">
            <p className={s.hintTitle}>How to draw a thread</p>
            <ol className={s.hintList}>
              <li>Choose ⁄ Draw thread, or use the ○ on any card.</li>
              <li>Drag from the ○ to the person or clue it relates to.</li>
              <li>Let go, and say how they are linked: “owed money to”, “was seen with”.</li>
            </ol>
            <Button variant="link" onClick={() => updateSettings({ boardHintDismissed: true })}>
              Got it – hide this
            </Button>
          </aside>
        )}
        {storeNodes.length === 0 && (
          <div className={s.emptyBoard}>
            <p className={s.emptyTitle}>The board is bare</p>
            <p>Drag a clipping or a person from the in-tray and pin it here.</p>
          </div>
        )}
        {trayDragging && <p className={s.dropHint}>Drop to pin it, then name the verb.</p>}
        {thread?.kind === 'new' && (
          <ThreadPopup
            key={`${thread.source}-${thread.target}`}
            isNew
            sourceName={nameOf(thread.source)}
            targetName={nameOf(thread.target)}
            sourceType={typeOf(thread.source)}
            targetType={typeOf(thread.target)}
            initial={{
              label: '',
              certainty: 'suspected',
              source: defaultSource,
              storySays: '',
              interpretation: '',
            }}
            onCancel={() => setThread(null)}
            onSave={(d: ThreadDraft) => {
              addConnection({
                caseId: c.id,
                sourceNodeId: thread.source,
                targetNodeId: thread.target,
                ...d,
                label: d.label.trim(),
                source: d.source.trim(),
              })
              setThread(null)
            }}
          />
        )}
        {editing && (
          <ThreadPopup
            key={editing.id}
            isNew={false}
            sourceName={nameOf(editing.sourceNodeId)}
            targetName={nameOf(editing.targetNodeId)}
            sourceType={typeOf(editing.sourceNodeId)}
            targetType={typeOf(editing.targetNodeId)}
            initial={{
              label: editing.label,
              certainty: editing.certainty,
              source: editing.source,
              storySays: editing.storySays,
              interpretation: editing.interpretation,
            }}
            onCancel={() => setThread(null)}
            onSave={(d) => {
              updateConnection(editing.id, { ...d, label: d.label.trim() })
              setThread(null)
            }}
            onRemove={() => {
              deleteConnection(editing.id)
              setThread(null)
            }}
          />
        )}
      </div>
    </BoardUiContext.Provider>
  )
}

function Tray({ c }: { c: Case }) {
  const ui = useCaseUi()
  const [order, setOrder] = useState<TrayOrder>('newest')
  const [over, setOver] = useState(false)
  const nodes = useStore(useShallow(selectCaseNodes(c.id)))
  const allEvidence = useStore((st) => st.evidence)
  const allPeople = useStore((st) => st.characters)
  const pinned = new Set(nodes.map((n) => `${n.ref.type}:${n.ref.id}`))
  const clips = Object.values(allEvidence)
    .filter((e) => e.caseId === c.id && !pinned.has(`evidence:${e.id}`))
    .sort((a, b) =>
      order === 'newest'
        ? b.createdAt - a.createdAt
        : order === 'oldest'
          ? a.createdAt - b.createdAt
          : a.chapter - b.chapter || a.createdAt - b.createdAt,
    )
  const people = Object.values(allPeople).filter(
    (p) => p.caseId === c.id && !pinned.has(`character:${p.id}`),
  )
  const labels: Record<TrayOrder, string> = {
    newest: 'Newest first',
    oldest: 'Oldest first',
    chapter: 'By chapter',
  }

  return (
    <aside className={s.tray} aria-labelledby="tray-h">
      <h2 id="tray-h" className={s.trayTitle}>
        The in-tray
      </h2>
      <Menu
        label={<span className={s.trayOrder}>{labels[order]} ▾</span>}
        ariaLabel="Order the in-tray"
        items={(Object.keys(labels) as TrayOrder[]).map((k) => ({
          label: labels[k],
          onSelect: () => setOrder(k),
        }))}
      />
      <div
        className={cx(s.traySlot, over && s.traySlotOver)}
        data-tray-drop="true"
        onMouseEnter={() => setOver(true)}
        onMouseLeave={() => setOver(false)}
      >
        <span>Drag a card here to take it off the board</span>
      </div>
      <div className={s.trayList}>
        {clips.map((e) => (
          <TrayCard
            key={e.id}
            dragRef={{ type: 'evidence', id: e.id }}
            label={`${e.body}. Press and hold, then drag onto the board, or tap to open.`}
            onOpen={() => ui.openClue(e.id)}
          >
            <EvidenceClipping e={e} compact />
          </TrayCard>
        ))}
        {people.map((p) => (
          <TrayCard
            key={p.id}
            dragRef={{ type: 'character', id: p.id }}
            className={s.trayPerson}
            label={`${p.name}, ${p.trait}. Press and hold, then drag onto the board, or tap to open.`}
            onOpen={() => ui.openCharacter(p.id)}
          >
            <Portrait name={p.name} size="s" />
            <span>
              <span className={s.personTrait}>{p.trait}</span>
              <span className={s.personName}>{p.name}</span>
            </span>
          </TrayCard>
        ))}
        {clips.length === 0 && people.length === 0 && (
          <p className={s.trayEmpty}>
            {nodes.length
              ? 'Everything is on the board.'
              : 'Nothing in the in-tray yet. Capture a clue or enter a person to start.'}
          </p>
        )}
      </div>
      <Button variant="link" onClick={() => ui.openCapture({ tab: 'text' })}>
        + Write a new clipping
      </Button>
    </aside>
  )
}
