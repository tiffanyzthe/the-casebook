// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Shows a photo or plays a voice note stored in IndexedDB.
import { useMediaUrl } from './useMediaUrl'

export function MediaView({
  kind,
  mediaId,
  alt,
  className,
  compact,
}: {
  kind: 'photo' | 'voice' | 'text'
  mediaId?: string
  alt: string
  className?: string
  compact?: boolean
}) {
  const { url, missing } = useMediaUrl(mediaId)
  if (kind === 'text' || !mediaId) return null
  if (missing) {
    return (
      <p
        className={className}
        style={{ fontStyle: 'italic', fontSize: 13, color: 'var(--ink-brown)' }}
      >
        {kind === 'photo' ? 'Photo' : 'Recording'} not available in this browser.
      </p>
    )
  }
  // Reserve the photo's space while it loads, so cards don't jump under the pointer.
  if (!url)
    return compact && kind === 'photo' ? <div style={{ height: 90 }} aria-hidden="true" /> : null
  if (kind === 'photo')
    return (
      <img
        src={url}
        alt={alt}
        className={className}
        style={
          compact
            ? { height: 90, width: '100%', objectFit: 'contain' }
            : { maxHeight: 260, objectFit: 'contain' }
        }
      />
    )
  return (
    <audio
      controls
      src={url}
      className={className}
      style={{ width: '100%', height: 34 }}
      aria-label={`Play: ${alt}`}
    />
  )
}
