// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Sorting the evidence (frame 06): drag clippings from the in-tray into Facts, Testimony or
// Conjecture (or between columns). Enter opens a clipping to file it from the keyboard.
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useCaseUi } from '../../app/caseUi'
import { useDragSensors } from '../../lib/sensors'
import { Button } from '../../components/Button'
import { Choice } from '../../components/Choice'
import { EmptyState } from '../../components/EmptyState'
import { EvidenceClipping } from '../../components/EvidenceClipping'
import { cx } from '../../lib/cx'
import { orderEvidence, type EvidenceOrder } from '../../lib/sortEvidence'
import { useCaseEvidence, useCurrentCase } from '../../store/hooks'
import { useStore } from '../../store/store'
import type { Category, Evidence } from '../../store/types'
import s from './Sort.module.css'

const COLUMNS: { id: Exclude<Category, 'inbox'>; numeral: string; title: string; empty: string }[] =
  [
    {
      id: 'fact',
      numeral: 'I.',
      title: 'Facts',
      empty: 'What the story shows plainly: a body, a document, a locked door.',
    },
    {
      id: 'testimony',
      numeral: 'II.',
      title: 'Testimony',
      empty: 'What someone says happened. True or not, it belongs here.',
    },
    {
      id: 'conjecture',
      numeral: 'III.',
      title: 'Conjecture',
      empty: 'Your own hunches and questions.',
    },
  ]

function DraggableCard({ e, onOpen }: { e: Evidence; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: e.id })
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      data-clip={e.id}
      aria-roledescription="clipping"
      aria-label={`${e.body}. Press Enter to open, Space to pick up.`}
      className={cx(s.card, isDragging && s.dragging)}
      onKeyDown={(ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault()
          onOpen()
          return
        }
        listeners?.onKeyDown?.(ev)
      }}
      onClick={onOpen}
    >
      <EvidenceClipping e={e} compact />
    </div>
  )
}

function Column({
  id,
  children,
  className,
  label,
}: {
  id: Category
  children: ReactNode
  className?: string
  label: string
}) {
  const { setNodeRef, isOver, active } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={cx(className, active && s.droppable, isOver && s.over)}
      aria-label={label}
    >
      {children}
    </div>
  )
}

export function SortPage() {
  const c = useCurrentCase()
  const ui = useCaseUi()
  const evidence = useCaseEvidence(c.id)
  const people = useStore((st) => st.characters)
  const move = useStore((st) => st.moveEvidenceToCategory)
  const [order, setOrder] = useState<EvidenceOrder>('chapter')
  const [dragId, setDragId] = useState<string | null>(null)
  const sensors = useDragSensors({
    keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
  })

  const byCat = useMemo(() => {
    const out: Record<Category, Evidence[]> = { inbox: [], fact: [], testimony: [], conjecture: [] }
    for (const e of orderEvidence(evidence, order, people)) out[e.category].push(e)
    return out
  }, [evidence, order, people])
  const dragging = dragId ? evidence.find((e) => e.id === dragId) : undefined

  // The in-tray is one row that scrolls sideways, so a clipping you just captured can sit past
  // the right edge. Bring the newest one into view when you arrive and whenever a new one lands.
  const newestInbox = byCat.inbox.reduce<Evidence | undefined>(
    (a, e) => (!a || e.createdAt > a.createdAt ? e : a),
    undefined,
  )?.id
  useEffect(() => {
    if (!newestInbox) return
    document
      .querySelector(`[data-clip="${newestInbox}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [newestInbox])

  const onDragStart = (ev: DragStartEvent) => setDragId(String(ev.active.id))
  const onDragEnd = (ev: DragEndEvent) => {
    setDragId(null)
    const to = ev.over?.id
    if (!to) return
    const id = String(ev.active.id)
    const cat = to as Category
    if (evidence.find((e) => e.id === id)?.category !== cat) move(id, cat)
  }

  return (
    <div className={s.page}>
      <div className={s.head}>
        <div>
          <h1 className={s.title}>Sorting the evidence</h1>
          <p className={s.sub}>
            File each clipping as fact, testimony or conjecture by dragging it from the in-tray into
            a column.
          </p>
        </div>
        <Choice
          label="Order"
          size="s"
          value={order}
          onChange={setOrder}
          options={[
            { value: 'chapter', label: 'Chapter' },
            { value: 'person', label: 'Person' },
            { value: 'newest', label: 'Newest' },
          ]}
        />
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDragId(null)}
      >
        <Column id="inbox" className={s.tray} label="The in-tray">
          <div className={s.trayLabel}>
            <span className={s.trayCaps}>The in-tray</span>
            <span className={s.trayCount}>
              {byCat.inbox.length === 0 ? 'all filed' : `${byCat.inbox.length} unfiled`}
            </span>
          </div>
          {byCat.inbox.map((e) => (
            <DraggableCard key={e.id} e={e} onOpen={() => ui.openClue(e.id)} />
          ))}
          {byCat.inbox.length === 0 && (
            <div className={s.trayEmpty}>
              <p>Nothing waiting. New clippings land here.</p>
              <Button variant="link" onClick={() => ui.openCapture({ tab: 'text' })}>
                + Write a new clipping
              </Button>
            </div>
          )}
        </Column>

        <div className={s.columns}>
          {COLUMNS.map((col) => (
            <Column key={col.id} id={col.id} className={cx(s.col, s[col.id])} label={col.title}>
              <h2 className={s.colHead}>
                <span className={s.numeral}>{col.numeral}</span> {col.title}
                <span className={s.count}>{byCat[col.id].length}</span>
              </h2>
              <div className={s.stack}>
                {byCat[col.id].map((e) => (
                  <DraggableCard key={e.id} e={e} onOpen={() => ui.openClue(e.id)} />
                ))}
                {byCat[col.id].length === 0 && (
                  <EmptyState compact title={`No ${col.title.toLowerCase()} yet`}>
                    {col.empty}
                  </EmptyState>
                )}
                <div className={s.dropHint} aria-hidden="true" />
              </div>
            </Column>
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {dragging ? (
            <EvidenceClipping e={dragging} compact selected tilt={-3} className={s.overlay} />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
