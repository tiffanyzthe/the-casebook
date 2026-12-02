// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The front page (frame 01): the current case as the lead story, other open cases, the club
// notice, and how Casebook works. Reads as a reading companion, not a game (critique 1).
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, ButtonLink } from '../../components/Button'
import { Choice } from '../../components/Choice'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { DropCap } from '../../components/DropCap'
import { EmptyState } from '../../components/EmptyState'
import { Search, Settings } from '../../components/icons'
import { Menu } from '../../components/Menu'
import { Page } from '../../components/Page'
import { cx } from '../../lib/cx'
import { MEDIA, MYSTERY_TYPES, mediumNoun } from '../../lib/vocabulary'
import { toRoman } from '../../lib/roman'
import { capitalise, dateline, numberWord, plural, whenWords } from '../../lib/words'
import { lineupAt, selectVisibleEvidence } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Case, CaseData, Medium } from '../../store/types'
import s from './Home.module.css'

type Shelf = 'all' | Medium

const SHELVES: { value: Shelf; label: string }[] = [
  { value: 'all', label: 'All' },
  ...MEDIA.map((m) => ({ value: m.id as Shelf, label: m.shelf })),
]

function caseSummary(st: CaseData, c: Case) {
  const evidence = Object.values(st.evidence).filter((e) => e.caseId === c.id)
  const people = Object.values(st.characters).filter((p) => p.caseId === c.id)
  const theories = Object.values(st.theories).filter((t) => t.caseId === c.id)
  const threads = Object.values(st.connections).filter((k) => k.caseId === c.id)
  const visible = selectVisibleEvidence(c.id, c.currentChapter)(st)
  const facts = visible.filter((e) => e.category === 'fact')
  const latestFact = [...facts].sort(
    (a, b) => b.chapter - a.chapter || b.createdAt - a.createdAt,
  )[0]
  const unverified = [...visible]
    .filter((e) => e.category === 'testimony' && e.verification === 'unverified')
    .sort((a, b) => b.chapter - a.chapter || b.createdAt - a.createdAt)[0]
  const inbox = evidence.filter((e) => e.category === 'inbox').length
  const ranked = lineupAt(st, c.id, c.currentChapter)
  const top = ranked[0] ? st.characters[ranked[0]] : undefined
  const suspects = people.filter((p) => p.role === 'suspect').length
  return { evidence, people, theories, threads, latestFact, unverified, inbox, top, suspects }
}

function kicker(c: Case): string {
  const type = MYSTERY_TYPES.find((t) => t.id === c.mysteryType)?.short ?? 'Mystery'
  return `${mediumNoun(c.medium).replace(/^a /, '')} · ${type}`
}

