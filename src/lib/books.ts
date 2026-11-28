// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Loads the text for The Book: the bundled public-domain JSON (public/books/*.json, made by
// scripts/prepare-book.mjs) or a plain .txt file the reader supplies.

export interface BookChapter {
  number: number
  title: string
  paragraphs: string[]
}

export interface BookText {
  id: string
  title: string
  author: string
  source: string
  chapters: BookChapter[]
}

const cache = new Map<string, Promise<BookText>>()

export function loadBundledBook(bookId: 'styles' | 'hound'): Promise<BookText> {
  const hit = cache.get(bookId)
  if (hit) return hit
  const p = fetch(`${import.meta.env.BASE_URL}books/${bookId}.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`Could not load the book (${r.status})`)
      return r.json() as Promise<BookText>
    })
    .catch((err: unknown) => {
      cache.delete(bookId)
      throw err
    })
  cache.set(bookId, p)
  return p
}

const HEADING = /^\s*(chapter|episode|part|book)\s+([ivxlcdm]+|\d+)\b[.:]?\s*(.*)$/i

/** Splits a plain-text book into chapters by "Chapter N" style headings; falls back to sections. */
export function parsePlainText(text: string, fileName: string): BookText {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const chapters: BookChapter[] = []
  let current: BookChapter | null = null
  let para: string[] = []
  const flush = () => {
    if (!para.length) return
    const p = para.join(' ').replace(/\s+/g, ' ').trim()
    para = []
    if (!p) return
    if (!current) {
      current = { number: 1, title: 'Opening', paragraphs: [] }
      chapters.push(current)
    }
    current.paragraphs.push(p)
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const m = HEADING.exec(line)
    if (m && line.trim().length < 80) {
      flush()
      let title = (m[3] ?? '').trim()
      if (!title) {
        let j = i + 1
        while (j < lines.length && !(lines[j] ?? '').trim()) j++
        const next = (lines[j] ?? '').trim()
        if (next && next.length < 80 && !HEADING.test(next)) {
          title = next
          i = j
        }
      }
      // A front-matter "Opening" with almost nothing in it is usually a contents list: drop it.
      if (
        chapters.length === 1 &&
        chapters[0]?.title === 'Opening' &&
        chapters[0].paragraphs.length < 3
      ) {
        chapters.pop()
      }
      current = {
        number: chapters.length + 1,
        title: title || `${m[1] ?? 'Chapter'} ${m[2] ?? ''}`.trim(),
        paragraphs: [],
      }
      chapters.push(current)
      continue
    }
    if (!line.trim()) flush()
    else para.push(line.trim())
  }
  flush()

  // Headings with nothing under them are a contents list, not chapters.
  const real = chapters.filter((c) => c.paragraphs.length > 0)
  chapters.length = 0
  chapters.push(...real)

  // No headings found: cut into even sections so the reader still has somewhere to go.
  if (chapters.length <= 1) {
    const all = chapters[0]?.paragraphs ?? []
    const size = 40
    const sections: BookChapter[] = []
    for (let i = 0; i < all.length; i += size) {
      sections.push({
        number: sections.length + 1,
        title: `Section ${sections.length + 1}`,
        paragraphs: all.slice(i, i + size),
      })
    }
    return {
      id: 'upload',
      title: fileName.replace(/\.[^.]+$/, ''),
      author: '',
      source: fileName,
      chapters: sections,
    }
  }
  chapters.forEach((c, i) => (c.number = i + 1))
  return {
    id: 'upload',
    title: fileName.replace(/\.[^.]+$/, ''),
    author: '',
    source: fileName,
    chapters,
  }
}

export interface Page {
  /** Paragraph indexes [from, to) within the chapter. */
  from: number
  to: number
}

/** Groups a chapter's paragraphs into pages of roughly `chars` characters. */
export function paginate(paragraphs: string[], chars = 1800): Page[] {
  const pages: Page[] = []
  let from = 0
  let size = 0
  paragraphs.forEach((p, i) => {
    if (size > 0 && size + p.length > chars) {
      pages.push({ from, to: i })
      from = i
      size = 0
    }
    size += p.length
  })
  if (from < paragraphs.length || pages.length === 0) pages.push({ from, to: paragraphs.length })
  return pages
}

export function pageOfParagraph(pages: Page[], paragraph: number): number {
  const i = pages.findIndex((p) => paragraph >= p.from && paragraph < p.to)
  return i < 0 ? 0 : i
}
