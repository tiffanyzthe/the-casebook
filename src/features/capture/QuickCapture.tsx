// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Quick Capture (frame 05): a voice note, a photo of a page, a written note, or a time-and-place
// event, stamped with the current chapter and saved to the in-tray in a few seconds.
import { useEffect, useRef, useState, type DragEvent } from 'react'
import { Button } from '../../components/Button'
import { ChapterStamp } from '../../components/ChapterStamp'
import { Checkbox } from '../../components/Checkbox'
import { SelectField, TextArea, TextField } from '../../components/Field'
import { Mic, RotateCcw, Square, Upload } from '../../components/icons'
import { Modal } from '../../components/Modal'
import { cx } from '../../lib/cx'
import { putMedia, revokeLater } from '../../lib/media'
import { detectPeople, personLabel } from '../../lib/people'
import { toRoman } from '../../lib/roman'
import { formatTime, timeSteps } from '../../lib/time'
import { useCaseCharacters } from '../../store/hooks'
import { useStore } from '../../store/store'
import type { Category, TimeRange } from '../../store/types'
import type { CaptureOptions, CaptureTab } from '../../app/caseUi'
import { prepareImage } from './image'
import { useRecorder } from './useRecorder'
import s from './QuickCapture.module.css'

const TABS: { id: CaptureTab; label: string }[] = [
  { id: 'voice', label: 'Voice note' },
  { id: 'photo', label: 'Photo of a page' },
  { id: 'text', label: 'Written note' },
  { id: 'event', label: 'Time & place' },
]

type Filing = Exclude<Category, 'inbox'> | null
const NEW_PERSON = '__new__'

export function QuickCapture({
  caseId,
  options,
  onClose,
}: {
  caseId: string
  options: CaptureOptions | null
  onClose: () => void
}) {
  return (
    <Modal open={options !== null} onClose={onClose} title="Quick capture" bare width={600}>
      {options && <CaptureForm caseId={caseId} options={options} onClose={onClose} />}
    </Modal>
  )
}

