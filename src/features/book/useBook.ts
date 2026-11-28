// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Loads the case's linked text: a bundled public-domain book, or a .txt the reader supplied.
import { useEffect, useMemo, useState } from 'react'
import {
  loadBundledBook,
  paginate,
  parsePlainText,
  type BookText,
  type Page,
} from '../../lib/books'
import { getMedia } from '../../lib/media'
import type { BookSource } from '../../store/types'

export type BookState =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; book: BookText }

export function useBook(source: BookSource, retry: number): BookState {
  const key = source
    ? source.kind === 'bundled'
      ? `b:${source.bookId}`
      : `u:${source.mediaId}`
    : 'none'
  const [result, setResult] = useState<{ key: string; retry: number; state: BookState } | null>(
    null,
  )
  useEffect(() => {
    if (!source) return
    let live = true
    const load =
      source.kind === 'bundled'
        ? loadBundledBook(source.bookId)
        : getMedia(source.mediaId).then(async (blob) => {
            if (!blob) throw new Error('The text file is no longer in this browser. Link it again.')
            return parsePlainText(await blob.text(), source.fileName)
          })
    load
      .then((book) => {
        if (!live) return
        setResult({
          key,
          retry,
          state:
            book.chapters.length === 0
              ? { status: 'error', message: 'That file has no readable text.' }
              : { status: 'ready', book },
        })
      })
      .catch((err: unknown) => {
        if (live)
          setResult({
            key,
            retry,
            state: {
              status: 'error',
              message: err instanceof Error ? err.message : 'The book could not be opened.',
            },
          })
      })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, retry])
  if (!source) return { status: 'none' }
  if (!result || result.key !== key || result.retry !== retry) return { status: 'loading' }
  return result.state
}

export interface Pagination {
  pages: Page[][]
  /** Global page number of the first page of each chapter (1-based). */
  firstPage: number[]
  total: number
}

export function usePagination(book: BookText | null): Pagination {
  return useMemo(() => {
    if (!book) return { pages: [], firstPage: [], total: 0 }
    const pages = book.chapters.map((c) => paginate(c.paragraphs))
    const firstPage: number[] = []
    let n = 1
    for (const p of pages) {
      firstPage.push(n)
      n += p.length
    }
    return { pages, firstPage, total: n - 1 }
  }, [book])
}
