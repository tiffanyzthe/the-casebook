// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// "Revise the case": the theory's argument, motive / means / opportunity (each confirmed or
// suspected, with cited clues), supporting clues and confidence. "Make your case" assembles it
// all into one argument and lists what it still doesn't explain (R8). Deterministic, no AI.
import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { TextArea } from '../../components/Field'
import { Modal } from '../../components/Modal'
import { cx } from '../../lib/cx'
import { toRoman } from '../../lib/roman'
import { selectUnexplained, selectVisibleEvidence } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { Evidence, Theory, TheorySlot } from '../../store/types'
import { EvidencePicker } from './EvidencePicker'
import s from './Theories.module.css'

const SLOTS = [
  { key: 'motive', label: 'Motive', hint: 'Why would they?' },
  { key: 'means', label: 'Means', hint: 'How could they?' },
  { key: 'opportunity', label: 'Opportunity', hint: 'When could they?' },
] as const

export function TheoryEditor({
  theoryId,
  initialView,
  onClose,
}: {
  theoryId: string | null
  initialView: 'revise' | 'case'
  onClose: () => void
}) {
  const t = useStore((st) => (theoryId ? st.theories[theoryId] : undefined))
  const suspect = useStore((st) => (t ? st.characters[t.suspectId] : undefined))
  return (
    <Modal
      open={!!t}
      onClose={onClose}
      title={suspect ? `The case against ${suspect.name}` : 'The case'}
      width={760}
    >
      {t && <Editor key={t.id} t={t} initialView={initialView} onClose={onClose} />}
    </Modal>
  )
}

function Editor({
  t,
  initialView,
  onClose,
}: {
  t: Theory
  initialView: 'revise' | 'case'
  onClose: () => void
}) {
  const c = useStore((st) => st.cases[t.caseId])
  const visible = useStore(useShallow(selectVisibleEvidence(t.caseId, c?.currentChapter ?? 0)))
  const updateTheory = useStore((st) => st.updateTheory)
  const deleteTheory = useStore((st) => st.deleteTheory)
  const [view, setView] = useState(initialView)
  const [draft, setDraft] = useState<Theory>(t)
  const [confirm, setConfirm] = useState(false)
  const options = visible.filter((e) => e.category !== 'conjecture')
  const setSlot = (k: (typeof SLOTS)[number]['key'], patch: Partial<TheorySlot>) =>
    setDraft((d) => ({ ...d, [k]: { ...d[k], ...patch } }))
  const save = () => {
    updateTheory(t.id, {
      argument: draft.argument.trim(),
      motive: draft.motive,
      means: draft.means,
      opportunity: draft.opportunity,
      supportingEvidenceIds: draft.supportingEvidenceIds,
      confidence: draft.confidence,
    })
  }

  return (
    <div>
      <div role="tablist" aria-label="View" className={s.tabs}>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'revise'}
          className={cx(s.tab, view === 'revise' && s.tabOn)}
          onClick={() => setView('revise')}
        >
          Revise the case
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'case'}
          className={cx(s.tab, view === 'case' && s.tabOn)}
          onClick={() => {
            save()
            setView('case')
          }}
        >
          Make your case
        </button>
      </div>

      {view === 'revise' ? (
        <div className={s.form}>
          <TextArea
            label="Your argument, in a few sentences"
            rows={3}
            maxLength={1500}
            value={draft.argument}
            onChange={(e) => setDraft({ ...draft, argument: e.target.value })}
            placeholder="Daniel owed Victor money and wrote the letter…"
          />
          {SLOTS.map(({ key, label, hint }) => (
            <fieldset key={key} className={s.slot}>
              <legend className={s.slotLegend}>
                {label} <span className={s.muted}>{hint}</span>
              </legend>
              <TextArea
                label={`${label}, in your words`}
                rows={1}
                maxLength={400}
                value={draft[key].text}
                onChange={(e) => setSlot(key, { text: e.target.value })}
              />
              <div className={s.statusRow}>
                {(['confirmed', 'suspected'] as const).map((st) => (
                  <Checkbox
                    key={st}
                    type="radio"
                    name={`${key}-status`}
                    label={st === 'confirmed' ? 'Confirmed' : 'Suspected'}
                    checked={draft[key].status === st}
                    onChange={() => setSlot(key, { status: st })}
                  />
                ))}
              </div>
              <EvidencePicker
                label={`${label} clues`}
                options={options}
                value={draft[key].evidenceIds}
                onChange={(ids) => setSlot(key, { evidenceIds: ids })}
              />
            </fieldset>
          ))}
          <fieldset className={s.slot}>
            <legend className={s.slotLegend}>Other supporting clues</legend>
            <EvidencePicker
              label="Supporting clues"
              options={options}
              value={draft.supportingEvidenceIds}
              onChange={(ids) => setDraft({ ...draft, supportingEvidenceIds: ids })}
            />
          </fieldset>
          <label className={s.confRow}>
            <span className={s.confLabel}>My confidence</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={draft.confidence}
              onChange={(e) => setDraft({ ...draft, confidence: Number(e.target.value) })}
              className={s.slider}
            />
            <span className={s.percent}>{draft.confidence} per cent</span>
          </label>
          <div className={s.editorFoot}>
            <Button variant="link" className={s.danger} onClick={() => setConfirm(true)}>
              Delete this hypothesis
            </Button>
            <Button variant="quiet" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                save()
                onClose()
              }}
            >
              Save
            </Button>
          </div>
          <ConfirmDialog
            open={confirm}
            title="Delete this hypothesis?"
            confirmLabel="Delete"
            onCancel={() => setConfirm(false)}
            onConfirm={() => {
              setConfirm(false)
              deleteTheory(t.id)
              onClose()
            }}
          >
            The suspect stays in your lineup and every clue stays filed. Only this hypothesis goes.
          </ConfirmDialog>
        </div>
      ) : (
        <MakeYourCase t={t} onClose={onClose} />
      )}
    </div>
  )
}

