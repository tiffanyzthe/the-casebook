// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "Read to CHAPTER VI of XIII ▾": sets the reader's current chapter for the case.
import { useId } from 'react'
import { toRoman } from '../lib/roman'
import { useStore } from '../store/store'
import type { Case } from '../store/types'
import s from './AppShell.module.css'

export function ChapterControl({ c }: { c: Case }) {
  const id = useId()
  const setCurrentChapter = useStore((st) => st.setCurrentChapter)
  const verb =
    c.medium === 'tv'
      ? 'Watched to'
      : c.medium === 'podcast'
        ? 'Heard to'
        : c.medium === 'game'
          ? 'Played to'
          : 'Read to'
  return (
    <span className={s.chapter}>
      <label htmlFor={id} className={s.chapterLabel}>
        {verb}
      </label>
      <select
        id={id}
        className={`${s.chapterSelect} tap-select`}
        value={c.currentChapter}
        onChange={(e) => setCurrentChapter(c.id, Number(e.target.value))}
      >
        {Array.from({ length: c.totalChapters }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>
            {c.chapterLabel.toUpperCase()} {toRoman(n)}
          </option>
        ))}
      </select>
      <span className={s.chapterOf}>of {toRoman(c.totalChapters)}</span>
    </span>
  )
}
