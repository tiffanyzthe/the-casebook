// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// "Change the source": link a bundled public-domain book or a plain-text file to this case.
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Modal } from '../../components/Modal'
import { deleteMedia, putMedia } from '../../lib/media'
import { useStore } from '../../store/store'
import type { BookSource, Case } from '../../store/types'
import s from './Book.module.css'

type Choice = 'styles' | 'hound' | 'file' | 'none'
const MAX = 5 * 1024 * 1024

export function SourceDialog({
  c,
  open,
  onClose,
}: {
  c: Case
  open: boolean
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose} title="Change the source" width={560}>
      {open && <Form c={c} onClose={onClose} />}
    </Modal>
  )
}

function Form({ c, onClose }: { c: Case; onClose: () => void }) {
  const updateCase = useStore((st) => st.updateCase)
  const current: Choice = c.bookSource
    ? c.bookSource.kind === 'bundled'
      ? c.bookSource.bookId
      : 'file'
    : 'none'
  const [choice, setChoice] = useState<Choice>(current)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setError(null)
    let next: BookSource = null
    if (choice === 'styles' || choice === 'hound') next = { kind: 'bundled', bookId: choice }
    if (choice === 'file') {
      if (!file) {
        if (c.bookSource?.kind === 'upload') {
          onClose()
          return
        }
        setError('Choose a .txt file first.')
        return
      }
      if (!/\.txt$/i.test(file.name) && file.type !== 'text/plain') {
        setError(
          'Casebook can read plain-text (.txt) files. Project Gutenberg offers “Plain Text UTF-8” for every book.',
        )
        return
      }
      if (file.size > MAX) {
        setError('That file is over 5 MB. A whole novel as plain text is usually under 1 MB.')
        return
      }
      setSaving(true)
      try {
        const mediaId = await putMedia(file)
        next = { kind: 'upload', mediaId, fileName: file.name }
      } catch {
        setError('The file couldn’t be stored (browser storage may be full or blocked).')
        setSaving(false)
        return
      }
    }
    if (
      c.bookSource?.kind === 'upload' &&
      (next?.kind !== 'upload' || next.mediaId !== c.bookSource.mediaId)
    ) {
      void deleteMedia(c.bookSource.mediaId)
    }
    updateCase(c.id, { bookSource: next, bookPosition: { chapter: c.currentChapter, page: 0 } })
    onClose()
  }

  return (
    <div className={s.sourceForm}>
      <p className={s.muted}>
        Your highlights are tied to the text, so marks made in one source won’t line up in another.
      </p>
      <Checkbox
        type="radio"
        name="src"
        label="The Mysterious Affair at Styles (public domain, bundled)"
        checked={choice === 'styles'}
        onChange={() => setChoice('styles')}
      />
      <Checkbox
        type="radio"
        name="src"
        label="The Hound of the Baskervilles (public domain, bundled)"
        checked={choice === 'hound'}
        onChange={() => setChoice('hound')}
      />
      <Checkbox
        type="radio"
        name="src"
        label={
          c.bookSource?.kind === 'upload'
            ? `Your file: ${c.bookSource.fileName}`
            : 'A plain-text file (.txt) of your own'
        }
        checked={choice === 'file'}
        onChange={() => setChoice('file')}
      />
      {choice === 'file' && (
        <label className={s.fileRow}>
          <span className={s.muted}>
            {c.bookSource?.kind === 'upload' ? 'Replace it with:' : 'Choose the file:'}
          </span>
          <input
            type="file"
            accept=".txt,text/plain"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
      )}
      <Checkbox
        type="radio"
        name="src"
        label="No book: just my notes"
        checked={choice === 'none'}
        onChange={() => setChoice('none')}
      />
      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <div className={s.sourceFoot}>
        <Button variant="quiet" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? 'Linking…' : 'Use this source'}
        </Button>
      </div>
    </div>
  )
}
