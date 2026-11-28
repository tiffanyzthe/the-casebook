// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import type { ReactNode } from 'react'
import { cx } from '../lib/cx'
import s from './Page.module.css'

/** The page column: fixed gutters, capped width, centred. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(s.page, className)}>{children}</div>
}
