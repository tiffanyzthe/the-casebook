// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// "Replay my lineup, chapter by chapter": step through the ranking as it stood at each chapter.
import { useState } from 'react'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Modal } from '../../components/Modal'
import { toRoman } from '../../lib/roman'
import { useStore } from '../../store/store'
import s from './Theories.module.css'

export function ReplayLineup({
  caseId,
  open,
  onClose,
}: {
  caseId: string
  open: boolean
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} title="Your lineup, chapter by chapter" width={560}>
      {open && <Replay caseId={caseId} onClose={onClose} />}
    </Modal>
  )
}

function Replay({ caseId, onClose }: { caseId: string; onClose: () => void }) {
  const lineup = useStore((st) => st.lineups[caseId])
  const c = useStore((st) => st.cases[caseId])
  const people = useStore((st) => st.characters)
  const history = (lineup?.history ?? []).filter((h) => h.rankedSuspectIds.length > 0)
  const [i, setI] = useState(Math.max(0, history.length - 1))
  if (!c || history.length === 0) {
    return (
      <EmptyState title="Nothing to replay yet" action={<Button onClick={onClose}>Done</Button>}>
        Each time you re-rank your suspects, Casebook remembers the order for that{' '}
        {c?.chapterLabel.toLowerCase() ?? 'chapter'}.
      </EmptyState>
    )
  }
  const step = history[Math.min(i, history.length - 1)]
  if (!step) return null
  return (
    <div className={s.replay}>
      <p className={s.replayAt}>
        {c.chapterLabel} {toRoman(step.chapter)}
      </p>
      <ol className={s.replayList}>
        {step.rankedSuspectIds.map((id, n) => (
          <li key={id}>
            <span className={s.rank}>{n + 1}</span>
            <span>
              <strong>{people[id]?.name ?? 'Removed from the cast'}</strong>{' '}
              <em className={s.muted}>{people[id]?.trait}</em>
            </span>
          </li>
        ))}
      </ol>
      <div className={s.replayNav}>
        <Button
          variant="outline"
          size="s"
          onClick={() => setI((x) => Math.max(0, x - 1))}
          disabled={i === 0}
        >
          ← Earlier
        </Button>
        <span className={s.muted}>
          {i + 1} of {history.length}
        </span>
        <Button
          variant="outline"
          size="s"
          onClick={() => setI((x) => Math.min(history.length - 1, x + 1))}
          disabled={i >= history.length - 1}
        >
          Later →
        </Button>
      </div>
    </div>
  )
}
