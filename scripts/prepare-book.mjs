// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Turns a Project Gutenberg plain-text file into the chapter JSON the reader loads.
// Usage: node scripts/prepare-book.mjs <raw.txt> <id> "<title>" "<author>" <ebook-number>
// Strips the Project Gutenberg header, licence and trademark text (allowed by the PG licence
// when the trademark isn't used) and keeps only the chapters.
import { readFileSync, writeFileSync } from 'node:fs'

const [raw, id, title, author, ebook] = process.argv.slice(2)
if (!raw || !id || !title || !author || !ebook) {
  console.error('Usage: node scripts/prepare-book.mjs <raw.txt> <id> "<title>" "<author>" <ebook>')
  process.exit(1)
}

const text = readFileSync(raw, 'utf8').replace(/\r\n/g, '\n')
const start = text.indexOf('\n', text.indexOf('*** START OF'))
const end = text.indexOf('*** END OF')
const body = text.slice(start, end).split('\n')

const HEADING = /^\s*chapter\s+([ivxlc]+|\d+)\.\s*$/i
const SMALL = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'upon'])

function titleCase(s) {
  if (s !== s.toUpperCase()) return s.trim()
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^([“"'(]?)(\p{L})/u, (_, p, c) => p + c.toUpperCase())))
    .join(' ')
    .replace(/\bIi\b/g, 'II')
}

const chapters = []
let current = null
let para = []
const flush = () => {
  if (current && para.length) {
    const p = para.join(' ').replace(/\s+/g, ' ').replace(/_/g, '').trim()
    if (p && p !== 'THE END') current.paragraphs.push(p)
  }
  para = []
}

for (let i = 0; i < body.length; i++) {
  const line = body[i] ?? ''
  if (HEADING.test(line)) {
    flush()
    let j = i + 1
    while (j < body.length && !(body[j] ?? '').trim()) j++
    current = { number: chapters.length + 1, title: titleCase(body[j] ?? ''), paragraphs: [] }
    chapters.push(current)
    i = j
    continue
  }
  if (!current) continue
  if (!line.trim()) flush()
  else para.push(line.trim())
}
flush()

const out = { id, title, author, source: `Project Gutenberg eBook #${ebook}`, chapters }
writeFileSync(`public/books/${id}.json`, JSON.stringify(out))
console.log(`${id}: ${chapters.length} chapters, ${chapters.reduce((n, c) => n + c.paragraphs.length, 0)} paragraphs`)
for (const c of chapters) console.log(`  ${c.number}. ${c.title} (${c.paragraphs.length})`)
