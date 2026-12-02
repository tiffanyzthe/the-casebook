// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The running head on every case screen (Ed/Running head): "Casebook  <title>", the chapter
// control, Recap, + CAPTURE, and the I–VI section nav under a double rule.
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { cx } from '../lib/cx'
import s from './RunningHead.module.css'

export interface RunningTab {
  to: string
  numeral: string
  label: string
}

export function RunningHead({
  title,
  right,
  tabs,
  activeIndex,
  homeTo = '/',
}: {
  title: string
  right: ReactNode
  tabs: RunningTab[]
  /** Force the active tab (style guide demos); otherwise the current route decides. */
  activeIndex?: number
  homeTo?: string
}) {
  return (
    <header className={s.head}>
      <div className={s.top}>
        <NavLink
          to={homeTo}
          className={cx(s.brand, 'tap-target')}
          aria-label="Casebook: back to the front page"
        >
          Casebook
        </NavLink>
        <span className={s.title}>{title}</span>
        <div className={s.right}>{right}</div>
      </div>
      <nav className={s.nav} aria-label="Case sections">
        {tabs.map((t, i) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              cx(
                s.tab,
                (activeIndex === undefined ? isActive : activeIndex === i) && s.active,
                'tap-target',
              )
            }
            aria-current={activeIndex === i ? 'page' : undefined}
          >
            <span className={s.numeral}>{t.numeral}.</span> {t.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
