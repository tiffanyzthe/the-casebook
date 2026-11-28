// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import type { ReactNode } from 'react'
import { cx } from '../lib/cx'
import s from './Stamp.module.css'

export type StampTone = 'red' | 'forest' | 'ink' | 'burgundy' | 'brown'

export function Stamp({
  tone = 'red',
  tilt = -2,
  children,
  className,
}: {
  tone?: StampTone
  tilt?: number
  children: ReactNode
  className?: string
}) {
  return (
    <span className={cx(s.stamp, s[tone], className)} style={{ transform: `rotate(${tilt}deg)` }}>
      {children}
    </span>
  )
}
