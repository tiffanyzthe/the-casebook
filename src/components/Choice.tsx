// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// A row of small-caps options with an underline on the active one ("ALL · NOVELS",
// "CHAPTER PERSON NEWEST"). Buttons with aria-pressed, so it works from the keyboard.
import type { ReactNode } from 'react'
import { cx } from '../lib/cx'
import s from './Choice.module.css'

export interface ChoiceOption<T extends string> {
  value: T
  label: ReactNode
  count?: number
}

export function Choice<T extends string>({
  options,
  value,
  onChange,
  label,
  dots,
  className,
  size = 'm',
}: {
  options: ChoiceOption<T>[]
  value: T
  onChange: (v: T) => void
  label: string
  dots?: boolean
  className?: string
  size?: 's' | 'm'
}) {
  return (
    <div role="group" aria-label={label} className={cx(s.row, s[size], className)}>
      {options.map((o, i) => (
        <span key={o.value} className={s.cell}>
          {dots && i > 0 && (
            <span className={s.dot} aria-hidden="true">
              ·
            </span>
          )}
          <button
            type="button"
            aria-pressed={o.value === value}
            className={cx(s.option, o.value === value && s.active, 'tap-target')}
            onClick={() => onChange(o.value)}
          >
            {o.label}
            {o.count !== undefined && <span className={s.count}> ({o.count})</span>}
          </button>
        </span>
      ))}
    </div>
  )
}
