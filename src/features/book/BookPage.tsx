// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The Book (frame 11): read the linked text beside your notes. Select a passage to highlight
// it, add a margin note, or clip it as evidence (filed and stamped with the chapter and page).
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../components/Button'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { EmptyState } from '../../components/EmptyState'
import { cx } from '../../lib/cx'
import { CATEGORY_LABEL } from '../../lib/display'
import { pageOfParagraph } from '../../lib/books'
import { detectPeople } from '../../lib/people'
import { toRoman } from '../../lib/roman'
import { useCaseCharacters, useCurrentCase } from '../../store/hooks'
import { selectCaseNodes } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Category, Highlight, HighlightKind } from '../../store/types'
import { freeSpot } from '../board/freeSpot'
import { segments } from './segments'
import { readSelection, type TextSpot } from './selection'
import { SourceDialog } from './SourceDialog'
import { useBook, usePagination } from './useBook'
import s from './Book.module.css'

const KIND_OF: Record<Exclude<Category, 'inbox'>, HighlightKind> = {
  fact: 'fact',
  testimony: 'testimony',
  conjecture: 'hunch',
}

export function BookPage() {
  const c = useCurrentCase()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [retry, setRetry] = useState(0)
  const [sourceOpen, setSourceOpen] = useState(false)
  const state = useBook(c.bookSource, retry)
  const book = state.status === 'ready' ? state.book : null
  const pag = usePagination(book)
  const updateCase = useStore((st) => st.updateCase)
  const setCurrentChapter = useStore((st) => st.setCurrentChapter)
  const [ahead, setAhead] = useState<{ chapter: number; page: number } | null>(null)

  const asked = Number(params.get('chapter'))
  // A hand-typed link past your place would show a later chapter without asking: ignore it.
  const requested = asked > 0 && asked <= c.currentChapter ? asked : 0
  const pos = c.bookPosition ?? { chapter: c.currentChapter, page: 0 }
  const chapterCount = book?.chapters.length ?? 0
  const chapter = Math.min(
    Math.max(1, requested > 0 ? requested : pos.chapter),
    Math.max(1, chapterCount),
  )
  const pagesHere = pag.pages[chapter - 1] ?? []
  const page =
    requested > 0
      ? 0
      : Math.min(pos.chapter === chapter ? pos.page : 0, Math.max(0, pagesHere.length - 1))

  // A chapter asked for in the URL (from the recap) becomes the saved place once the book is open.
  const hasParam = params.has('chapter')
  useEffect(() => {
    if (!book || !hasParam) return
    if (requested > 0) updateCase(c.id, { bookPosition: { chapter, page: 0 } })
    setParams({}, { replace: true })
  }, [book, hasParam, requested, chapter, c.id, updateCase, setParams])

  const go = (ch: number, pg: number) => {
    if (ch > c.currentChapter && ch <= c.totalChapters) {
      setAhead({ chapter: ch, page: pg })
      return
    }
    updateCase(c.id, { bookPosition: { chapter: ch, page: pg } })
  }
  const prev = () =>
    page > 0
      ? go(chapter, page - 1)
      : chapter > 1
        ? go(chapter - 1, (pag.pages[chapter - 2]?.length ?? 1) - 1)
        : undefined
  const next = () =>
    page < pagesHere.length - 1
      ? go(chapter, page + 1)
      : chapter < chapterCount
        ? go(chapter + 1, 0)
        : undefined

  if (state.status === 'none') {
    return (
      <div className={s.emptyWrap}>
        <EmptyState
          heading="h1"
          title="No book linked to this case"
          action={<Button onClick={() => setSourceOpen(true)}>Link a text</Button>}
        >
          Link the text you’re reading (a plain .txt file, like the ones on Project Gutenberg) to
          read it here, highlight passages and clip them as evidence. Your notes work without it
          too.
        </EmptyState>
        <SourceDialog c={c} open={sourceOpen} onClose={() => setSourceOpen(false)} />
      </div>
    )
  }
  if (state.status === 'loading') return <p className={s.loading}>Opening the book…</p>
  if (state.status === 'error' || !book) {
    return (
      <div className={s.emptyWrap}>
        <EmptyState
          heading="h1"
          title="The book couldn’t be opened"
          action={
            <span className={s.row}>
              <Button onClick={() => setRetry((r) => r + 1)}>Try again</Button>
              <Button variant="link" onClick={() => setSourceOpen(true)}>
                Change the source
              </Button>
            </span>
          }
        >
          {state.status === 'error' ? state.message : 'Something went wrong.'}
        </EmptyState>
        <SourceDialog c={c} open={sourceOpen} onClose={() => setSourceOpen(false)} />
      </div>
    )
  }

  const ch = book.chapters[chapter - 1]
  const pg = pagesHere[page] ?? { from: 0, to: 0 }
  const globalPage = (pag.firstPage[chapter - 1] ?? 1) + page

  return (
    <div className={s.layout}>
      <aside className={s.left}>
        <label className={s.chapterPick}>
          <span className="visually-hidden">Go to chapter</span>
          <select
            value={chapter}
            onChange={(e) => go(Number(e.target.value), 0)}
            className={cx(s.chapterSelect, 'tap-select')}
          >
            {book.chapters.map((x) => (
              <option key={x.number} value={x.number}>
                {c.chapterLabel} {toRoman(x.number)}
                {x.number > c.currentChapter ? ' (ahead)' : ''}
              </option>
            ))}
          </select>
        </label>
        <h1 className={s.chapterTitle}>{ch?.title}</h1>
        <p className={s.pageOf}>
          p. {globalPage} of {pag.total}
        </p>
        <div className={s.progress} aria-hidden="true">
          <span style={{ width: `${(globalPage / Math.max(1, pag.total)) * 100}%` }} />
        </div>
        <h2 className={s.leftH}>Your marks</h2>
        <ul className={s.legend}>
          <li>
            <span className={cx(s.swatch, s.fact)} /> Fact
          </li>
          <li>
            <span className={cx(s.swatch, s.testimony)} /> Testimony
          </li>
          <li>
            <span className={cx(s.swatch, s.hunch)} /> Your hunch
          </li>
        </ul>
        <h2 className={s.leftH}>Linked e-book</h2>
        <p className={s.linked}>
          <em>{book.title}</em>
          {book.author ? `, ${book.author}` : ''}.{' '}
          {c.bookSource?.kind === 'bundled'
            ? `Imported e-book (${book.source}).`
            : `From your file ${book.source}.`}{' '}
          Your place and marks stay in step.
        </p>
        <Button variant="link" onClick={() => setSourceOpen(true)}>
          Change the source
        </Button>
      </aside>

      {ch && (
        <Reader
          key={`${chapter}-${page}`}
          chapter={chapter}
          paragraphs={ch.paragraphs}
          from={pg.from}
          to={pg.to}
          runningHead={`${book.title} · ${toRoman(chapter)}`}
          globalPage={globalPage}
          onPrev={chapter > 1 || page > 0 ? prev : undefined}
          onNext={chapter < chapterCount || page < pagesHere.length - 1 ? next : undefined}
        />
      )}

      <Margin
        chapter={chapter}
        pages={pagesHere}
        onGo={(p) => go(chapter, p)}
        onBoard={() => navigate(`/case/${c.id}/board`)}
      />

      <SourceDialog c={c} open={sourceOpen} onClose={() => setSourceOpen(false)} />
      <ConfirmDialog
        open={!!ahead}
        title={`Mark ${c.chapterLabel.toLowerCase()} ${toRoman(ahead?.chapter ?? 1)} as reached?`}
        confirmLabel={`Read on to ${c.chapterLabel} ${toRoman(ahead?.chapter ?? 1)}`}
        onCancel={() => setAhead(null)}
        onConfirm={() => {
          if (ahead) {
            setCurrentChapter(c.id, ahead.chapter)
            updateCase(c.id, { bookPosition: ahead })
          }
          setAhead(null)
        }}
      >
        You’re at {c.chapterLabel.toLowerCase()} {toRoman(c.currentChapter)}. Reading on moves your
        place forward, so new clippings are stamped with the new {c.chapterLabel.toLowerCase()}, and
        your recap and club sharing will include it.
      </ConfirmDialog>
    </div>
  )
}

