// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// "What are you investigating?" (frame 02): where the mystery lives, what sort it is, the
// particulars, and a live preview of how Casebook will speak of it.
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { SelectField, TextField } from '../../components/Field'
import { Page } from '../../components/Page'
import { cx } from '../../lib/cx'
import {
  chapterLabelFor,
  DEFAULT_VOCABULARY,
  MEDIA,
  MYSTERY_TYPES,
  vocabularyFor,
} from '../../lib/vocabulary'
import { useStore } from '../../store/store'
import type { Medium, MysteryType } from '../../store/types'
import s from './NewCase.module.css'

export function NewCasePage() {
  const createCase = useStore((st) => st.createCase)
  const navigate = useNavigate()
  const [medium, setMedium] = useState<Medium>('book')
  const [type, setType] = useState<MysteryType>('whodunit')
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [count, setCount] = useState('12')
  const [progress, setProgress] = useState(1)
  const [errors, setErrors] = useState<{ title?: string; count?: string }>({})

  const label = chapterLabelFor(medium)
  const total = Number(count)
  const totalOk = Number.isInteger(total) && total >= 1 && total <= 999
  const vocab = vocabularyFor(type)
  const progressWord = MEDIA.find((m) => m.id === medium)?.progress ?? 'Read as far as'
  const name = title.trim() || 'your case'

  const changes: [string, string][] = [
    ...(label !== 'Chapter'
      ? ([['Chapter X', `${label} ${Math.min(progress, totalOk ? total : progress)}`]] as [
          string,
          string,
        ][])
      : []),
    ...(vocab.crime !== DEFAULT_VOCABULARY.crime
      ? ([['the murder', vocab.crime]] as [string, string][])
      : []),
    ...(vocab.nightOf !== DEFAULT_VOCABULARY.nightOf
      ? ([['The night of', vocab.nightOf]] as [string, string][])
      : []),
    ...(vocab.victim !== DEFAULT_VOCABULARY.victim
      ? ([['the victim', vocab.victim]] as [string, string][])
      : []),
    ...(vocab.question !== DEFAULT_VOCABULARY.question
      ? ([['Who did it?', vocab.question]] as [string, string][])
      : []),
  ]

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = {
      title: title.trim() ? undefined : 'Give the case a title.',
      count: totalOk ? undefined : `Enter how many ${label.toLowerCase()}s, from 1 to 999.`,
    }
    setErrors(next)
    if (next.title || next.count) return
    const id = createCase({
      title: title.trim(),
      author: author.trim(),
      medium,
      mysteryType: type,
      chapterLabel: label,
      totalChapters: total,
      currentChapter: Math.min(progress, total),
    })
    if (type !== 'whodunit' && type !== 'locked-room') {
      useStore.getState().updateCase(id, { timelineTitle: vocab.nightOf })
    }
    navigate(`/case/${id}/board`)
  }

  return (
    <Page className={s.page}>
      <div className={s.top}>
        <Link to="/" className={cx(s.back, 'tap-target')}>
          ← Return to the front page
        </Link>
      </div>
      <div className={s.layout}>
        <form className={s.form} onSubmit={submit} noValidate>
          <h1 className={s.h1}>What are you investigating?</h1>

          <fieldset className={s.section}>
            <legend className={s.legend}>
              <span className={s.sect}>§ 1</span> Where the mystery lives
            </legend>
            <div className={s.media}>
              {MEDIA.map((m) => (
                <Checkbox
                  key={m.id}
                  type="radio"
                  mark="x"
                  name="medium"
                  label={m.label}
                  checked={medium === m.id}
                  onChange={() => setMedium(m.id)}
                  className={s.medium}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={s.section}>
            <legend className={s.legend}>
              <span className={s.sect}>§ 2</span> What sort of mystery
            </legend>
            <div className={s.types}>
              {MYSTERY_TYPES.map((t, i) => (
                <span key={t.id} className={s.typeCell}>
                  <button
                    type="button"
                    aria-pressed={type === t.id}
                    className={cx(s.type, type === t.id && s.typeOn, 'tap-target')}
                    onClick={() => setType(t.id)}
                  >
                    {t.label}
                  </button>
                  {/* The slash follows its option, so a wrapped line never starts with one. */}
                  {i < MYSTERY_TYPES.length - 1 && (
                    <span className={s.slash} aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </fieldset>

          <fieldset className={s.section}>
            <legend className={s.legend}>
              <span className={s.sect}>§ 3</span> Particulars
            </legend>
            <div className={s.particulars}>
              <TextField
                label="Title"
                big
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                error={errors.title}
                placeholder="The Lantern Room"
              />
              <TextField
                label={`${label}s`}
                big
                inputMode="numeric"
                value={count}
                onChange={(e) => setCount(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
                error={errors.count}
              />
              <SelectField
                label={progressWord}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className={s.progress}
              >
                {Array.from({ length: totalOk ? total : 1 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {label} {n}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className={s.authorRow}>
              <TextField
                label={medium === 'book' ? 'Author' : 'By (writer, studio or host)'}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                maxLength={120}
                placeholder={medium === 'book' ? 'Agatha Christie' : 'Optional'}
              />
            </div>
          </fieldset>

          <div className={s.actions}>
            <Button type="submit">File the case →</Button>
            <Button variant="quiet" onClick={() => navigate('/')}>
              Cancel
            </Button>
          </div>
        </form>

        <aside className={s.aside} aria-live="polite">
          <h2 className={s.asideTitle}>How Casebook will speak of {name}</h2>
          {changes.length === 0 ? (
            <p className={s.same}>
              In its usual words: chapters, the murder, the night of, the victim, and who did it.
            </p>
          ) : (
            <ul className={s.changes}>
              {changes.map(([from, to]) => (
                <li key={from}>
                  <s className={s.from}>{from}</s>
                  <span className={s.arrow} aria-hidden="true">
                    →
                  </span>
                  <span className="visually-hidden">becomes</span>
                  <span>{to}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Page>
  )
}
