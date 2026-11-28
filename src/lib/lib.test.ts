// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { describe, expect, it } from 'vitest'
import { paginate, pageOfParagraph, parsePlainText } from './books'
import { toRoman } from './roman'
import { formatHour, formatTime, overlaps, parseTime, snap } from './time'

describe('time', () => {
  it('formats evening and small-hours minutes', () => {
    expect(formatTime(1290)).toBe('9:30 P.M.')
    expect(formatTime(1740)).toBe('5:00 A.M.')
    expect(formatTime(720)).toBe('12:00 P.M.')
    expect(formatHour(1260)).toBe('9 P.M.')
  })
  it('parses loose input, putting the small hours after midnight', () => {
    expect(parseTime('9:30 pm')).toBe(1290)
    expect(parseTime('21:30')).toBe(1290)
    expect(parseTime('9pm')).toBe(1260)
    expect(parseTime('5 a.m.')).toBe(1740)
    expect(parseTime('5 a.m.', false)).toBe(300)
    expect(parseTime('25:00')).toBeNull()
    expect(parseTime('nonsense')).toBeNull()
  })
  it('detects overlap and snaps', () => {
    expect(overlaps({ start: 0, end: 10 }, { start: 10, end: 20 })).toBe(true)
    expect(overlaps({ start: 0, end: 9 }, { start: 10, end: 20 })).toBe(false)
    expect(snap(1297)).toBe(1290)
  })
})

describe('roman numerals', () => {
  it('converts', () => {
    expect(toRoman(6)).toBe('VI')
    expect(toRoman(14)).toBe('XIV')
    expect(toRoman(24)).toBe('XXIV')
    expect(toRoman(0)).toBe('0')
  })
})

describe('plain-text books', () => {
  it('splits on chapter headings and drops a contents list', () => {
    const text =
      'Contents\n\nChapter 1\n\nChapter 2\n\n\nCHAPTER 1\nThe Start\n\nFirst para\nwraps here.\n\nSecond.\n\nCHAPTER II.\nNext\n\nThird.'
    const b = parsePlainText(text, 'mine.txt')
    expect(b.title).toBe('mine')
    expect(b.chapters.map((c) => c.title)).toEqual(['The Start', 'Next'])
    expect(b.chapters[0]?.paragraphs).toEqual(['First para wraps here.', 'Second.'])
  })
  it('falls back to sections when there are no headings', () => {
    const text = Array.from({ length: 90 }, (_, i) => `Para ${i}.`).join('\n\n')
    const b = parsePlainText(text, 'plain.txt')
    expect(b.chapters).toHaveLength(3)
    expect(b.chapters[0]?.title).toBe('Section 1')
  })
  it('paginates by size and finds a paragraph’s page', () => {
    const paras = ['a'.repeat(1000), 'b'.repeat(1000), 'c'.repeat(500), 'd'.repeat(2500)]
    const pages = paginate(paras, 1800)
    expect(pages).toEqual([
      { from: 0, to: 1 },
      { from: 1, to: 3 },
      { from: 3, to: 4 },
    ])
    expect(pageOfParagraph(pages, 2)).toBe(1)
    expect(paginate([])).toEqual([{ from: 0, to: 0 }])
  })
})
