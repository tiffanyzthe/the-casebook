// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The ☐ / ☒ box from the frames. Real inputs underneath (checkbox or radio) for keyboards and
// screen readers.
import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '../lib/cx'
import s from './Checkbox.module.css'

export function Checkbox({
  label,
  className,
  type = 'checkbox',
  ...rest
}: { label: ReactNode; type?: 'checkbox' | 'radio' } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
>) {
  return (
    <label className={cx(s.wrap, rest.checked && s.on, rest.disabled && s.disabled, className)}>
      <input type={type} className={s.input} {...rest} />
      <span className={s.box} aria-hidden="true" />
      <span className={s.text}>{label}</span>
    </label>
  )
}
