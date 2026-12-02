// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The book club (no frame; option (a) from SPEC): pre-loaded members, each with how far they've
// read and the lineup they shared. A lineup stays locked until your chapter reaches theirs.
// Meeting mode lines lineups up side by side and only shows notes that are safe for everyone
// present, through the same spoiler gate as the recap.
import { Link, useSearchParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { Button, ButtonLink } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Stamp } from '../../components/Stamp'
import { cx } from '../../lib/cx'
import { chapterShort } from '../../lib/display'
import { toRoman } from '../../lib/roman'
import { plural, capitalise } from '../../lib/words'
import { useCurrentCase } from '../../store/hooks'
import { isUnlocked, meetingLineup, selectVisibleEvidence } from '../../store/selectors'
import { pickData, useStore } from '../../store/store'
import type { Case, Character } from '../../store/types'
import s from './Club.module.css'

const NONE: string[] = []

function Ranking({ ids, people }: { ids: string[]; people: Record<string, Character> }) {
  const list = ids.map((id) => people[id]).filter((p): p is Character => !!p)
  if (list.length === 0) return <p className={s.muted}>No suspects ranked.</p>
  return (
    <ol className={s.ranking}>
      {list.map((p, i) => (
        <li key={p.id}>
          <span className={cx(s.n, i === 0 && s.nFirst)}>{i + 1}</span>
          <span>
            <span className={s.pName}>{p.name}</span>
            <span className={s.pTrait}>{p.trait}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Remount per case, so meeting mode never carries over to another case. */
export function ClubPage() {
  const c = useCurrentCase()
  return <Club key={c.id} c={c} />
}

function Club({ c }: { c: Case }) {
  const club = useStore((st) => st.clubs[c.id])
  const people = useStore((st) => st.characters)
  const ranked = useStore((st) => st.lineups[c.id]?.rankedSuspectIds ?? NONE)
  const shareLineup = useStore((st) => st.shareLineup)
  // Meeting mode lives in the URL (?meeting=1), so a refresh mid-meeting stays in it.
  const [params, setParams] = useSearchParams()
  const meeting = params.get('meeting') === '1'
  const setMeeting = (on: boolean) => setParams(on ? { meeting: '1' } : {}, { replace: true })
  const members = club?.members ?? []
  const safeChapter = Math.min(c.currentChapter, ...members.map((m) => m.readTo))
  const safeNotes = useStore(useShallow(selectVisibleEvidence(c.id, safeChapter)))
  // In a meeting, your column shows your lineup as it stood at the safe chapter, and only
  // people introduced by then, so a slower reader never learns of a later suspect from it.
  const safeLineup = useStore(useShallow((st) => meetingLineup(pickData(st), c.id, safeChapter)))
  const short = chapterShort(c.chapterLabel)
  const unit = c.chapterLabel
  const when = (ts: number) =>
    new Date(ts).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  if (!club) {
    return (
      <div className={s.empty}>
        <EmptyState
          heading="h1"
          title="No book club for this case"
          action={<ButtonLink to={`/case/${c.id}/board`}>Back to the board</ButtonLink>}
        >
          Clubs come with the demo case <em>The Mysterious Affair at Styles</em>. Notes here stay
          yours alone.
        </EmptyState>
      </div>
    )
  }

  const unlocked = members.filter((m) => isUnlocked(c.currentChapter, m.readTo))
  const slowest = members.find((m) => m.readTo === safeChapter)
  const questions = safeNotes.filter((e) => e.category === 'conjecture' && e.body.includes('?'))
  const claims = safeNotes
    .filter((e) => e.category === 'testimony' && e.verification === 'unverified')
    .slice(-4)

  return (
    <div className={s.page}>
      <header className={s.head}>
        <div>
          <p className={s.kicker}>The book club</p>
          <h1 className={s.title}>{club.name}</h1>
          <p className={s.sub}>
            Now reading <em>{c.title}</em>. Next meeting {club.nextMeeting.weekday}, at {unit}{' '}
            {toRoman(club.nextMeeting.chapter)}. {capitalise(plural(members.length + 1, 'member'))}.
          </p>
        </div>
        <Button
          variant={meeting ? 'outline' : 'ink'}
          onClick={() => setMeeting(!meeting)}
          aria-pressed={meeting}
        >
          {meeting ? 'Leave meeting mode' : 'Meeting mode'}
        </Button>
      </header>

      {!meeting ? (
        <div className={s.grid}>
          <section className={cx(s.card, s.you)} aria-label="You">
            <p className={s.who}>You</p>
            <p className={s.readTo}>
              Read to {unit} {toRoman(c.currentChapter)}
            </p>
            {club.myShare ? (
              <>
                <Stamp tone="forest" tilt={-2}>
                  Shared · locked at {unit} {toRoman(club.myShare.chapter)}
                </Stamp>
                <Ranking ids={club.myShare.rankedSuspectIds} people={people} />
                <p className={s.muted}>
                  Shared {when(club.myShare.sharedAt)}. Members see it once they reach{' '}
                  {unit.toLowerCase()} {toRoman(club.myShare.chapter)}.
                </p>
              </>
            ) : (
              <p className={s.muted}>You haven’t shared your lineup yet.</p>
            )}
            <Button
              size="s"
              variant="outline"
              onClick={() => shareLineup(c.id)}
              disabled={ranked.length === 0}
            >
              {club.myShare ? 'Share my current lineup' : 'Share my lineup'}
            </Button>
            <p className={s.muted}>
              Or from{' '}
              <Link to={`/case/${c.id}/theories`} className="tap-target">
                your theories
              </Link>
              .
            </p>
          </section>
          {members.map((m) => {
            const open = isUnlocked(c.currentChapter, m.readTo)
            return (
              <section key={m.id} className={s.card} aria-label={m.name}>
                <p className={s.who}>{m.name}</p>
                <p className={s.readTo}>
                  Read to {unit} {toRoman(m.readTo)}
                </p>
                {open ? (
                  <>
                    <Ranking ids={m.rankedSuspectIds} people={people} />
                    <p className={s.muted}>Shared {when(m.sharedAt)}.</p>
                  </>
                ) : (
                  <div className={s.locked}>
                    <Stamp tone="red" tilt={-3}>
                      Locked
                    </Stamp>
                    <p>
                      {m.name} is ahead of you. Their lineup opens when you reach{' '}
                      {unit.toLowerCase()} {toRoman(m.readTo)}, so it can’t spoil anything.
                    </p>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      ) : (
        <div className={s.meeting}>
          <p className={s.safe}>
            Safe for everyone: notes up to {unit.toLowerCase()} {toRoman(safeChapter)}
            {slowest && safeChapter < c.currentChapter
              ? ` (${slowest.name} has read to ${unit.toLowerCase()} ${toRoman(slowest.readTo)})`
              : ''}
            .
          </p>
          <div className={s.side}>
            <section className={s.col}>
              <h2 className={s.colH}>You</h2>
              <Ranking ids={safeLineup} people={people} />
              {safeChapter < c.currentChapter && (
                <p className={s.muted}>
                  As it stood at {unit.toLowerCase()} {toRoman(safeChapter)}.
                </p>
              )}
            </section>
            {unlocked.map((m) => (
              <section key={m.id} className={s.col}>
                <h2 className={s.colH}>{m.name}</h2>
                <Ranking ids={m.rankedSuspectIds} people={people} />
              </section>
            ))}
            {members.length > unlocked.length && (
              <section className={cx(s.col, s.colLocked)}>
                <h2 className={s.colH}>Still locked</h2>
                <p className={s.muted}>
                  {members
                    .filter((m) => !unlocked.includes(m))
                    .map((m) => `${m.name} (${unit.toLowerCase()} ${toRoman(m.readTo)})`)
                    .join(', ')}
                </p>
              </section>
            )}
          </div>
          <div className={s.bring}>
            <section>
              <h2 className={s.colH}>Questions to raise</h2>
              {questions.length === 0 ? (
                <p className={s.muted}>No open questions up to here.</p>
              ) : (
                <ul className={s.list}>
                  {questions.map((e) => (
                    <li key={e.id}>
                      {e.body}{' '}
                      <span className={s.muted}>
                        ({short} {toRoman(e.chapter)})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h2 className={s.colH}>Accounts nobody has checked</h2>
              {claims.length === 0 ? (
                <p className={s.muted}>None up to here.</p>
              ) : (
                <ul className={s.list}>
                  {claims.map((e) => (
                    <li key={e.id}>
                      {e.body}{' '}
                      <span className={s.muted}>
                        ({short} {toRoman(e.chapter)})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
