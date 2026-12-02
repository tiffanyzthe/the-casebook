// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "Previously, in…" (frame 03): a spoiler-safe recap as a two-page spread. Everything on it
// comes through selectVisibleEvidence for the chosen chapter, so nothing later can appear.
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { ButtonLink } from '../../components/Button'
import { Choice } from '../../components/Choice'
import { DropCap } from '../../components/DropCap'
import { EmptyState } from '../../components/EmptyState'
import { Page } from '../../components/Page'
import { cx } from '../../lib/cx'
import { CATEGORY_LABEL } from '../../lib/display'
import { toRoman } from '../../lib/roman'
import { lineupAt, selectVisibleEvidence } from '../../store/selectors'
import { pickData, useStore } from '../../store/store'
import type { Case, Evidence } from '../../store/types'
import { openQuestions, recapProse } from './prose'
import s from './Recap.module.css'

type Group = 'character' | 'time' | 'place'
const GROUPS: Group[] = ['character', 'time', 'place']

export function RecapPage() {
  const caseId = useParams().caseId ?? ''
  const c = useStore((st) => st.cases[caseId])
  if (!c) {
    return (
      <Page>
        <div style={{ paddingTop: 80 }}>
          <EmptyState
            heading="h1"
            title="This case isn't in your casebook"
            action={<ButtonLink to="/">Return to the front page</ButtonLink>}
          >
            It may have been deleted, or the link is from another browser.
          </EmptyState>
        </div>
      </Page>
    )
  }
  return <Recap key={c.id} c={c} />
}

