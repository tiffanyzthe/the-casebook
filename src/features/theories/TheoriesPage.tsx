// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Hypotheses (frame 10): rank suspects by dragging, test each theory against the evidence
// (what it accounts for, what it leaves unexplained), set confidence, hear the devil's advocate,
// all deterministic; no AI.
import { closestCenter, DndContext, type DragEndEvent } from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Menu } from '../../components/Menu'
import { cx } from '../../lib/cx'
import { useDragSensors } from '../../lib/sensors'
import { toRoman } from '../../lib/roman'
import { useCurrentCase } from '../../store/hooks'
import {
  mmoStatus,
  selectCaseTheories,
  selectCitedEvidence,
  selectUnexplained,
} from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Case, Character, Theory } from '../../store/types'
import { TheoryEditor } from './TheoryEditor'
import s from './Theories.module.css'

const NONE: string[] = []

function LineupItem({ p, rank, caseId }: { p: Character; rank: number; caseId: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: p.id,
  })
  const theories = useStore((st) => st.theories)
  const mmo = mmoStatus({ theories }, caseId, p.id)
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx(s.item, rank === 1 && s.first, isDragging && s.itemDragging)}
    >
      <span className={s.rank}>{rank}</span>
      <span className={s.itemText}>
        <span className={s.itemName}>{p.name}</span>
        <span className={s.itemTrait}>{p.trait}</span>
      </span>
      <span className={s.handles}>
        <button
          type="button"
          className={s.grip}
          {...attributes}
          {...listeners}
          aria-label={`Drag ${p.name} to re-rank`}
        >
          <span aria-hidden="true">≡</span>
        </button>
      </span>
      <span className={s.mmo}>
        {(['motive', 'means', 'opportunity'] as const).map((k) => (
          <span key={k} className={cx(s.mmoDot, mmo[k] && s.mmoOn)}>
            <span className={s.mmoMark} aria-hidden="true" />
            {k === 'opportunity' ? 'Opp.' : k}
            <span className="visually-hidden">
              {mmo[k] ? ' (evidence held)' : ' (no evidence yet)'}
            </span>
          </span>
        ))}
      </span>
    </li>
  )
}

/** Remount per case, so an open editor or replay never carries over to another case. */
export function TheoriesPage() {
  const c = useCurrentCase()
  return <Theories key={c.id} c={c} />
}

