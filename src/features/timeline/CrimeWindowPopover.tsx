// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "Mark the time of death": the reader's own estimate of when the crime happened, which the
// timeline shades (frame 08 shows the band but no control for it, so this is the smallest one
// that fits: two times and a label, in the existing pop-up style). See DECISIONS.md.
import { useState, type RefObject } from 'react'
import { Button } from '../../components/Button'
import { SelectField, TextField } from '../../components/Field'
import { Popover } from '../../components/Popover'
import { formatTime, timeSteps } from '../../lib/time'
import type { Case, TimeRange } from '../../store/types'
import { DEFAULT_WINDOW_LABEL, suggestWindow } from './ranges'
import s from './Timeline.module.css'

const STEPS = timeSteps(12 * 60, 30 * 60, 15)

export function CrimeWindowPopover({
  c,
  onSave,
  onRemove,
  onClose,
  anchorRef,
}: {
  c: Case
  onSave: (w: TimeRange & { label: string }) => void
  onRemove: () => void
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
}) {
  const initial = c.crimeWindow ?? { ...suggestWindow(c.timelineRange), label: '' }
  const [start, setStart] = useState(initial.start)
  const [end, setEnd] = useState(Math.max(initial.end, initial.start))
  const [label, setLabel] = useState(c.crimeWindow ? initial.label : '')
  const valid = end >= start

  return (
    <Popover
      open
      onClose={onClose}
      label="When the crime happened"
      heading="Your estimate"
      anchorRef={anchorRef}
      className={s.windowPop}
    >
      <form
        className={s.windowForm}
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          onSave({ start, end, label: label.trim() || DEFAULT_WINDOW_LABEL })
        }}
      >
        <div className={s.windowTimes}>
          <SelectField
            label="From"
            value={start}
            onChange={(e) => {
              const v = Number(e.target.value)
              setStart(v)
              if (end < v) setEnd(v)
            }}
          >
            {STEPS.map((m) => (
              <option key={m} value={m}>
                {formatTime(m)}
              </option>
            ))}
          </SelectField>
          <SelectField label="Until" value={end} onChange={(e) => setEnd(Number(e.target.value))}>
            {STEPS.filter((m) => m >= start).map((m) => (
              <option key={m} value={m}>
                {formatTime(m)}
              </option>
            ))}
          </SelectField>
        </div>
        <TextField
          label="Call it"
          value={label}
          maxLength={60}
          placeholder={DEFAULT_WINDOW_LABEL}
          onChange={(e) => setLabel(e.target.value)}
        />
        <p className={s.windowHint}>
          Accounts that fall inside it are shaded. Nothing is called a contradiction; you decide.
        </p>
        <div className={s.windowActions}>
          {c.crimeWindow && (
            <Button variant="link" onClick={onRemove}>
              Remove it
            </Button>
          )}
          <Button size="s" type="submit" disabled={!valid}>
            Save
          </Button>
        </div>
      </form>
    </Popover>
  )
}
