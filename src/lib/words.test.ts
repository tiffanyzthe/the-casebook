// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { dateline, numberWord, plural } from './words'

describe('words', () => {
  it('spells small numbers', () => {
    expect(numberWord(0)).toBe('no')
    expect(numberWord(18)).toBe('eighteen')
    expect(numberWord(35)).toBe('35')
    expect(plural(1, 'theory', 'theories')).toBe('one theory')
    expect(plural(2, 'theory', 'theories')).toBe('two theories')
  })
  it('writes a dateline', () => {
    expect(dateline(new Date(2026, 10, 9))).toBe('Monday, the ninth of November')
  })
})
