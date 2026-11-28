// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Finds which cast members a note mentions, by first name, full name or trait headline.
import type { Character } from '../store/types'

const TITLES = /^(dr|mr|mrs|ms|miss|sir|det|lady|lord|inspector)\.?$/i

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function detectPeople(text: string, cast: Character[]): string[] {
  const hay = text.toLowerCase()
  const found: string[] = []
  for (const c of cast) {
    const parts = c.name.split(/\s+/).filter((p) => p && !TITLES.test(p))
    const keys = [c.name, c.trait, parts[0] ?? ''].filter((k) => k.length >= 3)
    if (keys.some((k) => new RegExp(`\\b${escape(k.toLowerCase())}\\b`).test(hay))) found.push(c.id)
  }
  return found
}

/** "Dorcas, the devoted parlourmaid" */
export function personLabel(c: Character): string {
  return c.trait ? `${c.name}, ${c.trait}` : c.name
}
