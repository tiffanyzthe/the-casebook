// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "The Night of the Murder" (frame 08): every clue with a time becomes a span on that person's
// row. What the story shows is a solid line, a claim is dashed, a hunch is dotted. The crime
// window is shaded; overlapping accounts are hatched but never called a contradiction.
import { DndContext, useDraggable, type DragEndEvent } from '@dnd-kit/core'
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { useCaseUi } from '../../app/caseUi'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { EvidenceClipping } from '../../components/EvidenceClipping'
import { cx } from '../../lib/cx'
import { DASH } from '../../lib/display'
import { pointerAt } from '../../lib/pointer'
import { useDragSensors } from '../../lib/sensors'
import { formatHour, formatTime, overlaps, snap } from '../../lib/time'
import { vocabularyFor } from '../../lib/vocabulary'
import { useCaseEvidence, useCurrentCase } from '../../store/hooks'
import { selectTimelineItems, type TimelineItem } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Case, Evidence } from '../../store/types'
import { CrimeWindowPopover } from './CrimeWindowPopover'
import { assignLanes, hours, RANGES, rangeKey, rangeLabel } from './ranges'
import s from './Timeline.module.css'

const LABEL_W = 150
/** Frame 08: a row is 96px; each extra lane of overlapping spans adds 38px. */
const ROW_H = 96
const LANE_H = 38
/** Rough track width at 1194px, used only to reserve room for a label when stacking lanes. */
const TRACK_PX = 700
const LABEL_PX_PER_CHAR = 7.2

/** A click that lands right after a drag ends is the drop, not a request to open the clue. */
let lastDropAt = 0

const place = (s: string | undefined) => (s ?? '').trim().toLowerCase()

function Unplaced({ e }: { e: Evidence }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: e.id })
  const ui = useCaseUi()
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onKeyDown={(ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault()
          ui.openClue(e.id)
        }
      }}
      onClick={() => {
        if (Date.now() - lastDropAt > 400) ui.openClue(e.id)
      }}
      aria-label={`${e.body}. Press and hold, then drag onto a row at its hour, or tap to set its time.`}
      className={cx(s.unplaced, isDragging && s.lifted)}
      style={
        transform
          ? { transform: `translate(${transform.x}px, ${transform.y}px) rotate(-3deg)`, zIndex: 20 }
          : undefined
      }
    >
      <EvidenceClipping
        e={e}
        compact
        selected={isDragging}
        caption={isDragging ? undefined : 'Hour unknown'}
      />
    </div>
  )
}

/** Remount the view when the case changes, so nothing from one case leaks into another. */
export function TimelinePage() {
  const c = useCurrentCase()
  return <Timeline key={c.id} c={c} />
}

