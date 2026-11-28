// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'
import { PAPERS } from './paper'

const CARD = '#faf6ec'
const INK = '#1c1a17'
const BROWN = '#75654f'
const RED = '#a3392b'
const BURGUNDY = '#6e1e22'

describe('contrast', () => {
  it('computes WCAG ratios', () => {
    expect(contrastRatio('#000', '#fff')).toBe(21)
    expect(contrastRatio('#fff', '#fff')).toBe(1)
  })

  it('keeps card text readable (≥ 4.5:1): cards are always sheet paper', () => {
    for (const fg of [INK, BROWN, RED, BURGUNDY])
      expect(contrastRatio(fg, CARD)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(PAPERS)('text drawn on the $name board is readable', (p) => {
    expect(contrastRatio(p.text, p.colour)).toBeGreaterThanOrEqual(4.5)
  })
})
