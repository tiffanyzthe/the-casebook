// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { buildSeed } from '../store/seed'
import { detectPeople } from './people'

const cast = Object.values(buildSeed().characters).filter((c) => c.caseId === 'styles')

describe('detectPeople', () => {
  it('finds people by first name, surname-only titles and trait', () => {
    expect(detectPeople('Dorcas overheard a quarrel', cast)).toEqual(['s-dorcas'])
    expect(detectPeople('Dr Bauerstein again', cast)).toContain('s-bauerstein')
    expect(detectPeople('the much-younger husband lied', cast)).toContain('s-alfred')
  })
  it('does not match parts of words', () => {
    expect(detectPeople('Johnson came by', cast)).toEqual([])
  })
})
