// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Dramatis Personæ (frame 07): trait-first cards, so people are remembered the way readers
// remember them ("the nosy cook"), with role stamps, filters, search, and every linked clue.
import { useMemo, useState } from 'react'
import { useCaseUi } from '../../app/caseUi'
import { Button } from '../../components/Button'
import { Choice } from '../../components/Choice'
import { EmptyState } from '../../components/EmptyState'
import { Search } from '../../components/icons'
import { Portrait } from '../../components/Portrait'
import { Stamp } from '../../components/Stamp'
import { cx } from '../../lib/cx'
import { useCaseCharacters, useCurrentCase } from '../../store/hooks'
import { useStore } from '../../store/store'
import type { Character, Evidence } from '../../store/types'
import { CharacterDetail } from './CharacterDetail'
import { NEW_CHARACTER } from './CharacterEditor'
import s from './Cast.module.css'

type Filter = 'all' | 'suspects' | 'witnesses' | 'key'
type Order = 'role' | 'first' | 'notes'

const isKey = (p: Character) => p.role === 'victim' || p.role === 'other'
const NONE: string[] = []

export function CastPage() {
  const c = useCurrentCase()
  const ui = useCaseUi()
  const cast = useCaseCharacters(c.id)
  const evidence = useStore((st) => st.evidence)
  const lineup = useStore((st) => st.lineups[c.id]?.rankedSuspectIds ?? NONE)
  const [filter, setFilter] = useState<Filter>('all')
  const [order, setOrder] = useState<Order>('role')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const notesFor = useMemo(() => {
    const m = new Map<string, Evidence[]>()
    for (const e of Object.values(evidence)) {
      if (e.caseId !== c.id) continue
      const ids = new Set([...e.characterIds, ...(e.saidBy ? [e.saidBy] : [])])
      ids.forEach((id) => m.set(id, [...(m.get(id) ?? []), e]))
    }
    return m
  }, [evidence, c.id])

  const rank = (p: Character) => (p.role === 'suspect' ? lineup.indexOf(p.id) : -1)
  const roleOrder = (p: Character) =>
    p.role === 'suspect' ? 0 : p.role === 'witness' ? 1 : p.role === 'victim' ? 2 : 3
  const q = query.trim().toLowerCase()
  const shown = cast
    .filter((p) =>
      filter === 'all'
        ? true
        : filter === 'suspects'
          ? p.role === 'suspect'
          : filter === 'witnesses'
            ? p.role === 'witness'
            : isKey(p),
    )
    .filter((p) => !q || `${p.name} ${p.trait} ${p.notes}`.toLowerCase().includes(q))
    .sort((a, b) => {
      if (order === 'first') return a.firstChapter - b.firstChapter || a.name.localeCompare(b.name)
      if (order === 'notes')
        return (
          (notesFor.get(b.id)?.length ?? 0) - (notesFor.get(a.id)?.length ?? 0) ||
          a.name.localeCompare(b.name)
        )
      const r = roleOrder(a) - roleOrder(b)
      if (r) return r
      if (a.role === 'suspect') return rank(a) - rank(b)
      return a.firstChapter - b.firstChapter
    })
  const leadSuspect = lineup[0]

  return (
    <div className={s.page}>
      <div className={s.head}>
        <div>
          <h1 className={s.title}>Dramatis Personæ</h1>
          <p className={s.sub}>
            Everyone in the story worth watching. Mark who is a suspect, a witness or a key figure.
          </p>
        </div>
        <div className={s.headRight}>
          <label className={s.search}>
            <span className="visually-hidden">Search by name or by trait</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or by trait"
              className={s.searchInput}
            />
            <Search size={14} strokeWidth={1.5} aria-hidden="true" />
          </label>
          <Button onClick={() => ui.openCharacter(NEW_CHARACTER)}>+ Enter a new person</Button>
        </div>
      </div>

      <div className={s.bar}>
        <Choice
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: cast.length },
            {
              value: 'suspects',
              label: 'Suspects',
              count: cast.filter((p) => p.role === 'suspect').length,
            },
            {
              value: 'witnesses',
              label: 'Witnesses',
              count: cast.filter((p) => p.role === 'witness').length,
            },
            { value: 'key', label: 'Key figures', count: cast.filter(isKey).length },
          ]}
        />
        <Choice
          label="Order"
          size="s"
          value={order}
          onChange={setOrder}
          options={[
            { value: 'role', label: 'Role' },
            { value: 'first', label: 'First seen' },
            { value: 'notes', label: 'Notes' },
          ]}
        />
      </div>

      {cast.length === 0 ? (
        <EmptyState
          title="Nobody in the cast yet"
          action={
            <Button onClick={() => ui.openCharacter(NEW_CHARACTER)}>+ Enter a new person</Button>
          }
        >
          Add people the way you remember them: “the nosy cook”, “the much-younger husband”. The
          name can come later.
        </EmptyState>
      ) : shown.length === 0 ? (
        <EmptyState title="No one matches">Try another name or trait, or show everyone.</EmptyState>
      ) : (
        <ul className={s.grid}>
          {shown.map((p) => {
            const n = notesFor.get(p.id)?.length ?? 0
            const r = rank(p)
            const stamped =
              (p.role === 'suspect' && r >= 0) || p.role === 'witness' || p.role === 'victim'
            return (
              <li
                key={p.id}
                className={cx(s.card, p.id === leadSuspect && s.lead, stamped && s.stamped)}
              >
                <Portrait
                  name={p.name}
                  size="l"
                  // Frame 07: only the top suspect's initials are burgundy; the rest are muted.
                  tone={
                    p.role === 'suspect'
                      ? p.id === leadSuspect
                        ? 'burgundy'
                        : 'faint'
                      : p.role === 'witness'
                        ? 'forest'
                        : 'ink'
                  }
                />
                <div className={s.cardBody}>
                  <h2 className={s.trait}>{p.trait || 'someone'}</h2>
                  <p className={s.name}>{p.name}</p>
                  {p.notes && <p className={s.notes}>{p.notes}</p>}
                  <p className={s.meta}>
                    <span>
                      {n} {n === 1 ? 'note' : 'notes'}
                    </span>
                    <button
                      type="button"
                      className={cx(s.open, 'tap-target')}
                      onClick={() => setOpenId(p.id)}
                      aria-label={`Open ${p.name}`}
                    >
                      Open →
                    </button>
                  </p>
                </div>
                {p.role === 'suspect' && r >= 0 && (
                  <Stamp tone="red" tilt={2} className={s.stamp}>
                    Suspect no. {r + 1}
                  </Stamp>
                )}
                {p.role === 'witness' && (
                  <Stamp tone="forest" tilt={-2} className={s.stamp}>
                    Witness
                  </Stamp>
                )}
                {p.role === 'victim' && (
                  <Stamp tone="ink" tilt={-1} className={s.stamp}>
                    Victim
                  </Stamp>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <button type="button" className={s.addRow} onClick={() => ui.openCharacter(NEW_CHARACTER)}>
        + Enter a new person
      </button>
      <CharacterDetail characterId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}