function Reader({
  chapter,
  paragraphs,
  from,
  to,
  runningHead,
  globalPage,
  onPrev,
  onNext,
}: {
  chapter: number
  paragraphs: string[]
  from: number
  to: number
  runningHead: string
  globalPage: number
  onPrev?: () => void
  onNext?: () => void
}) {
  const c = useCurrentCase()
  const cast = useCaseCharacters(c.id)
  const all = useStore((st) => st.highlights)
  const evidence = useStore((st) => st.evidence)
  const addHighlight = useStore((st) => st.addHighlight)
  const updateHighlight = useStore((st) => st.updateHighlight)
  const deleteHighlight = useStore((st) => st.deleteHighlight)
  const addEvidence = useStore((st) => st.addEvidence)
  const highlights = useMemo(
    () =>
      Object.values(all)
        .filter((h) => h.caseId === c.id && h.chapter === chapter)
        .sort((a, b) => a.paragraph - b.paragraph || a.start - b.start),
    [all, c.id, chapter],
  )
  const numbered = highlights.filter((h) => h.note || h.evidenceId)
  const pageRef = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState<TextSpot | null>(null)
  const [noting, setNoting] = useState(false)
  const [note, setNote] = useState('')
  const [clipOpen, setClipOpen] = useState(false)
  const [focusHl, setFocusHl] = useState<Highlight | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const clipChapter = Math.min(chapter, c.totalChapters)

  const onMouseUp = () => {
    window.setTimeout(() => {
      if (!pageRef.current) return
      const found = readSelection(pageRef.current)
      setSpot(found)
      setNoting(false)
      setClipOpen(false)
      setDone(null)
      if (found) setFocusHl(null)
    }, 0)
  }
  // iPad: a long-press selection (and dragging its handles) fires no mouseup, so follow the
  // selection itself. A collapsed selection is ignored here, because tapping a toolbar button
  // collapses it before the tap lands; the toolbar's own actions clear it instead.
  useEffect(() => {
    let timer = 0
    const onChange = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const sel = window.getSelection()
        if (!pageRef.current || !sel || sel.isCollapsed) return
        const found = readSelection(pageRef.current)
        if (!found) return
        setSpot(found)
        setNoting(false)
        setClipOpen(false)
        setDone(null)
        setFocusHl(null)
      }, 250)
    }
    document.addEventListener('selectionchange', onChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('selectionchange', onChange)
    }
  }, [])
  const guess = spot ? detectPeople(paragraphs[spot.paragraph] ?? '', cast)[0] : undefined
  const guessName = guess ? cast.find((p) => p.id === guess)?.name : undefined
  const clear = () => {
    window.getSelection()?.removeAllRanges()
    setSpot(null)
    setNoting(false)
    setClipOpen(false)
  }
  const open = !!spot || !!focusHl
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      window.getSelection()?.removeAllRanges()
      setSpot(null)
      setNoting(false)
      setClipOpen(false)
      setFocusHl(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const highlight = (kind: HighlightKind, extra: Partial<Highlight> = {}) => {
    if (!spot) return
    addHighlight({
      caseId: c.id,
      chapter,
      paragraph: spot.paragraph,
      start: spot.start,
      end: spot.end,
      kind,
      ...extra,
    })
  }

  const clip = (category: Exclude<Category, 'inbox'>) => {
    if (!spot) return
    const passage = spot.text.trim().replace(/\s+/g, ' ')
    const body = passage.length > 400 ? `${passage.slice(0, 397)}…` : passage
    const id = addEvidence({
      caseId: c.id,
      body,
      chapter: clipChapter,
      category,
      saidBy: category === 'testimony' ? guess : undefined,
      characterIds: detectPeople(passage, cast),
      page: globalPage,
    })
    highlight(KIND_OF[category], { evidenceId: id })
    clear()
    setDone(`Clipped as ${category}. It’s in the in-tray on the board.`)
  }

  const toolbarStyle = spot
    ? ({ left: spot.left, top: spot.top, '--caret': `${spot.caret}px` } as CSSProperties)
    : undefined

  const render = (text: string, pi: number): ReactNode[] =>
    segments(
      text,
      highlights.filter((h) => h.paragraph === pi),
    ).map(({ text: run, mark: h, last }, i) => {
      if (!h) return run
      const n = numbered.indexOf(h) + 1
      return (
        <mark
          key={`${h.id}-${i}`}
          className={cx(s.mark, s[h.kind], focusHl?.id === h.id && s.markOn)}
          data-n={last && n > 0 ? n : undefined}
          onClick={(e) => {
            e.stopPropagation()
            if (!window.getSelection()?.isCollapsed) return
            setSpot(null)
            setFocusHl(h)
          }}
        >
          {run}
        </mark>
      )
    })

  return (
    <section className={s.center} aria-label="The page">
      <div className={s.sheet}>
        <div className={s.runningHead}>
          <span>{runningHead}</span>
          <span>{globalPage}</span>
        </div>
        <div ref={pageRef} className={s.text} onMouseUp={onMouseUp} onKeyUp={onMouseUp}>
          {paragraphs.slice(from, to).map((p, i) => (
            <p key={from + i} data-para={from + i}>
              {render(p, from + i)}
            </p>
          ))}
          {spot && toolbarStyle && (
            <div
              className={s.toolbar}
              style={toolbarStyle}
              role="toolbar"
              aria-label="Selected passage"
            >
              <div className={s.toolRow}>
                <button
                  type="button"
                  className={s.tool}
                  onClick={() => {
                    highlight('hunch')
                    clear()
                  }}
                >
                  Highlight
                </button>
                <button
                  type="button"
                  className={s.tool}
                  onClick={() => {
                    setNoting(true)
                    setClipOpen(false)
                  }}
                >
                  Add a note
                </button>
                <div className={s.clipWrap}>
                  <button
                    type="button"
                    className={cx(s.tool, s.toolClip)}
                    aria-expanded={clipOpen}
                    onClick={() => {
                      setClipOpen((o) => !o)
                      setNoting(false)
                    }}
                  >
                    Clip as evidence ▾
                  </button>
                  {clipOpen && (
                    <div className={s.clipMenu} role="menu">
                      {(['fact', 'testimony', 'conjecture'] as const).map((k) => (
                        <button
                          key={k}
                          type="button"
                          role="menuitem"
                          className={s.clipItem}
                          onClick={() => clip(k)}
                        >
                          <span className={cx(s.swatch, s[KIND_OF[k]])} /> File as {k}
                        </button>
                      ))}
                      <p className={s.clipMeta}>
                        {guessName ? `Said by ${guessName} · ` : ''}
                        {c.chapterLabel.slice(0, 2)}. {toRoman(clipChapter)}, p. {globalPage}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {noting && (
                <form
                  className={s.noteForm}
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!note.trim()) return
                    highlight('hunch', { note: note.trim() })
                    setNote('')
                    clear()
                  }}
                >
                  <label className="visually-hidden" htmlFor="margin-note">
                    Your margin note
                  </label>
                  <textarea
                    id="margin-note"
                    autoFocus
                    rows={2}
                    maxLength={400}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="What do you make of it?"
                  />
                  <div className={s.row}>
                    <Button size="s" type="submit" disabled={!note.trim()}>
                      Add to the margin
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
          {focusHl && (
            <div className={s.hlBar} role="toolbar" aria-label="This mark">
              <span className={s.hlKind}>
                {focusHl.kind === 'hunch' ? 'Your hunch' : CATEGORY_LABEL[focusHl.kind]}
              </span>
              {focusHl.evidenceId && evidence[focusHl.evidenceId] && (
                <span className={s.hlNote}>Clipped as evidence</span>
              )}
              {(['fact', 'testimony', 'hunch'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={cx(s.tool, focusHl.kind === k && s.toolOn)}
                  onClick={() => {
                    updateHighlight(focusHl.id, { kind: k })
                    setFocusHl({ ...focusHl, kind: k })
                  }}
                >
                  {k === 'hunch' ? 'Hunch' : CATEGORY_LABEL[k]}
                </button>
              ))}
              <button
                type="button"
                className={s.tool}
                onClick={() => {
                  deleteHighlight(focusHl.id)
                  setFocusHl(null)
                }}
              >
                Remove mark
              </button>
              <button type="button" className={s.tool} onClick={() => setFocusHl(null)}>
                Done
              </button>
            </div>
          )}
        </div>
        {done && (
          <p className={s.done} role="status">
            {done}
          </p>
        )}
        <div className={s.pageFoot}>
          <button
            type="button"
            className={cx(s.turn, 'tap-target')}
            onClick={onPrev}
            disabled={!onPrev}
          >
            ‹{onPrev ? ` p. ${globalPage - 1}` : ''}
          </button>
          <span className={s.instr}>Select any passage to highlight, annotate or clip it</span>
          <button
            type="button"
            className={cx(s.turn, 'tap-target')}
            onClick={onNext}
            disabled={!onNext}
          >
            {onNext ? `p. ${globalPage + 1} ` : ''}›
          </button>
        </div>
      </div>
    </section>
  )
}

function Margin({
  chapter,
  pages,
  onGo,
  onBoard,
}: {
  chapter: number
  pages: { from: number; to: number }[]
  onGo: (page: number) => void
  onBoard: () => void
}) {
  const c = useCurrentCase()
  const all = useStore((st) => st.highlights)
  const evidence = useStore((st) => st.evidence)
  const people = useStore((st) => st.characters)
  const nodes = useStore(useShallow(selectCaseNodes(c.id)))
  const addBoardNode = useStore((st) => st.addBoardNode)
  const notes = useMemo(
    () =>
      Object.values(all)
        .filter((h) => h.caseId === c.id && h.chapter === chapter && (h.note || h.evidenceId))
        .sort((a, b) => a.paragraph - b.paragraph || a.start - b.start),
    [all, c.id, chapter],
  )
  const clipped = Object.values(evidence)
    .filter((e) => e.caseId === c.id && e.chapter === Math.min(chapter, c.totalChapters))
    .sort((a, b) => a.createdAt - b.createdAt)
  const label = (h: Highlight) => {
    const e = h.evidenceId ? evidence[h.evidenceId] : undefined
    if (e) {
      const who = e.saidBy ? people[e.saidBy]?.name.split(' ')[0] : undefined
      return `${CATEGORY_LABEL[e.category]}${who ? ` · ${who}` : ''}`
    }
    return h.kind === 'hunch' ? 'Your note' : CATEGORY_LABEL[h.kind]
  }
  return (
    <aside className={s.right}>
      <h2 className={s.rightH}>Your margin notes</h2>
      {notes.length === 0 ? (
        <p className={s.muted}>Notes and clips you make in this chapter are numbered here.</p>
      ) : (
        <ol className={s.notes}>
          {notes.map((h, i) => {
            const e = h.evidenceId ? evidence[h.evidenceId] : undefined
            return (
              <li key={h.id}>
                <button
                  type="button"
                  className={s.noteBtn}
                  onClick={() => onGo(pageOfParagraph(pages, h.paragraph))}
                >
                  <span className={s.noteN}>{i + 1}</span>
                  <span>
                    <span className={s.noteKind}>{label(h)}</span>
                    <span className={s.noteText}>{h.note ?? e?.body ?? ''}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      <h2 className={s.rightH}>Clipped from this chapter</h2>
      {clipped.length === 0 ? (
        <p className={s.muted}>
          Nothing yet from {c.chapterLabel.toLowerCase()} {toRoman(chapter)}.
        </p>
      ) : (
        <>
          <ul className={s.clipped}>
            {clipped.slice(0, 4).map((e) => (
              <li key={e.id}>{e.body.length > 70 ? `${e.body.slice(0, 67)}…` : e.body}</li>
            ))}
          </ul>
          {clipped.length > 4 && <p className={s.muted}>and {clipped.length - 4} more</p>}
          <Button
            variant="link"
            onClick={() => {
              let current = [...nodes]
              for (const e of clipped) {
                if (current.some((n) => n.ref.type === 'evidence' && n.ref.id === e.id)) continue
                const p = freeSpot(current)
                addBoardNode(c.id, { type: 'evidence', id: e.id }, p.x, p.y)
                current = [
                  ...current,
                  { id: e.id, caseId: c.id, ref: { type: 'evidence', id: e.id }, x: p.x, y: p.y },
                ]
              }
              onBoard()
            }}
          >
            Open them on the board →
          </Button>
        </>
      )}
    </aside>
  )
}
