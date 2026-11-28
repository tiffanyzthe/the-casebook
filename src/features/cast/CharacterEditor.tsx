// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Add or edit a person (no frame for the form; minimal, in the Quick Capture style).
// Pass characterId "new" to add someone.
import { useState } from 'react'
import { Button } from '../../components/Button'
import { Checkbox } from '../../components/Checkbox'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { SelectField, TextArea, TextField } from '../../components/Field'
import { Modal } from '../../components/Modal'
import { toRoman } from '../../lib/roman'
import { useCaseCharacters } from '../../store/hooks'
import { useStore } from '../../store/store'
import type { Character, Relationship, Role } from '../../store/types'
import { PinToggle } from '../board/PinToggle'
import s from '../capture/ClueEditor.module.css'

export const NEW_CHARACTER = 'new'

const ROLES: { id: Role; label: string }[] = [
  { id: 'suspect', label: 'Suspect' },
  { id: 'witness', label: 'Witness' },
  { id: 'victim', label: 'Victim' },
  { id: 'other', label: 'Key figure' },
]

export function CharacterEditor({
  caseId,
  characterId,
  onClose,
}: {
  caseId: string
  characterId: string | null
  onClose: () => void
}) {
  const existing = useStore((st) =>
    characterId && characterId !== NEW_CHARACTER ? st.characters[characterId] : undefined,
  )
  const open = characterId === NEW_CHARACTER || !!existing
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existing ? 'Edit this person' : 'Enter a new person'}
      width={640}
    >
      {open && (
        <CharacterForm
          key={characterId ?? 'x'}
          caseId={caseId}
          existing={existing}
          onClose={onClose}
        />
      )}
    </Modal>
  )
}

function CharacterForm({
  caseId,
  existing,
  onClose,
}: {
  caseId: string
  existing?: Character
  onClose: () => void
}) {
  const c = useStore((st) => st.cases[caseId])
  const cast = useCaseCharacters(caseId)
  const addCharacter = useStore((st) => st.addCharacter)
  const updateCharacter = useStore((st) => st.updateCharacter)
  const deleteCharacter = useStore((st) => st.deleteCharacter)
  const [name, setName] = useState(existing?.name ?? '')
  const [trait, setTrait] = useState(existing?.trait ?? '')
  const [role, setRole] = useState<Role>(existing?.role ?? 'suspect')
  const [first, setFirst] = useState(existing?.firstChapter ?? c?.currentChapter ?? 1)
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [rels, setRels] = useState<Relationship[]>(existing?.relationships ?? [])
  const [errors, setErrors] = useState<{ name?: string; trait?: string }>({})
  const [confirm, setConfirm] = useState(false)
  if (!c) return null
  const others = cast.filter((p) => p.id !== existing?.id)

  const save = () => {
    const next = {
      name: name.trim()
        ? undefined
        : 'Give them a name, even a placeholder like “the man in the cab”.',
      trait: trait.trim() ? undefined : 'How will you remember them? e.g. “the nosy cook”.',
    }
    setErrors(next)
    if (next.name || next.trait) return
    const relationships = rels
      .filter((r) => r.toId && r.label.trim())
      .map((r) => ({ toId: r.toId, label: r.label.trim() }))
    if (existing) {
      updateCharacter(existing.id, {
        name: name.trim(),
        trait: trait.trim(),
        role,
        firstChapter: first,
        notes: notes.trim(),
        relationships,
      })
    } else {
      addCharacter({
        caseId,
        name: name.trim(),
        trait: trait.trim(),
        role,
        firstChapter: first,
        notes: notes.trim(),
        relationships,
      })
    }
    onClose()
  }

  return (
    <div className={s.form}>
      <div className={s.grid}>
        <TextField
          label="How you’ll remember them"
          big
          value={trait}
          onChange={(e) => setTrait(e.target.value)}
          placeholder="the nosy groundskeeper"
          maxLength={80}
          error={errors.trait}
          autoFocus
        />
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ruth Bell"
          maxLength={80}
          error={errors.name}
        />
      </div>
      <fieldset className={s.row}>
        <legend className={s.legend}>Role</legend>
        {ROLES.map((r) => (
          <Checkbox
            key={r.id}
            type="radio"
            name="role"
            label={r.label}
            checked={role === r.id}
            onChange={() => setRole(r.id)}
          />
        ))}
      </fieldset>
      <div className={s.grid}>
        <SelectField
          label="First appears"
          value={first}
          onChange={(e) => setFirst(Number(e.target.value))}
        >
          {Array.from({ length: c.totalChapters }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {c.chapterLabel} {toRoman(n)}
            </option>
          ))}
        </SelectField>
      </div>
      <TextArea
        label="Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        maxLength={1000}
        placeholder="Keeps the grounds; sees more than she says."
      />
      <div>
        <span className={s.legend}>Relationships, in your words</span>
        {rels.length === 0 && <span className={s.hint}>None yet.</span>}
        {rels.map((r, i) => (
          <div
            key={i}
            className={s.obsAdd}
            style={{ gridTemplateColumns: '1fr 1fr auto', marginBottom: 8 }}
          >
            <TextField
              label="Is…"
              value={r.label}
              onChange={(e) =>
                setRels(rels.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))
              }
              placeholder="married to"
              maxLength={60}
            />
            <SelectField
              label="…whom"
              value={r.toId}
              onChange={(e) =>
                setRels(rels.map((x, j) => (j === i ? { ...x, toId: e.target.value } : x)))
              }
            >
              <option value="">Choose someone</option>
              {others.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </SelectField>
            <Button variant="link" onClick={() => setRels(rels.filter((_, j) => j !== i))}>
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="link"
          disabled={others.length === 0}
          onClick={() => setRels([...rels, { toId: '', label: '' }])}
        >
          + Add a relationship
        </Button>
      </div>
      <footer className={s.foot}>
        {existing && (
          <Button variant="link" className={s.delete} onClick={() => setConfirm(true)}>
            Remove from the cast
          </Button>
        )}
        {existing && <PinToggle caseId={caseId} refTo={{ type: 'character', id: existing.id }} />}
        <Button variant="quiet" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={save}>{existing ? 'Save' : 'Enter them'}</Button>
      </footer>
      {existing && (
        <ConfirmDialog
          open={confirm}
          title={`Remove ${existing.name}?`}
          confirmLabel="Remove"
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false)
            deleteCharacter(existing.id)
            onClose()
          }}
        >
          Their card comes off the board, out of the lineup, and any theory naming them as the
          culprit is deleted. Clippings stay, but no longer name them. This can’t be undone.
        </ConfirmDialog>
      )}
    </div>
  )
}