function Recap({ c }: { c: Case }) {
  const caseId = c.id
  const navigate = useNavigate()
  // The chosen chapter and grouping live in the URL (?upto=3&by=place), so a refresh keeps
  // them and switching cases starts fresh. Anything odd in the URL falls back to the defaults.
  const [params, setParams] = useSearchParams()
  const rawUpto = Number(params.get('upto'))
  const upto = Number.isInteger(rawUpto) && rawUpto >= 1 ? rawUpto : null
  const rawGroup = params.get('by') as Group | null
  const group: Group = rawGroup && GROUPS.includes(rawGroup) ? rawGroup : 'time'
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next, { replace: true })
  }
  const chapter = Math.min(upto ?? c.currentChapter, c.totalChapters)
  const visible = useStore(useShallow(selectVisibleEvidence(caseId, chapter)))
  const allPeople = useStore((st) => st.characters)
  const ranked = useStore(useShallow((st) => lineupAt(pickData(st), caseId, chapter)))
  // Only this case's people feed the prose (who counts as the victim, for instance).
  const people = Object.fromEntries(
    Object.entries(allPeople).filter(([, p]) => p.caseId === caseId),
  )

  const prose = recapProse(visible, people, c.chapterLabel, chapter)
  const questions = openQuestions(visible).slice(0, 4)
  const top = ranked
    .map((id) => people[id])
    .filter((p) => !!p && p.firstChapter <= chapter)
    .slice(0, 3)
  const next = Math.min(chapter + 1, c.totalChapters)
  const continueTo = chapter < c.currentChapter ? next : c.currentChapter
  const range = chapter === 1 ? `${c.chapterLabel} I` : `${c.chapterLabel}s I–${toRoman(chapter)}`

  return (
    <div className={s.spread}>
      <section className={s.left} aria-labelledby="recap-title">
        <Link to="/" className={cx(s.back, 'tap-target')}>
          ← The front page
        </Link>
        <div className={s.heading}>
          <p className={s.kicker}>Previously, in</p>
          <h1 id="recap-title" className={s.title}>
            {c.title}
          </h1>
        </div>
        <p className={s.range}>
          {range}, from your own notes.{' '}
          <label className={s.uptoLabel}>
            <span className="visually-hidden">Recap up to</span>
            <select
              className={s.upto}
              value={chapter}
              onChange={(e) => setParam('upto', e.target.value)}
            >
              {Array.from({ length: c.totalChapters }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  up to {c.chapterLabel.toLowerCase()} {toRoman(n)}
                  {n > c.currentChapter
                    ? ' (ahead of you)'
                    : n === c.currentChapter
                      ? ' (where you are)'
                      : ''}
                </option>
              ))}
            </select>
          </label>
        </p>
        <div className={s.prose}>
          {prose.map((p, i) => (i === 0 ? <DropCap key={i}>{p}</DropCap> : <p key={i}>{p}</p>))}
          {top.length > 0 && (
            <p>
              {chapter < c.currentChapter
                ? `On the eve of ${c.chapterLabel.toLowerCase()} ${toRoman(next)}`
                : `As of ${c.chapterLabel.toLowerCase()} ${toRoman(chapter)}`}
              , your lineup stands as follows.
            </p>
          )}
        </div>
        {top.length > 0 && (
          <ol className={s.lineup}>
            {top.map((p, i) => (
              <li key={p?.id}>
                <span className={cx(s.lineupN, i === 0 && s.lineupFirst)}>{i + 1}</span>
                <span>
                  <span className={s.lineupName}>{p?.name}</span>
                  <span className={s.lineupTrait}>{p?.trait}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className={s.questions}>
          <p className={s.qTitle}>Open questions</p>
          {questions.length === 0 ? (
            <p className={s.qNone}>None yet. Hunches that end in a question mark appear here.</p>
          ) : (
            questions.map((q, i) => (
              <p key={i} className={s.q}>
                {q}
              </p>
            ))
          )}
        </div>
        <div className={s.leftFoot}>
          <Choice
            label="Group your notes by"
            size="s"
            value={group}
            onChange={(g) => setParam('by', g)}
            options={[
              { value: 'character', label: 'Character' },
              { value: 'time', label: 'Time' },
              { value: 'place', label: 'Place' },
            ]}
          />
          <span className={s.folio} aria-hidden="true">
            — {toRoman(chapter * 2 + 2).toLowerCase()} —
          </span>
        </div>
      </section>

      <div className={s.gutter} aria-hidden="true" />

      <section className={s.right} aria-labelledby="chrono-h">
        <h2 id="chrono-h" className={s.chronoTitle}>
          {group === 'time'
            ? 'A chronology of your notes'
            : group === 'character'
              ? 'Your notes, by character'
              : 'Your notes, by place'}
        </h2>
        {visible.length === 0 ? (
          <EmptyState title="No notes up to here">
            Capture clues while you read and they’ll be gathered here, chapter by chapter.
          </EmptyState>
        ) : (
          <Chronology visible={visible} group={group} />
        )}
        <div className={s.rightFoot}>
          <button
            type="button"
            className={s.continue}
            onClick={() => navigate(`/case/${c.id}/book?chapter=${continueTo}`)}
          >
            Continue to {c.chapterLabel} {toRoman(continueTo)} →
          </button>
          <span className={s.folio} aria-hidden="true">
            — {toRoman(chapter * 2 + 3).toLowerCase()} —
          </span>
        </div>
      </section>
    </div>
  )
}

function Chronology({ visible, group }: { visible: Evidence[]; group: Group }) {
  const people = useStore((st) => st.characters)
  if (group === 'time') return <Entries list={visible} />
  const groups = new Map<string, Evidence[]>()
  for (const e of visible) {
    const keys =
      group === 'place'
        ? [
            e.location
              ? e.location.charAt(0).toUpperCase() + e.location.slice(1)
              : 'Place not noted',
          ]
        : (() => {
            const ids = [...new Set([...(e.saidBy ? [e.saidBy] : []), ...e.characterIds])]
            return ids.length
              ? ids.map((id) => people[id]?.name ?? 'Someone')
              : ['Nobody in particular']
          })()
    for (const k of keys) groups.set(k, [...(groups.get(k) ?? []), e])
  }
  const names = [...groups.keys()].sort((a, b) =>
    a.startsWith('Place not') || a.startsWith('Nobody')
      ? 1
      : b.startsWith('Place not') || b.startsWith('Nobody')
        ? -1
        : a.localeCompare(b),
  )
  return (
    <div>
      {names.map((n) => (
        <section key={n} className={s.group}>
          <h3 className={s.groupH}>{n}</h3>
          <Entries list={groups.get(n) ?? []} />
        </section>
      ))}
    </div>
  )
}

function Entries({ list }: { list: Evidence[] }) {
  const people = useStore((st) => st.characters)
  return (
    <ol className={s.entries}>
      {list.map((e) => {
        const who = e.saidBy ? people[e.saidBy]?.name : e.sourceNote
        return (
          <li key={e.id} className={cx(s.entry, s[e.category])}>
            <span className={s.entryCh}>{toRoman(e.chapter)}</span>
            <span className={s.entryText}>
              <span className={s.entryCat}>{CATEGORY_LABEL[e.category]}</span>
              <span className={s.entryBody}>{e.body}</span>
              {e.category === 'testimony' && (
                <span className={s.entryWho}>
                  — {who ?? 'source not noted'} · {e.verification}
                </span>
              )}
              {e.category === 'fact' && e.verification === 'verified' && (
                <span className={s.entryWho}>Confirmed</span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
