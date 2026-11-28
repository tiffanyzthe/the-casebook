// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import type { ReactNode } from 'react'
import { cx } from '../lib/cx'
import s from './EmptyState.module.css'

/** What a list says before it has anything in it. Every list in the app has one. */
export function EmptyState({
  title,
  children,
  action,
  className,
  compact,
  heading = 'p',
}: {
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
  compact?: boolean
  /** Use 'h1' when the empty state is the whole page. */
  heading?: 'p' | 'h1' | 'h2'
}) {
  const Title = heading
  return (
    <div className={cx(s.empty, compact && s.compact, className)}>
      <Title className={s.title}>{title}</Title>
      {children && <p className={s.body}>{children}</p>}
      {action && <div className={s.action}>{action}</div>}
    </div>
  )
}
