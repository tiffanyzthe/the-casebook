// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Small display helpers shared by components.
import type { Category, Certainty } from '../store/types'

export type ClippingVariant = 'fact' | 'testimony' | 'conjecture' | 'unfiled'

export function variantOf(category: Category): ClippingVariant {
  return category === 'inbox' ? 'unfiled' : category
}

export function initials(name: string): string {
  const words = name
    .replace(/^(dr|mr|mrs|ms|miss|sir|det|lady|lord)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return letters.map((w) => (w ?? '').charAt(0).toUpperCase()).join('') || '?'
}

/** Line style per certainty: confirmed solid, suspected dashed, testimony dotted. */
export const DASH: Record<Certainty, string | undefined> = {
  confirmed: undefined,
  suspected: '7 4',
  testimony: '2 3',
}

export const CATEGORY_LABEL: Record<Category, string> = {
  inbox: 'Unfiled',
  fact: 'Fact',
  testimony: 'Testimony',
  conjecture: 'Conjecture',
}

export function chapterShort(label: 'Chapter' | 'Episode' | undefined): string {
  return label === 'Episode' ? 'Ep.' : 'Ch.'
}
