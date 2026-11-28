// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
const NUMERALS: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

/** 1 → "I", 14 → "XIV". Numbers outside 1–3999 fall back to digits. */
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return String(n)
  let out = ''
  let rest = n
  for (const [value, sym] of NUMERALS) {
    while (rest >= value) {
      out += sym
      rest -= value
    }
  }
  return out
}