function CaptureForm({
  caseId,
  options,
  onClose,
}: {
  caseId: string
  options: CaptureOptions
  onClose: () => void
}) {
  const c = useStore((st) => st.cases[caseId])
  const cast = useCaseCharacters(caseId)
  const addEvidence = useStore((st) => st.addEvidence)
  const addCharacter = useStore((st) => st.addCharacter)

  const [tab, setTab] = useState<CaptureTab>(options.tab ?? 'text')
  const [body, setBody] = useState(options.body ?? '')
  const [transcript, setTranscript] = useState('')
  const [saidBy, setSaidBy] = useState(options.saidBy ?? '')
  const [newName, setNewName] = useState('')
  const [newTrait, setNewTrait] = useState('')
  const [filing, setFiling] = useState<Filing>(options.category ?? null)
  const [start, setStart] = useState<number | ''>(options.time?.start ?? '')
  const [end, setEnd] = useState<number | ''>(
    options.time && options.time.end > options.time.start ? options.time.end : '',
  )
  const [location, setLocation] = useState(options.location ?? '')
  const [eventPeople, setEventPeople] = useState<string[]>(options.characterIds ?? [])
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const rec = useRecorder((text) => setTranscript((t) => (t ? `${t} ${text}` : text)))

  useEffect(() => {
    return () => {
      if (photo) revokeLater(photo.url)
    }
  }, [photo])

  if (!c) return null
  const chapter = options.chapter ?? c.currentChapter

  const takeFile = async (file: File | undefined) => {
    setPhotoError(null)
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('That file isn’t an image. Choose a photo (JPEG, PNG, HEIC exported as JPEG…).')
      return
    }
    try {
      const blob = await prepareImage(file)
      if (photo) revokeLater(photo.url)
      setPhoto({ blob, url: URL.createObjectURL(blob) })
    } catch {
      setPhotoError('That image couldn’t be read. Try another photo.')
    }
  }

  // On the photo tab the whole card takes the drop, so a photo that misses the dashed box
  // doesn't make the browser open it in place of the app.
  const dropProps =
    tab === 'photo'
      ? {
          onDragOver: (e: DragEvent) => {
            e.preventDefault()
            setDragging(true)
          },
          onDragLeave: (e: DragEvent) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
          },
          onDrop: (e: DragEvent) => {
            e.preventDefault()
            setDragging(false)
            void takeFile(e.dataTransfer.files[0])
          },
        }
      : {}

  const time: TimeRange | undefined =
    start === '' ? undefined : { start, end: end !== '' && end > start ? end : start }

  const save = async () => {
    setError(null)
    let text = body.trim()
    let kind: 'text' | 'photo' | 'voice' = 'text'
    let blob: Blob | null = null
    if (tab === 'voice') {
      if (rec.state === 'recording') {
        setError('Stop the recording first.')
        return
      }
      if (!rec.blob && !transcript.trim()) {
        setError('Record a voice note first, or switch to a written note.')
        return
      }
      kind = rec.blob ? 'voice' : 'text'
      blob = rec.blob
      text = transcript.trim() || 'Voice note (no transcript)'
    } else if (tab === 'photo') {
      if (!photo) {
        setError('Add a photo first: choose a file or drop one in.')
        return
      }
      kind = 'photo'
      blob = photo.blob
      text = text || 'Photo of a page'
    } else if (!text) {
      setError(tab === 'event' ? 'Say what happened.' : 'Write the note first.')
      return
    }

    if (saidBy === NEW_PERSON && !newName.trim()) {
      setError('Give the new person a name, or pick someone from the list.')
      return
    }
    let speaker = saidBy && saidBy !== NEW_PERSON ? saidBy : undefined
    setSaving(true)
    try {
      // Store the media first: if that fails, no half-made person is left in the cast.
      const mediaId = blob ? await putMedia(blob) : undefined
      if (saidBy === NEW_PERSON) {
        speaker = addCharacter({
          caseId,
          name: newName.trim(),
          trait: newTrait.trim(),
          role: 'witness',
          firstChapter: chapter,
        })
      }
      const people = new Set<string>([
        ...detectPeople(text, cast),
        ...(tab === 'event' ? eventPeople : []),
        ...(options.characterIds ?? []),
      ])
      if (speaker) people.add(speaker)
      const id = addEvidence({
        caseId,
        body: text,
        chapter,
        kind,
        mediaId,
        category: filing ?? 'inbox',
        saidBy: speaker,
        characterIds: [...people],
        location: location.trim() || undefined,
        time,
        page: options.page,
      })
      options.onSaved?.(id)
      onClose()
    } catch {
      setError(
        'Couldn’t save the recording or photo (browser storage may be full or blocked). Try a written note.',
      )
      setSaving(false)
    }
  }

  const steps = timeSteps()
  const recLabel = `${Math.floor(rec.elapsed / 60)}:${String(rec.elapsed % 60).padStart(2, '0')}`

  return (
    <div className={s.card} {...dropProps}>
      <header className={s.head}>
        <h2 className={s.title}>Quick capture</h2>
        <ChapterStamp chapter={chapter} label={c.chapterLabel} />
        <button type="button" className={s.close} onClick={onClose}>
          Close ×
        </button>
      </header>

      <div role="tablist" aria-label="Kind of clipping" className={s.tabs}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={cx(s.tab, tab === t.id && s.tabOn)}
            onClick={() => {
              // Leaving the voice tab ends a recording (the audio is kept), so the mic never
              // keeps listening out of sight.
              if (rec.state === 'recording') rec.stop()
              setTab(t.id)
              setError(null)
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className={s.panel}>
        {tab === 'voice' && (
          <div className={s.voice}>
            <div className={s.recRow}>
              {rec.state === 'recording' ? (
                <Button variant="outline" size="s" onClick={rec.stop}>
                  <Square size={12} aria-hidden="true" /> Stop
                </Button>
              ) : rec.state === 'recorded' ? (
                <Button
                  variant="outline"
                  size="s"
                  onClick={() => {
                    rec.reset()
                    setTranscript('')
                  }}
                >
                  <RotateCcw size={13} aria-hidden="true" /> Re-record
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="s"
                  onClick={() => void rec.start()}
                  disabled={rec.state === 'requesting'}
                >
                  <Mic size={13} aria-hidden="true" />{' '}
                  {rec.state === 'requesting' ? 'Waiting for the mic…' : 'Record'}
                </Button>
              )}
              <span className={cx(s.rec, rec.state === 'recording' && s.recOn)} aria-live="polite">
                <span className={s.recDot} aria-hidden="true" />
                {rec.state === 'recording'
                  ? `Rec ${recLabel}`
                  : rec.state === 'recorded'
                    ? `Recorded ${recLabel}`
                    : 'Not recording'}
              </span>
              <span className={s.wave} aria-hidden="true">
                {Array.from({ length: 48 }, (_, i) => {
                  const lvl = rec.levels[i - (48 - rec.levels.length)] ?? 0
                  return (
                    <span
                      key={i}
                      style={{ height: `${Math.max(2, lvl * 22)}px` }}
                      className={cx(lvl > 0 && s.barOn)}
                    />
                  )
                })}
              </span>
            </div>
            {rec.url && (
              <audio
                controls
                src={rec.url}
                className={s.audio}
                aria-label="Play back the voice note"
              />
            )}
            {(rec.state === 'denied' || rec.state === 'unsupported' || rec.state === 'error') && (
              <div className={s.notice} role="alert">
                {rec.state === 'denied'
                  ? 'Microphone access is blocked. Turn it on for The Casebook in the iPad’s Settings and try again, or write the note instead.'
                  : rec.state === 'unsupported'
                    ? 'This browser can’t record audio. Write the note instead.'
                    : 'No microphone was found. Check one is connected, or write the note instead.'}{' '}
                <Button
                  variant="link"
                  onClick={() => {
                    setTab('text')
                    setBody(transcript)
                  }}
                >
                  Write it instead
                </Button>
              </div>
            )}
            {rec.speechNote && <p className={s.hint}>{rec.speechNote}</p>}
            <TextArea
              label="Transcript"
              className={s.transcript}
              value={transcript + (rec.interim ? (transcript ? ' ' : '') + rec.interim : '')}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={
                rec.state === 'recording'
                  ? 'Listening…'
                  : rec.transcribing
                    ? 'Transcribing…'
                    : 'What you said appears here. You can edit it.'
              }
              rows={3}
              readOnly={rec.state === 'recording' || rec.transcribing}
            />
          </div>
        )}

        {tab === 'photo' && (
          <div className={s.photo}>
            <div className={cx(s.drop, dragging && s.dropOn)}>
              {photo ? (
                <img src={photo.url} alt="Preview of the photo" className={s.preview} />
              ) : (
                <p>Drop a photo of the page here</p>
              )}
              <Button variant="outline" size="s" onClick={() => fileInput.current?.click()}>
                <Upload size={13} aria-hidden="true" /> {photo ? 'Choose another' : 'Choose a file'}
              </Button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="visually-hidden"
                aria-label="Choose a photo"
                onChange={(e) => {
                  void takeFile(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
            {photoError && (
              <p className={s.error} role="alert">
                {photoError}
              </p>
            )}
            <TextField
              label="Caption"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Photo of page 212"
              maxLength={400}
            />
          </div>
        )}

        {tab === 'text' && (
          <TextArea
            label="Your note"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Ruth saw a car leave the drive at 9:15"
            rows={4}
            maxLength={2000}
            autoFocus
          />
        )}

        {tab === 'event' && (
          <div className={s.event}>
            <TextArea
              label="What happened"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Emily carried her coffee up to bed"
              rows={2}
              maxLength={1000}
              autoFocus
            />
            <TextField
              label="Where"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="her bedroom"
              maxLength={120}
            />
            <fieldset className={s.people}>
              <legend className={s.legend}>Who was there</legend>
              {cast.length === 0 && <span className={s.hint}>No one in the cast yet.</span>}
              {cast.map((p) => (
                <Checkbox
                  key={p.id}
                  label={p.name}
                  checked={eventPeople.includes(p.id)}
                  onChange={(e) =>
                    setEventPeople((ids) =>
                      e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id),
                    )
                  }
                />
              ))}
            </fieldset>
          </div>
        )}
      </div>

      <div className={s.grid}>
        <SelectField label="Said by" value={saidBy} onChange={(e) => setSaidBy(e.target.value)}>
          <option value="">Nobody in particular</option>
          {cast.map((p) => (
            <option key={p.id} value={p.id}>
              {personLabel(p)}
            </option>
          ))}
          <option value={NEW_PERSON}>Someone new…</option>
        </SelectField>
        <div className={s.when}>
          <SelectField
            label="When, in the story"
            value={start}
            onChange={(e) => setStart(e.target.value === '' ? '' : Number(e.target.value))}
          >
            <option value="">No particular time</option>
            {steps.map((m) => (
              <option key={m} value={m}>
                about {formatTime(m).toLowerCase()}
                {m >= 1440 ? ', next morning' : m < 18 * 60 ? ', that afternoon' : ', the night of'}
              </option>
            ))}
          </SelectField>
          {start !== '' && (
            <SelectField
              label="Until"
              value={end}
              onChange={(e) => setEnd(e.target.value === '' ? '' : Number(e.target.value))}
            >
              <option value="">A moment</option>
              {steps
                .filter((m) => m > start)
                .map((m) => (
                  <option key={m} value={m}>
                    {formatTime(m).toLowerCase()}
                  </option>
                ))}
            </SelectField>
          )}
        </div>
        {saidBy === NEW_PERSON && (
          <>
            <TextField
              label="Their name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ruth Bell"
              maxLength={80}
            />
            <TextField
              label="How you'll remember them"
              value={newTrait}
              onChange={(e) => setNewTrait(e.target.value)}
              placeholder="the nosy groundskeeper"
              maxLength={80}
            />
          </>
        )}
        {tab !== 'event' && (
          <TextField
            label="Where (optional)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="the drive"
            maxLength={120}
          />
        )}
      </div>

      <div className={s.fileAs}>
        <span className={s.fileLabel}>File as</span>
        {(['fact', 'testimony', 'conjecture'] as const).map((k) => (
          <Checkbox
            key={k}
            label={k.charAt(0).toUpperCase() + k.slice(1)}
            checked={filing === k}
            onChange={() => setFiling((f) => (f === k ? null : k))}
          />
        ))}
        <span className={s.hint}>
          {filing
            ? ''
            : `Leave blank to sort it later. Stamped ${c.chapterLabel.toLowerCase()} ${toRoman(chapter)}.`}
        </span>
      </div>

      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}

      <footer className={s.foot}>
        <Button variant="quiet" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save to the in-tray'}
        </Button>
      </footer>
    </div>
  )
}
