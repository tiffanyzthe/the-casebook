// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { cx } from '../lib/cx'
import { initials } from '../lib/display'
import s from './Portrait.module.css'

export type PortraitTone = 'ink' | 'burgundy' | 'forest' | 'faint'

export function Portrait({
  name,
  tone = 'ink',
  size = 'm',
  className,
}: {
  name: string
  tone?: PortraitTone
  size?: 's' | 'm' | 'l'
  className?: string
}) {
  return (
    <span className={cx(s.portrait, s[tone], s[size], className)} aria-hidden="true">
      {initials(name)}
    </span>
  )
}