export function HomePage() {
  const st = useStore()
  const navigate = useNavigate()
  const [shelf, setShelf] = useState<Shelf>('all')
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [confirm, setConfirm] = useState<null | 'reset' | 'delete'>(null)

  const all = useMemo(
    () => Object.values(st.cases).sort((a, b) => b.lastOpenedAt - a.lastOpenedAt),
    [st.cases],
  )
  const onShelf = all.filter((c) => shelf === 'all' || c.medium === shelf)
  const lead = onShelf[0]
  const others = onShelf.slice(1)
  const q = query.trim().toLowerCase()
  const results = q
    ? all.filter((c) => {
        if (`${c.title} ${c.author}`.toLowerCase().includes(q)) return true
        return Object.values(st.characters).some(
          (p) => p.caseId === c.id && `${p.name} ${p.trait}`.toLowerCase().includes(q),
        )
      })
    : []
  const clubEntry = Object.values(st.clubs).find((k) => st.cases[k.caseId])
  const clubCase = clubEntry ? st.cases[clubEntry.caseId] : undefined
  const leadSummary = lead ? caseSummary(st, lead) : null

  return (
    <Page>
      <div className={s.dateline}>
        <span className={s.date}>{dateline(new Date())}</span>
        <span className={s.dateRight}>
          <span className={s.count}>
            {all.length === 0 ? 'No cases open' : `${capitalise(plural(all.length, 'case'))} open`}
          </span>
          <Menu
            align="right"
            ariaLabel="Settings"
            label={
              <span className={s.settings}>
                <Settings size={14} strokeWidth={1.5} aria-hidden="true" /> Settings
              </span>
            }
            items={[
              { label: 'Reset demo data…', onSelect: () => setConfirm('reset') },
              {
                label: lead ? `Delete “${lead.title}”…` : 'Delete a case…',
                onSelect: () => setConfirm('delete'),
                disabled: !lead,
                danger: true,
              },
              { label: 'Style guide', onSelect: () => navigate('/styleguide') },
            ]}
          />
        </span>
      </div>

      <header className={s.mast}>
        <h1 className={s.title}>The Casebook</h1>
        <p className={s.motto}>
          An evidence notebook for the murder mysteries you read, watch &amp; play along with
        </p>
      </header>

      <div className={s.bar}>
        <Choice
          label="Shelf"
          dots
          className={s.shelves}
          value={shelf}
          onChange={setShelf}
          options={SHELVES}
        />
        <div className={s.barRight}>
          {searching ? (
            <span className={s.search}>
              <Search size={14} strokeWidth={1.5} aria-hidden="true" />
              <input
                autoFocus
                aria-label="Search the archive"
                className={s.searchInput}
                value={query}
                placeholder="Title, author, or someone in the cast"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQuery('')
                    setSearching(false)
                  }
                }}
              />
              <Button
                variant="link"
                onClick={() => {
                  setQuery('')
                  setSearching(false)
                }}
              >
                Done
              </Button>
            </span>
          ) : (
            <Button variant="link" onClick={() => setSearching(true)}>
              Search the archive
            </Button>
          )}
          <ButtonLink to="/new">+ Open a new case</ButtonLink>
        </div>
      </div>

      {q ? (
        <section className={s.results} aria-label="Search results">
          <h2 className={s.colHead}>Found in the archive · {results.length}</h2>
          {results.length === 0 ? (
            <EmptyState title={`Nothing filed under “${query.trim()}”`}>
              Try a title, an author, or how you remember someone.
            </EmptyState>
          ) : (
            results.map((c) => <OtherCase key={c.id} c={c} st={st} />)
          )}
        </section>
      ) : all.length === 0 ? (
        <div className={s.emptyAll}>
          <EmptyState
            title="Your casebook is empty"
            action={
              <div className={s.emptyActions}>
                <ButtonLink to="/new">+ Open a new case</ButtonLink>
                <Button variant="link" onClick={() => setConfirm('reset')}>
                  Restore the demo cases
                </Button>
              </div>
            }
          >
            Open a case for the mystery you’re reading. Casebook stamps every clue with your
            chapter, so your notes never spoil what’s ahead.
          </EmptyState>
        </div>
      ) : (
        <div className={s.columns}>
          <section className={s.lead} aria-labelledby="lead-title">
            {lead && leadSummary ? (
              <>
                <p className={s.kicker}>
                  Your current case · {mediumNoun(lead.medium)},{' '}
                  {lead.medium === 'tv' ? 'watched' : lead.medium === 'podcast' ? 'heard' : 'read'}{' '}
                  to {lead.chapterLabel.toLowerCase()} {toRoman(lead.currentChapter)}
                </p>
                <h2 id="lead-title" className={s.leadTitle}>
                  <Link to={`/case/${lead.id}/board`}>{lead.title}</Link>
                </h2>
                <p className={s.standfirst}>
                  {leadSummary.latestFact
                    ? leadSummary.latestFact.body
                    : lead.author
                      ? `By ${lead.author}. No facts filed yet.`
                      : 'No facts filed yet.'}
                </p>
                <div className={s.body}>
                  <DropCap className={s.dropPara}>
                    {`You left off on ${whenWords(lead.lastOpenedAt)}, in ${lead.chapterLabel.toLowerCase()} ${numberWord(lead.currentChapter)}, with ${plural(leadSummary.evidence.length, 'note')}, ${plural(leadSummary.suspects, 'person', 'persons')} of interest and ${plural(leadSummary.theories.length, 'working theory', 'working theories')}. ${leadSummary.top ? `${leadSummary.top.name} remains at the top of your lineup.` : 'Nobody is in your lineup yet.'}`}
                  </DropCap>
                  <p>
                    {leadSummary.unverified
                      ? `Still unverified: ${leadSummary.unverified.body.replace(/\.$/, '')}.`
                      : 'Every account you have noted so far is either verified or still to be sorted.'}{' '}
                    {leadSummary.inbox > 0
                      ? `${capitalise(plural(leadSummary.inbox, 'clipping'))} ${leadSummary.inbox === 1 ? 'is' : 'are'} waiting in the in-tray.`
                      : 'The in-tray is empty.'}
                  </p>
                </div>
                <div
                  className={s.progress}
                  aria-label={`${lead.chapterLabel} ${lead.currentChapter} of ${lead.totalChapters}`}
                >
                  <div className={s.ticks} aria-hidden="true">
                    {Array.from({ length: Math.min(lead.totalChapters, 60) }, (_, i) => (
                      <span
                        key={i}
                        className={cx(
                          s.tick,
                          i <
                            Math.round(
                              (lead.currentChapter / lead.totalChapters) *
                                Math.min(lead.totalChapters, 60),
                            ) && s.tickRead,
                        )}
                      />
                    ))}
                  </div>
                  <span className={s.progressLabel}>
                    {lead.chapterLabel} {toRoman(lead.currentChapter)} of{' '}
                    {toRoman(lead.totalChapters)}
                  </span>
                </div>
                <div className={s.actions}>
                  <ButtonLink to={`/case/${lead.id}/board`}>Resume the case</ButtonLink>
                  <ButtonLink variant="link" to={`/case/${lead.id}/recap`}>
                    Read the recap first
                  </ButtonLink>
                </div>
                <div className={s.stats}>
                  <p className={s.colLabel}>The evidence so far</p>
                  <dl className={s.statRow}>
                    {[
                      [leadSummary.evidence.length, 'clippings'],
                      [leadSummary.people.length, 'people'],
                      [leadSummary.threads.length, 'threads'],
                      [leadSummary.theories.length, 'theories'],
                    ].map(([n, label]) => (
                      <div key={label} className={s.stat}>
                        <dt className={s.statLabel}>{label}</dt>
                        <dd className={s.statNum}>{n}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </>
            ) : (
              <EmptyState
                title={`Nothing on the ${SHELVES.find((x) => x.value === shelf)?.label.toLowerCase()} shelf yet`}
                action={<ButtonLink to="/new">+ Open a new case</ButtonLink>}
              >
                Open a case for one, or go back to all your cases.
              </EmptyState>
            )}
          </section>

          <section className={s.others} aria-labelledby="others-h">
            <h2 id="others-h" className={s.colHead}>
              Also under investigation
            </h2>
            {others.length === 0 ? (
              <EmptyState compact title="No other cases open">
                Cases keep their own chapter and evidence, so you can follow several at once.
              </EmptyState>
            ) : (
              others.map((c) => <OtherCase key={c.id} c={c} st={st} />)
            )}
          </section>

          <aside className={s.side}>
            {clubEntry && clubCase && (
              <div className={s.club}>
                <div className={s.clubInner}>
                  <h2 className={s.clubName}>{clubEntry.name}</h2>
                  <p>
                    Now reading <em>{clubCase.title}</em>. Next meeting{' '}
                    {clubEntry.nextMeeting.weekday}, at {clubCase.chapterLabel}{' '}
                    {toRoman(clubEntry.nextMeeting.chapter)}.{' '}
                    {capitalise(plural(clubEntry.members.length + 1, 'member'))}.
                  </p>
                  <Link to={`/case/${clubCase.id}/club`} className={cx(s.clubLink, 'tap-target')}>
                    Open the club →
                  </Link>
                </div>
              </div>
            )}
            <div className={s.howBlock}>
              <h2 className={s.howHead}>How Casebook works</h2>
              <ol className={s.how}>
                {[
                  ['Read', 'Keep the book or episode open beside you.'],
                  ['Clip', 'Save facts, testimony and hunches as you go.'],
                  ['Connect', 'Draw threads between people and evidence.'],
                  ['Reason', 'Test each theory against what you have found.'],
                ].map(([t, d], i) => (
                  <li key={t}>
                    <span className={s.howNum}>{toRoman(i + 1)}.</span>
                    <span>
                      <strong className={s.howTitle}>{t}</strong>
                      <span className={s.howText}>{d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirm === 'reset'}
        title="Reset the demo data?"
        confirmLabel="Reset"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          st.resetDemoData()
          setConfirm(null)
          setShelf('all')
        }}
      >
        This puts back the two demo cases exactly as they started and removes every case, clue and
        theory you have added in this browser.
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'delete' && !!lead}
        title={`Delete “${lead?.title ?? ''}”?`}
        confirmLabel="Delete the case"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (lead) st.deleteCase(lead.id)
          setConfirm(null)
        }}
      >
        Every clipping, person, thread and theory in this case will be removed from this browser.
        This can’t be undone.
      </ConfirmDialog>
    </Page>
  )
}

function OtherCase({ c, st }: { c: Case; st: CaseData }) {
  const sum = caseSummary(st, c)
  return (
    <article className={s.other}>
      <p className={s.otherKicker}>{kicker(c)}</p>
      <h3 className={s.otherTitle}>
        <Link to={`/case/${c.id}/board`}>{c.title}</Link>
      </h3>
      <p className={s.otherBody}>
        {c.chapterLabel} {toRoman(c.currentChapter)} of {toRoman(c.totalChapters)}.{' '}
        {capitalise(plural(sum.evidence.length, 'note'))},{' '}
        {plural(sum.people.length, 'person', 'persons')},{' '}
        {plural(sum.theories.length, 'theory', 'theories')}
        {sum.theories.length === 0 ? ' as yet' : ''}. {sum.latestFact ? sum.latestFact.body : ''}
      </p>
      <Link to={`/case/${c.id}/board`} className={cx(s.resume, 'tap-target')}>
        Resume →
      </Link>
    </article>
  )
}
