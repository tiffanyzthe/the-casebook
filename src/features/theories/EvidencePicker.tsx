// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Choose clues to cite: the ones already cited as removable chips, plus a select to add more.
import { useId } from 'react'
import { toRoman } from '../../lib/roman'
import type { Evidence } from '../../store/types'
import s from './Theories.module.css'

export function EvidencePicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Evidence[]
  value: string[]
  onChange: (ids: string[]) => void
}) {
  const id = useId()
  const chosen = value.map((v) => options.find((o) => o.id === v)).filter((e): e is Evidence => !!e)
  const rest = options.filter((o) => !value.includes(o.id))
  return (
    <div className={s.picker}>
      <ul className={s.chips} aria-label={label}>
        {chosen.map((e) => (
          <li key={e.id} className={s.chip}>
            <span>
              {e.body} <span className={s.muted}>· Ch. {toRoman(e.chapter)}</span>
            </span>
            <button
              type="button"
              className={s.chipX}
              onClick={() => onChange(value.filter((v) => v !== e.id))}
              aria-label={`Remove: ${e.body}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <label className="visually-hidden" htmlFor={id}>
        {label}: add a clue
      </label>
      <select
        id={id}
        className={s.addSelect}
        value=""
        onChange={(e) => {
          if (e.target.value) onChange([...value, e.target.value])
        }}
        disabled={rest.length === 0}
      >
        <option value="">{rest.length ? '+ Cite a clue…' : 'Every clue is cited'}</option>
        {rest.map((e) => (
          <option key={e.id} value={e.id}>
            Ch. {toRoman(e.chapter)} · {e.body.length > 90 ? `${e.body.slice(0, 87)}…` : e.body}
          </option>
        ))}
      </select>
    </div>
  )
}