function Timeline({ c }: { c: Case }) {
  const ui = useCaseUi()
  const navigate = useNavigate()
  const allEvidence = useStore((st) => st.evidence)
  const items = useMemo(
    () => selectTimelineItems(c.id)({ evidence: allEvidence }),
    [c.id, allEvidence],
  )
  const evidence = useCaseEvidence(c.id)
  const people = useStore((st) => st.characters)
  const updateCase = useStore((st) => st.updateCase)
  const updateEvidence = useStore((st) => st.updateEvidence)
  const range = c.timelineRange
  const span = Math.max(1, range.end - range.start)
  const [renaming, setRenaming] = useState(false)
  const [windowOpen, setWindowOpen] = useState(false)
  const windowLink = useRef<HTMLButtonElement>(null)
  const closeWindow = useCallback(() => setWindowOpen(false), [])
  const vocab = vocabularyFor(c.mysteryType)
  const title = c.timelineTitle ?? vocab.nightOf
  const [draftTitle, setDraftTitle] = useState(title)
  const [scrub, setScrub] = useState(() =>
    c.crimeWindow &&
    c.crimeWindow.start + 90 >= range.start &&
    c.crimeWindow.start + 90 <= range.end
      ? snap(c.crimeWindow.start + 90)
      : snap(range.start + span / 2),
  )
  const minute = Math.min(range.end, Math.max(range.start, scrub))
  const chart = useRef<HTMLDivElement>(null)
  const [dropAt, setDropAt] = useState<number | null>(null)
  const sensors = useDragSensors()

  const rows = useMemo(() => {
    const ids: (string | null)[] = []
    for (const it of items) if (!ids.includes(it.characterId)) ids.push(it.characterId)
    return ids.sort((a, b) => {
      if (a === null) return 1
      if (b === null) return -1
      const pa = people[a]
      const pb = people[b]
      return (
        (pa?.role === 'victim' ? -1 : 0) - (pb?.role === 'victim' ? -1 : 0) ||
        (pa?.name ?? '').localeCompare(pb?.name ?? '')
      )
    })
  }, [items, people])
  const unplaced = evidence.filter((e) => !e.time)

  const x = (m: number) =>
    `${((Math.min(range.end, Math.max(range.start, m)) - range.start) / span) * 100}%`
  const inRange = (it: { start: number; end: number }) =>
    it.end >= range.start && it.start <= range.end

  const minuteAt = (clientX: number): number | null => {
    const el = chart.current?.querySelector<HTMLElement>('[data-track]')
    if (!el) return null
    const r = el.getBoundingClientRect()
    const f = (clientX - r.left) / r.width
    if (f < -0.02 || f > 1.02) return null
    return snap(range.start + Math.min(1, Math.max(0, f)) * span)
  }

  const onScrubPointer = (e: PointerEvent<HTMLDivElement>) => {
    const m = minuteAt(e.clientX)
    if (m !== null) setScrub(m)
  }

  const openMoment = () => navigate(`/case/${c.id}/timeline/at/${minute}`)

  const onScrubKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
      setScrub((m) => Math.max(range.start, m - 15))
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
      setScrub((m) => Math.min(range.end, m + 15))
    else if (e.key === 'Enter') openMoment()
    else return
    e.preventDefault()
  }

  const onDragEnd = (ev: DragEndEvent) => {
    setDropAt(null)
    lastDropAt = Date.now()
    const pt = pointerAt(ev)
    if (!pt) return
    const m = minuteAt(pt.x)
    if (m === null) return
    const rowEl = document
      .elementsFromPoint(pt.x, pt.y)
      .find((el): el is HTMLElement => el instanceof HTMLElement && el.dataset.row !== undefined)
    const e = evidence.find((x) => x.id === ev.active.id)
    if (!e || !rowEl) return
    const rowId = rowEl.dataset.row || null
    const characterIds =
      rowId && !e.characterIds.includes(rowId) ? [...e.characterIds, rowId] : e.characterIds
    updateEvidence(e.id, { time: { start: m, end: m }, characterIds })
  }

  const label = (it: TimelineItem) => {
    const who = it.evidence.saidBy
      ? people[it.evidence.saidBy]?.name.split(' ')[0]
      : it.evidence.sourceNote
    const point = it.end <= it.start
    const what =
      it.evidence.location?.trim() && !point
        ? capitalise(it.evidence.location.trim())
        : shorten(it.evidence.body)
    return it.certainty === 'story' || !who ? what : `${what} — per ${who}`
  }

  const overlapsByRow = (row: string | null) => {
    const rowItems = items.filter((it) => it.characterId === row && place(it.evidence.location))
    const out: { start: number; end: number }[] = []
    for (let i = 0; i < rowItems.length; i++)
      for (let j = i + 1; j < rowItems.length; j++) {
        const a = rowItems[i] as TimelineItem
        const b = rowItems[j] as TimelineItem
        if (place(a.evidence.location) === place(b.evidence.location)) continue
        if (!overlaps(a, b)) continue
        out.push({ start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) })
      }
    return out
  }

  const labelMinutes = (it: TimelineItem) =>
    ((label(it).length * LABEL_PX_PER_CHAR + 24) / TRACK_PX) * span

  return (
    <div className={s.page}>
      <div className={s.head}>
        <div className={s.titleRow}>
          {renaming ? (
            <form
              className={s.renameForm}
              onSubmit={(e) => {
                e.preventDefault()
                updateCase(c.id, { timelineTitle: draftTitle.trim() || undefined })
                setRenaming(false)
              }}
            >
              <label className="visually-hidden" htmlFor="tl-title">
                Timeline title
              </label>
              <input
                id="tl-title"
                autoFocus
                className={s.renameInput}
                value={draftTitle}
                maxLength={60}
                onChange={(e) => setDraftTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setDraftTitle(title)
                    setRenaming(false)
                  }
                }}
              />
              <Button size="s" type="submit">
                Save
              </Button>
              <Button
                variant="quiet"
                onClick={() => {
                  setDraftTitle(title)
                  setRenaming(false)
                }}
              >
                Cancel
              </Button>
            </form>
          ) : (
            <>
              <h1 className={s.title}>{title}</h1>
              <span className={s.titleLinks}>
                <button
                  type="button"
                  className={cx(s.rename, 'tap-target')}
                  onClick={() => {
                    setDraftTitle(title)
                    setRenaming(true)
                  }}
                >
                  rename
                </button>
                <span className={s.windowWrap}>
                  <button
                    ref={windowLink}
                    type="button"
                    className={cx(s.rename, 'tap-target')}
                    aria-expanded={windowOpen}
                    onClick={() => setWindowOpen((o) => !o)}
                  >
                    {c.crimeWindow ? 'time of death' : 'mark the time of death'}
                  </button>
                  {windowOpen && (
                    <CrimeWindowPopover
                      c={c}
                      anchorRef={windowLink}
                      onClose={closeWindow}
                      onSave={(w) => {
                        updateCase(c.id, { crimeWindow: w })
                        setWindowOpen(false)
                      }}
                      onRemove={() => {
                        updateCase(c.id, { crimeWindow: undefined })
                        setWindowOpen(false)
                      }}
                    />
                  )}
                </span>
              </span>
              <p className={s.intro}>
                Place each clipping at the hour it happened. Where accounts overlap, alibis break.
              </p>
            </>
          )}
        </div>
        <div className={s.legend}>
          <span>
            <span className={s.legendStory} /> shown by the story
          </span>
          <span>
            <svg width="28" height="6" aria-hidden="true">
              <line
                x1="0"
                y1="3"
                x2="28"
                y2="3"
                stroke="var(--accent-burgundy)"
                strokeWidth="1.6"
                strokeDasharray={DASH.suspected}
              />
            </svg>{' '}
            someone’s claim
          </span>
          <span>
            <svg width="28" height="6" aria-hidden="true">
              <line
                x1="0"
                y1="3"
                x2="28"
                y2="3"
                stroke="var(--accent-red)"
                strokeWidth="1.6"
                strokeDasharray={DASH.testimony}
              />
            </svg>{' '}
            your hunch
          </span>
          <label className={s.rangeLabel}>
            <span className="visually-hidden">Hours shown</span>
            <select
              className={cx(s.range, 'tap-select')}
              value={rangeKey(range)}
              onChange={(e) => {
                const r = RANGES.find((x) => rangeKey(x) === e.target.value)
                if (r) updateCase(c.id, { timelineRange: r })
              }}
            >
              {!RANGES.some((r) => rangeKey(r) === rangeKey(range)) && (
                <option value={rangeKey(range)}>{rangeLabel(range)}</option>
              )}
              {RANGES.map((r) => (
                <option key={rangeKey(r)} value={rangeKey(r)}>
                  {rangeLabel(r)}
                </option>
              ))}
            </select>
            <span className={s.rangeCaret} aria-hidden="true">
              ▾
            </span>
          </label>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        onDragMove={(ev) => {
          const pt = pointerAt(ev)
          setDropAt(pt ? minuteAt(pt.x) : null)
        }}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDropAt(null)}
      >
        <div className={s.body}>
          <aside className={s.side} aria-labelledby="unplaced-h">
            <h2 id="unplaced-h" className={s.sideTitle}>
              Not yet placed
            </h2>
            <div className={s.unplacedList}>
              {unplaced.map((e) => (
                <Unplaced key={e.id} e={e} />
              ))}
              {unplaced.length === 0 && <p className={s.hint}>Every clipping has a time.</p>}
              <div className={s.slot} aria-hidden="true" />
            </div>
            <Button
              variant="link"
              className={s.addEvent}
              onClick={() => ui.openCapture({ tab: 'event' })}
            >
              + Add an event
            </Button>
          </aside>

          <div className={s.chart} ref={chart}>
            <div className={s.axis} style={{ paddingLeft: LABEL_W }}>
              <div
                className={s.track}
                data-track
                onPointerDown={onScrubPointer}
                onPointerMove={(e) => e.buttons === 1 && onScrubPointer(e)}
              >
                {hours(range).map((h) => (
                  <span key={h} className={s.hour} style={{ left: x(h) }}>
                    {formatHour(h)}
                  </span>
                ))}
                <button
                  type="button"
                  role="slider"
                  aria-label="Time"
                  aria-valuemin={range.start}
                  aria-valuemax={range.end}
                  aria-valuenow={minute}
                  aria-valuetext={formatTime(minute)}
                  className={s.scrubTag}
                  style={{ left: x(minute) }}
                  onKeyDown={onScrubKey}
                  onClick={openMoment}
                >
                  {formatTime(minute)}
                </button>
                {dropAt !== null && (
                  <span className={s.dropTag} style={{ left: x(dropAt) }}>
                    {formatTime(dropAt).replace(' P.M.', '').replace(' A.M.', '')}
                  </span>
                )}
              </div>
            </div>

            {rows.length === 0 ? (
              <div className={s.emptyChart}>
                <EmptyState
                  title="Nothing placed in time yet"
                  action={
                    <Button variant="link" onClick={() => ui.openCapture({ tab: 'event' })}>
                      + Add an event
                    </Button>
                  }
                >
                  Give a clipping a time (“about 9:15 p.m.”) and it appears here on the row of
                  whoever it’s about. Press and hold one on the left, then drag it onto a row.
                </EmptyState>
              </div>
            ) : (
              <div className={s.rows}>
                <div className={s.grid} style={{ left: LABEL_W }} aria-hidden="true">
                  {hours(range).map((h) => (
                    <span key={h} className={s.gridLine} style={{ left: x(h) }} />
                  ))}
                  {c.crimeWindow && inRange(c.crimeWindow) && (
                    <span
                      className={s.window}
                      style={{
                        left: x(c.crimeWindow.start),
                        width: `calc(${x(c.crimeWindow.end)} - ${x(c.crimeWindow.start)})`,
                      }}
                    >
                      <span className={s.windowLabel}>{c.crimeWindow.label}</span>
                    </span>
                  )}
                  <span className={s.scrubLine} style={{ left: x(minute) }} />
                  {dropAt !== null && <span className={s.dropTick} style={{ left: x(dropAt) }} />}
                </div>
                {rows.map((row) => {
                  const placed = assignLanes(
                    items.filter((it) => it.characterId === row && inRange(it)),
                    labelMinutes,
                  )
                  const lanes = placed.reduce((n, p) => Math.max(n, p.lane + 1), 1)
                  const name = row ? (people[row]?.name ?? 'Someone') : 'Not tied to anyone'
                  return (
                    <div
                      key={row ?? 'none'}
                      className={s.row}
                      data-row={row ?? ''}
                      style={{ minHeight: ROW_H + (lanes - 1) * LANE_H }}
                    >
                      <span className={s.rowName} style={{ width: LABEL_W }} title={name}>
                        {name}
                      </span>
                      <div className={s.lane}>
                        {overlapsByRow(row)
                          .filter(inRange)
                          .map((o, i) => (
                            <span
                              key={i}
                              className={s.overlap}
                              style={{
                                left: x(o.start),
                                width: `calc(${x(o.end)} - ${x(o.start)})`,
                              }}
                            >
                              <span className={s.overlapLabel}>two accounts overlap</span>
                            </span>
                          ))}
                        {placed.map(({ item: it, lane }, i) => {
                          const point = it.end <= it.start
                          return (
                            <button
                              key={`${it.evidence.id}-${i}`}
                              type="button"
                              className={cx(s.span, s[it.certainty], point && s.point)}
                              style={{
                                left: x(it.start),
                                width: point ? undefined : `calc(${x(it.end)} - ${x(it.start)})`,
                                top: `${16 + lane * LANE_H}px`,
                              }}
                              onClick={() => ui.openClue(it.evidence.id)}
                              aria-label={`${label(it)}, ${formatTime(it.start)}${point ? '' : ` to ${formatTime(it.end)}`}. Open the clipping.`}
                            >
                              <span className={s.spanLabel}>{label(it)}</span>
                              <span className={s.line} />
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            {rows.length > 0 && (
              <p className={s.note}>
                Drag the red time marker (or use the arrow keys on it), then tap it to see what is
                known at that moment.
              </p>
            )}
          </div>
        </div>
      </DndContext>
    </div>
  )
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function shorten(s: string) {
  return s.length > 48 ? `${s.slice(0, 45)}…` : s
}
