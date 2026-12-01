// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "What is known at this moment?" (frame 09): pick a time and see who was where, then look at
// one account closely: its status, what doesn't agree with it, your observations, and use it
// in a theory.
import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Menu } from '../../components/Menu'
import { Stamp } from '../../components/Stamp'
import { cx } from '../../lib/cx'
import { CATEGORY_LABEL, chapterShort } from '../../lib/display'
import { toRoman } from '../../lib/roman'
import { contains, formatTime, overlaps } from '../../lib/time'
import { useCurrentCase } from '../../store/hooks'
import { selectCaseTheories, selectDoesNotAgreeWith, selectEvidenceAt } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Case, Evidence } from '../../store/types'
import s from './Moment.module.css'

/** Remount per case, so a picked account never carries over to another case. */
export function TimelineMomentPage() {
  const c = useCurrentCase()
  return <Moment key={c.id} c={c} />
}

function Moment({ c }: { c: Case }) {
  const navigate = useNavigate()
  const raw = Number(useParams().minute)
  const range = c.timelineRange
  const minute = Number.isFinite(raw)
    ? Math.min(30 * 60, Math.max(0, Math.round(raw)))
    : range.start
  const known = useStore(useShallow(selectEvidenceAt(c.id, minute)))
  const people = useStore((st) => st.characters)
  // The account being looked at lives in the URL (?clue=), so a refresh keeps it. It may be one
  // reached through "Does not agree with" that isn't at this exact minute, so look it up in the
  // store rather than among `known`.
  const [params, setParams] = useSearchParams()
  const picked = params.get('clue')
  const pickedClue = useStore((st) => (picked ? st.evidence[picked] : undefined))
  const selected = (pickedClue?.caseId === c.id ? pickedClue : undefined) ?? known[0]
  const setPicked = (id: string | null) => setParams(id ? { clue: id } : {}, { replace: true })
  const short = chapterShort(c.chapterLabel)

  const steps: number[] = []
  for (let m = Math.floor(range.start / 30) * 30; m <= range.end; m += 30) steps.push(m)
  if (!steps.includes(minute)) steps.push(minute)
  steps.sort((a, b) => a - b)
  const inWindow = (m: number) => !!c.crimeWindow && contains(c.crimeWindow, m)
  const [hm, ampm] = formatTime(minute).split(' ')
  const who = (e: Evidence) => {
    const id = e.characterIds.find((x) => x !== e.saidBy) ?? e.characterIds[0] ?? e.saidBy
    return (id && people[id]?.name) || 'Someone'
  }
  const per = (e: Evidence) => {
    if (e.category === 'fact') return ''
    const n = e.saidBy ? people[e.saidBy]?.name.split(' ')[0] : e.sourceNote
    return n ? ` · per ${n}` : ''
  }

  return (
    <div className={s.page}>
      <aside className={s.times}>
        <Link to={`/case/${c.id}/timeline`} className={s.back}>
          ← The chronology
        </Link>
        <p className={s.big}>
          {hm}
          <span className={s.ampm}>{ampm}</span>
        </p>
        <ol className={s.list}>
          {steps.map((m) => (
            <li key={m}>
              <button
                type="button"
                className={cx(s.step, m === minute && s.stepOn)}
                aria-current={m === minute ? 'time' : undefined}
                onClick={() => navigate(`/case/${c.id}/timeline/at/${m}`, { replace: true })}
              >
                {formatTime(m)}
                {inWindow(m) && <span className={s.dagger}>†</span>}
              </button>
            </li>
          ))}
        </ol>
        {c.crimeWindow && <p className={s.footnote}>† within {c.crimeWindow.label}</p>}
      </aside>

      <section className={s.main} aria-labelledby="moment-h">
        <h1 id="moment-h" className={s.title}>
          What is known at this moment?
        </h1>
        {known.length === 0 ? (
          <EmptyState title={`Nothing places anyone at ${formatTime(minute).toLowerCase()}`}>
            Try another time, or give a clipping a time in the story so it shows up here.
          </EmptyState>
        ) : (
          <>
            <ul className={s.grid}>
              {known.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    className={cx(
                      s.entry,
                      e.category === 'fact' ? s.shown : s.claimed,
                      selected?.id === e.id && s.entryOn,
                    )}
                    aria-pressed={selected?.id === e.id}
                    onClick={() => setPicked(e.id)}
                  >
                    <span className={s.place}>
                      {e.location ? cap(e.location) : 'Somewhere unnoted'}
                    </span>
                    <span className={s.who}>{who(e)}</span>
                    <span className={s.meta}>
                      {CATEGORY_LABEL[e.category]}
                      {per(e)} · {short} {toRoman(e.chapter)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className={s.key}>
              <span>Upright type: shown by the story.</span>
              <span>Burgundy: someone’s claim.</span>
            </p>
          </>
        )}
      </section>

      {selected ? (
        <Detail key={selected.id} e={selected} onPick={setPicked} />
      ) : (
        <aside className={s.detail} aria-hidden="true" />
      )}
    </div>
  )
}

function Detail({ e, onPick }: { e: Evidence; onPick: (id: string) => void }) {
  const c = useCurrentCase()
  const short = chapterShort(c.chapterLabel)
  const people = useStore((st) => st.characters)
  const disagree = useStore(useShallow(selectDoesNotAgreeWith(e.id)))
  const theories = useStore(useShallow(selectCaseTheories(c.id)))
  const updateEvidence = useStore((st) => st.updateEvidence)
  const addObservation = useStore((st) => st.addObservation)
  const addSupporting = useStore((st) => st.addSupportingEvidence)
  const [adding, setAdding] = useState(false)
  const [obs, setObs] = useState('')
  const [used, setUsed] = useState<string | null>(null)
  const speaker = e.saidBy ? people[e.saidBy] : undefined
  const overlapsWindow = !!c.crimeWindow && !!e.time && overlaps(e.time, c.crimeWindow)
  const navigate = useNavigate()
  const disagreeSource = (d: Evidence) => {
    if (d.category === 'fact') return ''
    const n = d.saidBy ? people[d.saidBy]?.name.split(' ')[0] : d.sourceNote
    return n ? ` — per ${n}` : ''
  }

  return (
    <aside className={s.detail} aria-label="The account">
      <span className={s.detailRule} aria-hidden="true" />
      <h2 className={cx(s.detailTitle, e.body.length > 70 && s.detailTitleLong)}>{e.body}</h2>
      <p className={s.said}>
        {speaker
          ? `Said by ${speaker.name}, ${speaker.trait}`
          : e.sourceNote
            ? `From ${e.sourceNote}`
            : 'From your own reading'}{' '}
        · {c.chapterLabel} {toRoman(e.chapter)}
      </p>
      <div className={s.status}>
        <Stamp tone={e.verification === 'verified' ? 'forest' : 'red'}>{e.verification}</Stamp>
        <Menu
          label={<span className={s.change}>change status ▾</span>}
          items={[
            {
              label: 'Verified',
              onSelect: () => updateEvidence(e.id, { verification: 'verified' }),
            },
            {
              label: 'Unverified',
              onSelect: () => updateEvidence(e.id, { verification: 'unverified' }),
            },
          ]}
        />
      </div>
      {overlapsWindow && c.crimeWindow && e.time && (
        <p className={s.ruled}>
          This account overlaps {c.crimeWindow.label}, between{' '}
          {formatTime(c.crimeWindow.start).toLowerCase()} and{' '}
          {formatTime(c.crimeWindow.end).toLowerCase().replace(/\.$/, '')}.
        </p>
      )}
      {disagree.length > 0 && (
        <div className={s.block}>
          <h3 className={s.blockH}>Does not agree with</h3>
          {disagree.map((d) => (
            <button key={d.id} type="button" className={s.link} onClick={() => onPick(d.id)}>
              {d.body}
              {disagreeSource(d)}, {short} {toRoman(d.chapter)}
            </button>
          ))}
        </div>
      )}
      <div className={s.block}>
        <h3 className={s.blockH}>Your observations</h3>
        {e.observations.length === 0 && !adding && <p className={s.none}>None yet.</p>}
        {e.observations.map((o) => (
          <p key={o.id} className={s.obs}>
            {o.text} ({short} {toRoman(o.chapter)})
          </p>
        ))}
        {adding ? (
          <form
            className={s.addForm}
            onSubmit={(ev) => {
              ev.preventDefault()
              if (!obs.trim()) return
              addObservation(e.id, obs)
              setObs('')
              setAdding(false)
            }}
          >
            <label className="visually-hidden" htmlFor="obs">
              Your observation
            </label>
            <textarea
              id="obs"
              autoFocus
              rows={2}
              value={obs}
              maxLength={400}
              onChange={(ev) => setObs(ev.target.value)}
              className={s.obsInput}
              placeholder="Is she covering for him?"
            />
            <div className={s.addActions}>
              <Button size="s" type="submit" disabled={!obs.trim()}>
                Add
              </Button>
              <Button variant="quiet" onClick={() => setAdding(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <button type="button" className={s.addObs} onClick={() => setAdding(true)}>
            + Add an observation
          </button>
        )}
      </div>
      <div className={s.use}>
        {used && <p className={s.none}>Added to {used}.</p>}
        {theories.length === 0 ? (
          <Button onClick={() => navigate(`/case/${c.id}/theories`)}>Start a theory →</Button>
        ) : (
          <Menu
            align="right"
            label={<span className={s.useBtn}>Use in a theory →</span>}
            items={theories.map((t) => ({
              label: t.title,
              onSelect: () => {
                addSupporting(t.id, e.id)
                setUsed(t.title)
              },
            }))}
          />
        )}
      </div>
    </aside>
  )
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
