// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The thread pop-up (frames 04b "New thread" and 04c "The thread"): name how two cards are
// linked, how sure you are, where it comes from, and what you make of it.
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { Popover } from '../../components/Popover'
import { cx } from '../../lib/cx'
import type { Certainty } from '../../store/types'
import s from './Board.module.css'
import { suggestionsFor, type End } from './threads'

export interface ThreadDraft {
  label: string
  certainty: Certainty
  source: string
  storySays: string
  interpretation: string
}

export function ThreadPopup({
  isNew,
  sourceName,
  targetName,
  sourceType,
  targetType,
  initial,
  onSave,
  onCancel,
  onRemove,
}: {
  isNew: boolean
  sourceName: string
  targetName: string
  sourceType: End
  targetType: End
  initial: ThreadDraft
  onSave: (d: ThreadDraft) => void
  onCancel: () => void
  onRemove?: () => void
}) {
  const [d, setD] = useState(initial)
  const set = <K extends keyof ThreadDraft>(k: K, v: ThreadDraft[K]) =>
    setD((x) => ({ ...x, [k]: v }))
  const suggestions = suggestionsFor(sourceType, targetType)
  return (
    <Popover
      open
      onClose={onCancel}
      label={isNew ? 'New thread' : 'The thread'}
      className={s.threadPop}
    >
      <p className={s.popName}>{sourceName}</p>
      <label className="visually-hidden" htmlFor="thread-verb">
        How are they linked?
      </label>
      <input
        id="thread-verb"
        className={s.verb}
        value={d.label}
        onChange={(e) => set('label', e.target.value)}
        placeholder="name the link"
        maxLength={40}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSave(d)
        }}
      />
      <p className={s.suggest}>
        Suggested:{' '}
        {suggestions.map((w, i) => (
          <span key={w}>
            {i > 0 && ' · '}
            <button
              type="button"
              className={cx(s.suggestBtn, d.label === w && s.suggestOn)}
              onClick={() => set('label', w)}
            >
              {w}
            </button>
          </span>
        ))}
      </p>
      <p className={s.popTarget}>{targetName}</p>
      <fieldset className={s.popField}>
        <legend className={s.popLabel}>How certain are you?</legend>
        <div className={s.certainty}>
          {(['confirmed', 'suspected', 'testimony'] as Certainty[]).map((k) => (
            <Checkbox
              key={k}
              type="radio"
              name="certainty"
              label={k.charAt(0).toUpperCase() + k.slice(1)}
              checked={d.certainty === k}
              onChange={() => set('certainty', k)}
            />
          ))}
        </div>
      </fieldset>
      <label className={s.popField}>
        <span className={s.popLabel}>Source</span>
        <input
          className={s.popInput}
          value={d.source}
          onChange={(e) => set('source', e.target.value)}
          placeholder="Chapter X, p. 212: Ellie’s statement"
          maxLength={120}
        />
      </label>
      <label className={s.popField}>
        <span className={s.popLabel}>What the story actually says</span>
        <textarea
          className={s.popInput}
          rows={2}
          value={d.storySays}
          onChange={(e) => set('storySays', e.target.value)}
          placeholder="Add what the book says…"
          maxLength={600}
        />
      </label>
      <label className={cx(s.popField, s.interpretation)}>
        <span className={s.interpLabel}>My interpretation</span>
        <textarea
          className={s.interpInput}
          rows={2}
          value={d.interpretation}
          onChange={(e) => set('interpretation', e.target.value)}
          placeholder="What do you make of it?"
          maxLength={600}
        />
      </label>
      <div className={s.popActions}>
        <Button onClick={() => onSave(d)}>{isNew ? 'Pin the thread' : 'Save'}</Button>
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
        {onRemove && (
          <Button variant="link" className={s.remove} onClick={onRemove}>
            Remove thread
          </Button>
        )}
      </div>
    </Popover>
  )
}
