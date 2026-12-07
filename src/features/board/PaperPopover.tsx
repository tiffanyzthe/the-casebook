// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "Make the board your own" (frame 04d): the paper colour (patterns and thread colours were cut
// 2026-12-02 to keep the app simple; saved choices still apply). Changes
// apply as you choose them; "Use this paper for every case" also sets the default.
import type { RefObject } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Popover } from '../../components/Popover'
import { cx } from '../../lib/cx'
import { PAPERS } from '../../lib/paper'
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
