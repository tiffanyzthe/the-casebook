// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Edit one clue from anywhere (no frame for this; minimal, in the Quick Capture style).
// Every change goes to the one store, so the board, sort, timeline, cast and theories all update.
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { SelectField, TextArea, TextField } from '../../components/Field'
import { MediaView } from '../../components/MediaView'
import { Modal } from '../../components/Modal'
import { CATEGORY_LABEL } from '../../lib/display'
import { personLabel } from '../../lib/people'
import { toRoman } from '../../lib/roman'
import { formatTime, timeSteps } from '../../lib/time'
import { useCaseCharacters } from '../../store/hooks'
import { useStore } from '../../store/store'
import type { Category, Evidence, Verification } from '../../store/types'
import { PinToggle } from '../board/PinToggle'
import s from './ClueEditor.module.css'

export function ClueEditor({
  evidenceId,
  onClose,
}: {
  evidenceId: string | null
  onClose: () => void
}) {
  const e = useStore((st) => (evidenceId ? st.evidence[evidenceId] : undefined))
  return (
    <Modal open={!!evidenceId && !!e} onClose={onClose} title="The clipping" width={680}>
      {e && <ClueForm key={e.id} e={e} onClose={onClose} />}
    </Modal>
  )
}

function ClueForm({ e, onClose }: { e: Evidence; onClose: () => void }) {
  const c = useStore((st) => st.cases[e.caseId])
  const cast = useCaseCharacters(e.caseId)
  const updateEvidence = useStore((st) => st.updateEvidence)
  const deleteEvidence = useStore((st) => st.deleteEvidence)
  const addObservation = useStore((st) => st.addObservation)
  const [draft, setDraft] = useState({
    body: e.body,
    category: e.category,
    saidBy: e.saidBy ?? '',
    sourceNote: e.sourceNote ?? '',
    narratorFlag: e.narratorFlag,
    characterIds: e.characterIds,
    location: e.location ?? '',
    start: e.time?.start ?? ('' as number | ''),
    end: e.time && e.time.end > e.time.start ? e.time.end : ('' as number | ''),
    chapter: e.chapter,
    verification: e.verification,
  })
  const [obs, setObs] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) =>
    setDraft((d) => ({ ...d, [k]: v }))
  if (!c) return null

  const save = () => {
    const body = draft.body.trim()
    if (!body) {
      setError('A clipping needs some words. Delete it instead if it’s no longer useful.')
      return
    }
    const people = new Set(draft.characterIds)
    if (draft.saidBy) people.add(draft.saidBy)
    updateEvidence(e.id, {
      body,
      category: draft.category,
      saidBy: draft.saidBy || undefined,
      sourceNote: draft.sourceNote.trim() || undefined,
      narratorFlag: draft.narratorFlag,
      characterIds: [...people].filter((id) => cast.some((p) => p.id === id)),
      location: draft.location.trim() || undefined,
      time:
        draft.start === ''
          ? undefined
          : {
              start: draft.start,
              end: draft.end !== '' && draft.end > draft.start ? draft.end : draft.start,
            },
      chapter: draft.chapter,
      verification: draft.verification,
    })
    onClose()
  }

  const steps = timeSteps()
  return (
    <div className={s.form}>
      {e.kind !== 'text' && (
        <MediaView kind={e.kind} mediaId={e.mediaId} alt={e.body} className={s.media} />
      )}
      <TextArea
        label={e.kind === 'photo' ? 'Caption' : e.kind === 'voice' ? 'Transcript' : 'The note'}
        value={draft.body}
        onChange={(ev) => set('body', ev.target.value)}
        rows={3}
        maxLength={2000}
        error={error ?? undefined}
      />

      <fieldset className={s.row}>
        <legend className={s.legend}>Filed as</legend>
        {(['inbox', 'fact', 'testimony', 'conjecture'] as Category[]).map((k) => (
          <Checkbox
            key={k}
            type="radio"
            name={`cat-${e.id}`}
            label={k === 'inbox' ? 'Not yet sorted' : CATEGORY_LABEL[k]}
            checked={draft.category === k}
            onChange={() => set('category', k)}
          />
        ))}
      </fieldset>

      <div className={s.grid}>
        <SelectField
          label="Said by"
          value={draft.saidBy}
          onChange={(ev) => set('saidBy', ev.target.value)}
        >
          <option value="">Nobody in particular</option>
          {cast.map((p) => (
            <option key={p.id} value={p.id}>
              {personLabel(p)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Or a source outside the cast"
          value={draft.sourceNote}
          onChange={(ev) => set('sourceNote', ev.target.value)}
          placeholder="the chemist’s assistant"
          maxLength={120}
        />
        <SelectField
          label={`${c.chapterLabel}`}
          value={draft.chapter}
          onChange={(ev) => set('chapter', Number(ev.target.value))}
        >
          {Array.from({ length: c.totalChapters }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {c.chapterLabel} {toRoman(n)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Where"
          value={draft.location}
          onChange={(ev) => set('location', ev.target.value)}
          placeholder="the boudoir"
          maxLength={120}
        />
        <SelectField
          label="From (in the story)"
          value={draft.start}
          onChange={(ev) => set('start', ev.target.value === '' ? '' : Number(ev.target.value))}
        >
          <option value="">No particular time</option>
          {steps.map((m) => (
            <option key={m} value={m}>
              {formatTime(m)}
              {m >= 1440 ? ' (next morning)' : ''}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Until"
          value={draft.end}
          onChange={(ev) => set('end', ev.target.value === '' ? '' : Number(ev.target.value))}
          disabled={draft.start === ''}
        >
          <option value="">A moment</option>
          {steps
            .filter((m) => draft.start !== '' && m > draft.start)
            .map((m) => (
              <option key={m} value={m}>
                {formatTime(m)}
              </option>
            ))}
        </SelectField>
      </div>

      <div className={s.row}>
        <Checkbox
          label="Comes through the narrator (may be biased)"
          checked={draft.narratorFlag}
          onChange={(ev) => set('narratorFlag', ev.target.checked)}
        />
        <span className={s.sep} />
        {(['unverified', 'verified'] as Verification[]).map((v) => (
          <Checkbox
            key={v}
            type="radio"
            name={`ver-${e.id}`}
            label={v === 'verified' ? 'Verified' : 'Unverified'}
            checked={draft.verification === v}
            onChange={() => set('verification', v)}
          />
        ))}
      </div>

      <fieldset className={s.row}>
        <legend className={s.legend}>Who it involves</legend>
        {cast.length === 0 && (
          <span className={s.hint}>No one in the cast yet. Add people on the Cast page.</span>
        )}
        {cast.map((p) => (
          <Checkbox
            key={p.id}
            label={p.name}
            checked={draft.characterIds.includes(p.id) || draft.saidBy === p.id}
            disabled={draft.saidBy === p.id}
            onChange={(ev) =>
              set(
                'characterIds',
                ev.target.checked
                  ? [...draft.characterIds, p.id]
                  : draft.characterIds.filter((x) => x !== p.id),
              )
            }
          />
        ))}
      </fieldset>

      <div className={s.obs}>
        <span className={s.legend}>Your observations</span>
        {e.observations.length === 0 && <span className={s.hint}>None yet.</span>}
        <ul className={s.obsList}>
          {e.observations.map((o) => (
            <li key={o.id}>
              {o.text}{' '}
              <span className={s.hint}>
                ({c.chapterLabel} {toRoman(o.chapter)})
              </span>
            </li>
          ))}
        </ul>
        <div className={s.obsAdd}>
          <TextField
            label="Add an observation"
            value={obs}
            onChange={(ev) => setObs(ev.target.value)}
            maxLength={400}
            placeholder="Is she covering for him?"
          />
          <Button
            variant="outline"
            size="s"
            disabled={!obs.trim()}
            onClick={() => {
              addObservation(e.id, obs)
              setObs('')
            }}
          >
            Add
          </Button>
        </div>
      </div>

      <footer className={s.foot}>
        <Button variant="link" className={s.delete} onClick={() => setConfirm(true)}>
          Delete this clipping
        </Button>
        <PinToggle caseId={e.caseId} refTo={{ type: 'evidence', id: e.id }} />
        <Button variant="quiet" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save}>Save</Button>
      </footer>
      <ConfirmDialog
        open={confirm}
        title="Delete this clipping?"
        confirmLabel="Delete"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          deleteEvidence(e.id)
          onClose()
        }}
      >
        It will also come off the board, the timeline, and any theory that cites it. This can’t be
        undone.
      </ConfirmDialog>
    </div>
  )
}