function MakeYourCase({ t, onClose }: { t: Theory; onClose: () => void }) {
  const stored = useStore((st) => st.theories[t.id]) ?? t
  const suspect = useStore((st) => st.characters[t.suspectId])
  const evidence = useStore((st) => st.evidence)
  const c = useStore((st) => st.cases[t.caseId])
  const unexplained = useStore(useShallow(selectUnexplained(t.id)))
  const clue = (id: string) => evidence[id]
  const line = (e: Evidence | undefined) =>
    e ? `${e.body} (${c?.chapterLabel ?? 'Chapter'} ${toRoman(e.chapter)})` : ''
  const name = suspect?.name ?? 'the suspect'
  return (
    <div className={s.case}>
      <p className={s.caseKicker}>
        The case against {name}, as of {c?.chapterLabel.toLowerCase()}{' '}
        {toRoman(c?.currentChapter ?? 1)}
      </p>
      <p className={s.caseArgument}>
        {stored.argument || `You haven’t written an argument against ${name} yet.`}
      </p>
      {SLOTS.map(({ key, label }) => {
        const slot = stored[key]
        return (
          <div key={key} className={s.caseSlot}>
            <h3 className={s.caseH}>
              {label}{' '}
              <span className={cx(s.caseStatus, slot.status === 'confirmed' && s.caseConfirmed)}>
                {slot.status}
              </span>
            </h3>
            <p>{slot.text || <span className={s.muted}>Not yet argued.</span>}</p>
            {slot.evidenceIds.length > 0 && (
              <ul className={s.caseCites}>
                {slot.evidenceIds.map((id) => (
                  <li key={id}>{line(clue(id))}</li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
      {stored.supportingEvidenceIds.length > 0 && (
        <div className={s.caseSlot}>
          <h3 className={s.caseH}>And besides</h3>
          <ul className={s.caseCites}>
            {stored.supportingEvidenceIds.map((id) => (
              <li key={id}>{line(clue(id))}</li>
            ))}
          </ul>
        </div>
      )}
      <div className={cx(s.caseSlot, s.caseOpen)}>
        <h3 className={cx(s.caseH, s.leavesH)}>
          What this case doesn’t explain yet · {unexplained.length}
        </h3>
        {unexplained.length === 0 ? (
          <p className={s.muted}>Nothing you have filed so far sits outside this case.</p>
        ) : (
          <ul className={s.caseCites}>
            {unexplained.map((e) => (
              <li key={e.id}>{line(e)}</li>
            ))}
          </ul>
        )}
      </div>
      <p className={s.caseConfidence}>
        You put it at <strong>{stored.confidence} per cent</strong>.
      </p>
      <div className={s.editorFoot}>
        <Button onClick={onClose}>Done</Button>
      </div>
    </div>
  )
}
