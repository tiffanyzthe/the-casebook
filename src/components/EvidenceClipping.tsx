// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// A clue shown as a clipping: "TESTIMONY · CH. IV", the note, and who it came from.
import type { HTMLAttributes } from 'react'
import { CATEGORY_LABEL, chapterShort, variantOf } from '../lib/display'
import { toRoman } from '../lib/roman'
import { useStore } from '../store/store'
import type { Evidence } from '../store/types'
import { Clipping } from './Clipping'
import { MediaView } from './MediaView'

export function EvidenceClipping({
  e,
  selected,
  pinned,
  compact,
  tilt,
  showMedia = true,
  caption: captionOverride,
  className,
  ...rest
}: {
  e: Evidence
  selected?: boolean
  pinned?: boolean
  compact?: boolean
  tilt?: number
  showMedia?: boolean
  /** Replaces the usual source line, e.g. the timeline's "Hour unknown" (frame 08). */
  caption?: string
} & Omit<HTMLAttributes<HTMLDivElement>, 'title'>) {
  const speaker = useStore((s) => (e.saidBy ? s.characters[e.saidBy] : undefined))
  const label = useStore((s) => s.cases[e.caseId]?.chapterLabel)
  const who = speaker?.name ?? e.sourceNote
  let caption: string | undefined
  if (e.category === 'testimony') {
    caption = `${who ? `— ${who}` : 'Source not noted'}${e.verification === 'unverified' ? ', unverified' : ', verified'}`
  } else if (e.category === 'fact') {
    caption =
      e.verification === 'verified'
        ? 'Confirmed'
        : e.kind === 'photo'
          ? 'Your photograph'
          : who
            ? `From ${who}`
            : 'From your note'
  } else if (e.category === 'inbox') {
    caption =
      e.kind === 'voice'
        ? `Voice note${who ? `, ${who}` : ''}`
        : e.kind === 'photo'
          ? 'Your photograph'
          : who
            ? `— ${who}`
            : undefined
  }
  if (e.narratorFlag) caption = `${caption ? `${caption} · ` : ''}via the narrator`
  if (captionOverride !== undefined) caption = captionOverride
  return (
    <Clipping
      variant={variantOf(e.category)}
      label={`${CATEGORY_LABEL[e.category]} · ${chapterShort(label)} ${toRoman(e.chapter)}`}
      caption={caption}
      selected={selected}
      pinned={pinned}
      compact={compact}
      tilt={tilt}
      className={className}
      {...rest}
    >
      {showMedia && e.kind === 'photo' && (
        <MediaView kind="photo" mediaId={e.mediaId} alt={e.body} compact />
      )}
      {e.body}
    </Clipping>
  )
}
