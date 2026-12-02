// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "Make the board your own" (frame 04d): paper colour, pattern and thread colour. Changes
// apply as you choose them; "Use this paper for every case" also sets the default.
import type { RefObject } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Popover } from '../../components/Popover'
import { ThreadLine } from '../../components/ThreadLine'
import { cx } from '../../lib/cx'
import { PAPERS, PATTERNS, THREADS } from '../../lib/paper'
import { useStore } from '../../store/store'
import type { Case } from '../../store/types'
import s from './Board.module.css'

export function PaperPopover({
  c,
  onClose,
  anchorRef,
}: {
  c: Case
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
}) {
  const updateCase = useStore((st) => st.updateCase)
  const settings = useStore((st) => st.settings)
  const updateSettings = useStore((st) => st.updateSettings)
  const allCases = useStore((st) => st.cases)
  const everyCase =
    settings.defaultPaper === c.boardBackground &&
    settings.defaultPattern === c.boardPattern &&
    settings.defaultThreadColour === c.threadColour

  const apply = (
    patch: Partial<Pick<Case, 'boardBackground' | 'boardPattern' | 'threadColour'>>,
  ) => {
    updateCase(c.id, patch)
    if (everyCase) {
      const next = {
        ...{
          boardBackground: c.boardBackground,
          boardPattern: c.boardPattern,
          threadColour: c.threadColour,
        },
        ...patch,
      }
      for (const id of Object.keys(allCases)) updateCase(id, next)
      updateSettings({
        defaultPaper: next.boardBackground,
        defaultPattern: next.boardPattern,
        defaultThreadColour: next.threadColour,
      })
    }
  }

  return (
    <Popover
      open
      onClose={onClose}
      label="Make the board your own"
      anchorRef={anchorRef}
      className={s.paperPop}
    >
      <p className={s.popLabel}>Paper</p>
      <div className={s.papers} role="radiogroup" aria-label="Paper">
        {PAPERS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={c.boardBackground === p.id}
            className={cx(s.paperBtn, c.boardBackground === p.id && s.paperOn, 'tap-target')}
            onClick={() => apply({ boardBackground: p.id })}
          >
            <span className={s.paperChip} style={{ background: p.colour }} />
            {p.name}
          </button>
        ))}
      </div>
      <p className={s.popLabel}>Pattern</p>
      <div className={s.inline} role="radiogroup" aria-label="Pattern">
        {PATTERNS.map((p, i) => (
          <span key={p.id}>
            {i > 0 && <span className={s.dot}> · </span>}
            <button
              type="button"
              role="radio"
              aria-checked={c.boardPattern === p.id}
              className={cx(s.textOpt, c.boardPattern === p.id && s.textOptOn)}
              onClick={() => apply({ boardPattern: p.id })}
            >
              {p.name}
            </button>
          </span>
        ))}
      </div>
      <p className={s.popLabel}>Thread colour</p>
      <div className={s.inline} role="radiogroup" aria-label="Thread colour">
        {THREADS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={c.threadColour === t.id}
            className={cx(s.textOpt, s.threadOpt, c.threadColour === t.id && s.textOptOn)}
            onClick={() => apply({ threadColour: t.id })}
          >
            <ThreadLine certainty="confirmed" colour={t.colour} width={24} /> {t.name}
          </button>
        ))}
      </div>
      <div className={s.everyCase}>
        <Checkbox
          label="Use this paper for every case"
          checked={everyCase}
          onChange={(e) => {
            if (e.target.checked) {
              const next = {
                boardBackground: c.boardBackground,
                boardPattern: c.boardPattern,
                threadColour: c.threadColour,
              }
              for (const id of Object.keys(allCases)) updateCase(id, next)
              updateSettings({
                defaultPaper: c.boardBackground,
                defaultPattern: c.boardPattern,
                defaultThreadColour: c.threadColour,
              })
            } else {
              updateSettings({
                defaultPaper: undefined,
                defaultPattern: undefined,
                defaultThreadColour: undefined,
              })
            }
          }}
        />
      </div>
      <div className={s.popActions}>
        <Button onClick={onClose}>Done</Button>
        <Button
          variant="quiet"
          onClick={() =>
            apply({ boardBackground: 'ivory', boardPattern: 'plain', threadColour: 'burgundy' })
          }
        >
          Reset to ivory
        </Button>
      </div>
    </Popover>
  )
}
