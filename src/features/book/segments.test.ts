// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { describe, expect, it } from 'vitest'
import { segments } from './segments'

const m = (id: string, start: number, end: number, createdAt: number) => ({
  id,
  start,
  end,
  createdAt,
})
const view = (text: string, marks: ReturnType<typeof m>[]) =>
  segments(text, marks).map((s) => [s.text, s.mark?.id ?? null, !!s.last])

describe('segments', () => {
  it('leaves unmarked text whole', () => {
    expect(view('abcdef', [])).toEqual([['abcdef', null, false]])
  })

  it('shows the newer mark where two overlap, and keeps both visible', () => {
    expect(view('abcdefghij', [m('old', 1, 5, 1), m('new', 3, 8, 2)])).toEqual([
      ['a', null, false],
      ['bc', 'old', true],
      ['defgh', 'new', true],
      ['ij', null, false],
    ])
  })

  it('shows a newer mark inside an older one, and numbers the older one at its end', () => {
    expect(view('abcdefghij', [m('outer', 0, 10, 1), m('inner', 3, 5, 2)])).toEqual([
      ['abc', 'outer', false],
      ['de', 'inner', true],
      ['fghij', 'outer', true],
    ])
  })

  it('hides an older mark fully covered by a newer one', () => {
    expect(view('abcdef', [m('old', 2, 4, 1), m('new', 1, 5, 2)])).toEqual([
      ['a', null, false],
      ['bcde', 'new', true],
      ['f', null, false],
    ])
  })

  it('keeps adjacent marks separate and ignores marks past the text', () => {
    expect(view('abcdef', [m('a', 0, 2, 1), m('b', 2, 4, 2), m('gone', 3, 99, 3)])).toEqual([
      ['ab', 'a', true],
      ['cd', 'b', true],
      ['ef', null, false],
    ])
  })
})
