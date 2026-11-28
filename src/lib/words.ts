// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Numbers and dates in words, for the newspaper-style copy on the front page.
const SMALL = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
]

export function numberWord(n: number): string {
  return n >= 0 && n <= 20 ? (SMALL[n] as string) : String(n)
}

export function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function plural(n: number, one: string, many: string = one + 's'): string {
  return `${numberWord(n)} ${n === 1 ? one : many}`
}

const ORDINALS = [
  '',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
  'eleventh',
  'twelfth',
  'thirteenth',
  'fourteenth',
  'fifteenth',
  'sixteenth',
  'seventeenth',
  'eighteenth',
  'nineteenth',
  'twentieth',
  'twenty-first',
  'twenty-second',
  'twenty-third',
  'twenty-fourth',
  'twenty-fifth',
  'twenty-sixth',
  'twenty-seventh',
  'twenty-eighth',
  'twenty-ninth',
  'thirtieth',
  'thirty-first',
]

/** "Saturday, the twenty-eighth of November" */
export function dateline(d: Date): string {
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' })
  const month = d.toLocaleDateString('en-GB', { month: 'long' })
  return `${weekday}, the ${ORDINALS[d.getDate()] ?? d.getDate()} of ${month}`
}

/** "Sunday evening" */
export function whenWords(ts: number): string {
  const d = new Date(ts)
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' })
  const h = d.getHours()
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'
  return `${weekday} ${part}`
}
