// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Board paper presets (frame 04d) and the text colour that stays readable on each.
import type { CSSProperties } from 'react'
import type { PaperId, PatternId, ThreadColourId } from '../store/types'

export interface Paper {
  id: PaperId
  name: string
  colour: string
  /** Colour for text drawn straight on the board (hints, drop labels). */
  text: string
  /** Colour for pattern lines. */
  line: string
  dark: boolean
}

export const PAPERS: Paper[] = [
  {
    id: 'ivory',
    name: 'Ivory',
    colour: '#f3ecdd',
    text: '#6e1e22',
    line: 'rgba(117,101,79,0.22)',
    dark: false,
  },
  {
    id: 'parchment',
    name: 'Parchment',
    colour: '#e2d3b2',
    text: '#6e1e22',
    line: 'rgba(117,101,79,0.25)',
    dark: false,
  },
  {
    id: 'kraft',
    name: 'Kraft',
    colour: '#cdb88f',
    text: '#5a171b',
    line: 'rgba(80,62,40,0.25)',
    dark: false,
  },
  {
    id: 'cork',
    name: 'Cork',
    colour: '#ad875a',
    text: '#1c1a17',
    line: 'rgba(40,28,15,0.25)',
    dark: false,
  },
  {
    id: 'slate',
    name: 'Slate',
    colour: '#34312c',
    text: '#f6f0e2',
    line: 'rgba(246,240,226,0.14)',
    dark: true,
  },
]

export const PATTERNS: { id: PatternId; name: string }[] = [
  { id: 'plain', name: 'Plain' },
  { id: 'ruled', name: 'Ruled' },
  { id: 'squared', name: 'Squared' },
  { id: 'dotted', name: 'Dotted' },
]

export const THREADS: { id: ThreadColourId; name: string; colour: string; onDark: string }[] = [
  { id: 'burgundy', name: 'Burgundy', colour: '#a3392b', onDark: '#e08a7c' },
  { id: 'ink', name: 'Ink', colour: '#3b3732', onDark: '#e9e1cf' },
  { id: 'forest', name: 'Forest', colour: '#2f4733', onDark: '#9fc2a3' },
]

export function paperById(id: PaperId): Paper {
  return PAPERS.find((p) => p.id === id) ?? (PAPERS[0] as Paper)
}

export function threadColour(id: ThreadColourId, paper: PaperId): string {
  const t = THREADS.find((x) => x.id === id) ?? (THREADS[0] as (typeof THREADS)[number])
  return paperById(paper).dark ? t.onDark : t.colour
}

/** CSS background for a paper + pattern combination. */
export function boardBackground(paperId: PaperId, pattern: PatternId): CSSProperties {
  const p = paperById(paperId)
  const l = p.line
  switch (pattern) {
    case 'ruled':
      return {
        backgroundColor: p.colour,
        backgroundImage: `linear-gradient(${l} 1px, transparent 1px)`,
        backgroundSize: '100% 28px',
      }
    case 'squared':
      return {
        backgroundColor: p.colour,
        backgroundImage: `linear-gradient(${l} 1px, transparent 1px), linear-gradient(90deg, ${l} 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
      }
    case 'dotted':
      return {
        backgroundColor: p.colour,
        backgroundImage: `radial-gradient(${l} 1.4px, transparent 1.6px)`,
        backgroundSize: '22px 22px',
      }
    case 'plain':
      return { backgroundColor: p.colour }
  }
}
