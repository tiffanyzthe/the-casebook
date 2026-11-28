// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// One person in full (no frame; a minimal panel in the style of frame 09's side panel):
// relationships in words, notes, and every clue linked to them, straight from the store.
import { useShallow } from 'zustand/react/shallow'
import { useCaseUi } from '../../app/caseUi'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { EvidenceClipping } from '../../components/EvidenceClipping'
import { Modal } from '../../components/Modal'
import { Portrait } from '../../components/Portrait'
import { toRoman } from '../../lib/roman'
import { selectEvidenceForCharacter } from '../../store/selectors'
import { useStore } from '../../store/store'
import { PinToggle } from '../board/PinToggle'
import s from './Cast.module.css'

const ROLE: Record<string, string> = {
  suspect: 'Suspect',
  witness: 'Witness',
  victim: 'Victim',
  other: 'Key figure',
}

export function CharacterDetail({
  characterId,
  onClose,
}: {
  characterId: string | null
  onClose: () => void
}) {
  const p = useStore((st) => (characterId ? st.characters[characterId] : undefined))
  const c = useStore((st) => (p ? st.cases[p.caseId] : undefined))
  const people = useStore((st) => st.characters)
  const clues = useStore(useShallow(selectEvidenceForCharacter(characterId ?? '')))
  const ui = useCaseUi()
  if (!p || !c)
    return (
      <Modal open={false} onClose={onClose} title="">
        {null}
      </Modal>
    )
  const inbound = Object.values(people).filter(
    (o) => o.caseId === p.caseId && o.relationships.some((r) => r.toId === p.id),
  )

  return (
    <Modal open={!!characterId} onClose={onClose} title={p.trait || p.name} width={720}>
      <div className={s.detail}>
        <div className={s.detailHead}>
          <Portrait name={p.name} size="l" />
          <div>
            <p className={s.name}>{p.name}</p>
            <p className={s.detailMeta}>
              {ROLE[p.role]} · first seen in {c.chapterLabel.toLowerCase()}{' '}
              {toRoman(p.firstChapter)}
            </p>
          </div>
        </div>
        {p.notes && <p className={s.detailNotes}>{p.notes}</p>}
        <section>
          <h3 className={s.detailH}>Relationships</h3>
          {p.relationships.length === 0 && inbound.length === 0 ? (
            <p className={s.hint}>None noted yet.</p>
          ) : (
            <ul className={s.rels}>
              {p.relationships.map((r, i) => (
                <li key={`o${i}`}>
                  {p.name} is <em>{r.label}</em> {people[r.toId]?.name ?? 'someone'}
                </li>
              ))}
              {inbound.flatMap((o) =>
                o.relationships
                  .filter((r) => r.toId === p.id)
                  .map((r, i) => (
                    <li key={`i${o.id}${i}`}>
                      {o.name} is <em>{r.label}</em> {p.name}
                    </li>
                  )),
              )}
            </ul>
          )}
        </section>
        <section>
          <h3 className={s.detailH}>
            Every clue linked to {p.name.split(' ')[0]} · {clues.length}
          </h3>
          {clues.length === 0 ? (
            <EmptyState compact title="No clues yet">
              Clues that name them, or that they said, appear here.
            </EmptyState>
          ) : (
            <div className={s.clueList}>
              {clues.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className={s.clueBtn}
                  onClick={() => ui.openClue(e.id)}
                  aria-label={`Open: ${e.body}`}
                >
                  <EvidenceClipping e={e} compact />
                </button>
              ))}
            </div>
          )}
        </section>
        <div className={s.detailActions}>
          <PinToggle caseId={p.caseId} refTo={{ type: 'character', id: p.id }} />
          <Button variant="outline" onClick={() => ui.openCharacter(p.id)}>
            Edit
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </Modal>
  )
}