function Theories({ c }: { c: Case }) {
  const people = useStore((st) => st.characters)
  const ranked = useStore((st) => st.lineups[c.id]?.rankedSuspectIds ?? NONE)
  const theories = useStore(useShallow(selectCaseTheories(c.id)))
  const rankOf = (id: string) => (ranked.includes(id) ? ranked.indexOf(id) : Infinity)
  // Two theories show at a time; more scroll sideways. Track where we are for the ‹ › indicator.
  const cols = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ at: 0, max: 0, step: 1 })
  useEffect(() => {
    const el = cols.current
    if (!el) return
    const read = () =>
      setPos({
        at: el.scrollLeft,
        max: el.scrollWidth - el.clientWidth,
        step: (el.clientWidth + 24) / 2,
      })
    read()
    el.addEventListener('scroll', read, { passive: true })
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(read)
    ro?.observe(el)
    return () => {
      el.removeEventListener('scroll', read)
      ro?.disconnect()
    }
  }, [theories.length])
  const firstShown = Math.round(pos.at / pos.step) + 1
  const reorder = useStore((st) => st.reorderLineup)
  const addTheory = useStore((st) => st.addTheory)
  const [editing, setEditing] = useState<{ id: string; view: 'revise' | 'case' } | null>(null)
  const sensors = useDragSensors({ coordinateGetter: sortableKeyboardCoordinates })
  const suspects = ranked.map((id) => people[id]).filter((p): p is Character => !!p)
  const allSuspects = Object.values(people).filter((p) => p.caseId === c.id && p.role === 'suspect')

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    const from = ranked.indexOf(String(e.active.id))
    const to = ranked.indexOf(String(e.over.id))
    reorder(c.id, arrayMove(ranked, from, to))
  }
  const draft = (suspectId: string) => {
    const id = addTheory(c.id, suspectId)
    if (id) setEditing({ id, view: 'revise' })
  }

  return (
    <div className={s.page}>
      <div className={s.head}>
        <div>
          <h1 className={s.title}>Hypotheses</h1>
          <p className={s.sub}>
            Rank your suspects, then test each theory against the evidence you hold.
          </p>
        </div>
        {allSuspects.length > 0 ? (
          <Menu
            align="right"
            label={<span className={s.draft}>+ Draft a new hypothesis</span>}
            items={allSuspects.map((p) => ({
              label: `${p.name}, ${p.trait}`,
              onSelect: () => draft(p.id),
            }))}
          />
        ) : (
          <Link to={`/case/${c.id}/cast`} className={s.draft}>
            + Mark a suspect first
          </Link>
        )}
      </div>

      <div className={s.body}>
        <aside className={s.lineup} aria-labelledby="lineup-h">
          <h2 id="lineup-h" className={s.lineupTitle}>
            The lineup
          </h2>
          {suspects.length === 0 ? (
            <EmptyState compact title="No suspects yet">
              Mark someone as a suspect on the <Link to={`/case/${c.id}/cast`}>Cast</Link> page and
              they join the lineup.
            </EmptyState>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={ranked} strategy={verticalListSortingStrategy}>
                <ol className={s.list}>
                  {suspects.map((p, i) => (
                    <LineupItem key={p.id} p={p} rank={i + 1} caseId={c.id} />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
          <p className={s.caption}>Filled: you hold evidence for it.</p>
        </aside>

        <div className={s.theories}>
          {theories.length === 0 ? (
            <EmptyState
              title="No hypotheses yet"
              action={
                allSuspects.length > 0 ? (
                  <Menu
                    label={<span className={s.draft}>+ Draft a new hypothesis</span>}
                    items={allSuspects.map((p) => ({
                      label: `${p.name}, ${p.trait}`,
                      onSelect: () => draft(p.id),
                    }))}
                  />
                ) : undefined
              }
            >
              A hypothesis names a culprit and the clues that make the case. Draft one for each
              suspect you take seriously.
            </EmptyState>
          ) : (
            <>
              {pos.max > 1 && (
                <div className={s.pager}>
                  <span>
                    Theories {firstShown}–{Math.min(theories.length, firstShown + 1)} of{' '}
                    {theories.length} · swipe for more
                  </span>
                  <button
                    type="button"
                    className={cx(s.pagerBtn, 'tap-target')}
                    aria-label="Previous theories"
                    disabled={pos.at <= 1}
                    onClick={() => cols.current?.scrollBy({ left: -pos.step, behavior: 'smooth' })}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={cx(s.pagerBtn, 'tap-target')}
                    aria-label="Next theories"
                    disabled={pos.at >= pos.max - 1}
                    onClick={() => cols.current?.scrollBy({ left: pos.step, behavior: 'smooth' })}
                  >
                    ›
                  </button>
                </div>
              )}
              <div className={s.columns} ref={cols}>
                {/* In lineup order, so re-ranking suspects moves their theories too. */}
                {[...theories]
                  .sort((x, y) => rankOf(x.suspectId) - rankOf(y.suspectId))
                  .map((t) => (
                    <TheoryColumn
                      key={t.id}
                      t={t}
                      rank={ranked.indexOf(t.suspectId) + 1}
                      c={c}
                      onRevise={() => setEditing({ id: t.id, view: 'revise' })}
                      onMakeCase={() => setEditing({ id: t.id, view: 'case' })}
                    />
                  ))}
              </div>
            </>
          )}
          <DevilsAdvocate c={c} suspect={suspects[1]} />
        </div>
      </div>
      <TheoryEditor
        theoryId={editing?.id ?? null}
        initialView={editing?.view ?? 'revise'}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}

function TheoryColumn({
  t,
  rank,
  c,
  onRevise,
  onMakeCase,
}: {
  t: Theory
  rank: number
  c: Case
  onRevise: () => void
  onMakeCase: () => void
}) {
  const suspect = useStore((st) => st.characters[t.suspectId])
  const cited = useStore(useShallow(selectCitedEvidence(t.id)))
  const unexplained = useStore(useShallow(selectUnexplained(t.id)))
  const updateTheory = useStore((st) => st.updateTheory)
  const [all, setAll] = useState(false)
  const [allFor, setAllFor] = useState(false)
  const shown = all ? unexplained : unexplained.slice(0, 4)
  const shownFor = allFor ? cited : cited.slice(0, 4)
  const short = c.chapterLabel === 'Episode' ? 'Ep.' : 'Ch.'
  return (
    <article className={s.theory} aria-label={`Theory: ${suspect?.name ?? 'unknown'}`}>
      <p className={s.listH}>{rank > 0 ? `No. ${rank} in your lineup` : 'Not in your lineup'}</p>
      <h2 className={s.theoryName}>{suspect?.name ?? 'Someone'},</h2>
      <p className={s.theoryTrait}>{suspect?.trait}</p>
      <p className={s.argument}>
        {t.argument || (
          <span className={s.muted}>No argument written yet. Revise the case to make it.</span>
        )}
      </p>
      <h3 className={cx(s.listH, s.forH)}>Accounts for</h3>
      {cited.length === 0 ? (
        <p className={s.muted}>No clues cited yet.</p>
      ) : (
        <ul className={s.clues}>
          {shownFor.map((e) => (
            <li key={e.id}>
              <span className={s.plus} aria-hidden="true">
                +
              </span>
              {e.body} · {short} {toRoman(e.chapter)}
            </li>
          ))}
        </ul>
      )}
      {cited.length > 4 && (
        <Button variant="link" className={s.more} onClick={() => setAllFor((x) => !x)}>
          {allFor ? 'Show fewer' : `and ${cited.length - 4} more`}
        </Button>
      )}
      <h3 className={cx(s.listH, s.leavesH)}>Leaves unexplained</h3>
      {unexplained.length === 0 ? (
        <p className={s.muted}>Nothing you have filed contradicts or escapes this theory.</p>
      ) : (
        <ul className={cx(s.clues, s.unexplained)}>
          {shown.map((e) => (
            <li key={e.id}>
              <span className={s.q} aria-hidden="true">
                ?
              </span>
              {e.body} · {short} {toRoman(e.chapter)}
            </li>
          ))}
        </ul>
      )}
      {unexplained.length > 4 && (
        <Button variant="link" className={s.more} onClick={() => setAll((x) => !x)}>
          {all ? 'Show fewer' : `and ${unexplained.length - 4} more`}
        </Button>
      )}
      <div className={s.confidence}>
        <label className={s.confLabel} htmlFor={`conf-${t.id}`}>
          My confidence
        </label>
        <input
          id={`conf-${t.id}`}
          type="range"
          min={0}
          max={100}
          step={5}
          value={t.confidence}
          onChange={(e) => updateTheory(t.id, { confidence: Number(e.target.value) })}
          className={s.slider}
          aria-valuetext={`${t.confidence} per cent`}
        />
        <span className={s.percent}>{t.confidence} per cent</span>
      </div>
      <div className={s.theoryActions}>
        <Button variant="link" onClick={onRevise}>
          Revise the case
        </Button>
        <Button variant="link" onClick={onMakeCase}>
          Make your case
        </Button>
      </div>
    </article>
  )
}

function DevilsAdvocate({ c, suspect }: { c: Case; suspect?: Character }) {
  const notes = useStore((st) => st.lineups[c.id]?.marginNotes)
  const addMarginNote = useStore((st) => st.addMarginNote)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const mine = (notes ?? []).filter((n) => n.suspectId === suspect?.id)
  if (!suspect) {
    return (
      <section className={s.devil}>
        <p className={s.devilKicker}>The devil’s advocate</p>
        <p className={s.devilQ}>
          Rank at least two suspects and the devil’s advocate will question your second choice.
        </p>
      </section>
    )
  }
  const first = suspect.name.split(' ')[0]
  return (
    <section className={s.devil} aria-labelledby="devil-h">
      <div className={s.devilRow}>
        <div>
          <p id="devil-h" className={s.devilKicker}>
            The devil’s advocate
          </p>
          <p className={s.devilQ}>
            What would have to be true for your second suspect, {first}, to be guilty?
          </p>
        </div>
        {!open && (
          <Button variant="link" onClick={() => setOpen(true)}>
            Answer in the margin →
          </Button>
        )}
      </div>
      {mine.length > 0 && (
        <ul className={s.margin}>
          {mine.map((n) => (
            <li key={n.id}>
              {n.text}{' '}
              <span className={s.muted}>
                ({c.chapterLabel} {toRoman(n.chapter)})
              </span>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <form
          className={s.marginForm}
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            addMarginNote(c.id, suspect.id, text)
            setText('')
            setOpen(false)
          }}
        >
          <label className="visually-hidden" htmlFor="devil-answer">
            Your answer
          </label>
          <textarea
            id="devil-answer"
            autoFocus
            rows={2}
            className={s.marginInput}
            value={text}
            maxLength={600}
            onChange={(e) => setText(e.target.value)}
            placeholder={`${first} would need a reason, a way, and a moment…`}
          />
          <div className={s.marginActions}>
            <Button size="s" type="submit" disabled={!text.trim()}>
              Write it in
            </Button>
            <Button variant="quiet" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
