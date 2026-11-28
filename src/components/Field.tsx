// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Form fields in the editorial style: a small italic label over an underlined input.
import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cx } from '../lib/cx'
import s from './Field.module.css'

interface FieldShell {
  label: ReactNode
  hint?: ReactNode
  error?: string
  className?: string
  big?: boolean
}

export function TextField({
  label,
  hint,
  error,
  className,
  big,
  id,
  ...rest
}: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={fid} className={s.label}>
        {label}
      </label>
      <input
        id={fid}
        className={cx(s.input, big && s.l, error && s.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${fid}-err` : undefined}
        {...rest}
      />
      {hint && !error && <span className={s.hint}>{hint}</span>}
      {error && (
        <span id={`${fid}-err`} className={s.error} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

export function TextArea({
  label,
  hint,
  error,
  className,
  big: _big,
  id,
  ...rest
}: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={fid} className={s.label}>
        {label}
      </label>
      <textarea
        id={fid}
        className={cx(s.input, s.area, error && s.invalid)}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {hint && !error && <span className={s.hint}>{hint}</span>}
      {error && (
        <span className={s.error} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}

export function SelectField({
  label,
  hint,
  className,
  big: _big,
  id,
  children,
  ...rest
}: FieldShell & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId()
  const fid = id ?? auto
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={fid} className={s.label}>
        {label}
      </label>
      <select id={fid} className={cx(s.input, s.select)} {...rest}>
        {children}
      </select>
      {hint && <span className={s.hint}>{hint}</span>}
    </div>
  )
}
