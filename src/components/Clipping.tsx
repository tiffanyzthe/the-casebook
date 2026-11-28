// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// A clipping card (Ed/Clipping): fact, testimony, conjecture or unfiled, default or selected.
// The kinds differ by label and line style, never by colour alone.
import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../lib/cx'
import type { ClippingVariant } from '../lib/display'

export type { ClippingVariant }
import s from './Clipping.module.css'

export interface ClippingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant: ClippingVariant
  label: ReactNode
  children: ReactNode
  caption?: ReactNode
  selected?: boolean
  pinned?: boolean
  tilt?: number
  compact?: boolean
}

export function Clipping({
  variant,
  label,
  children,
  caption,
  selected,
  pinned,
  tilt,
  compact,
  className,
  style,
  ...rest
}: ClippingProps) {
  return (
    <div
      className={cx(s.clip, s[variant], selected && s.selected, compact && s.compact, className)}
      style={tilt ? { ...style, transform: `rotate(${tilt}deg)` } : style}
      {...rest}
    >
      {(selected || pinned) && <span className={s.pin} aria-hidden="true" />}
      <div className={s.label}>{label}</div>
      <div className={s.body}>{children}</div>
      {caption && <div className={s.caption}>{caption}</div>}
    </div>
  )
}
