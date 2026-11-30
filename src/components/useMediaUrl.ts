// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Loads a photo or recording from IndexedDB as an object URL (revoked on unmount).
import { useEffect, useState } from 'react'
import { getMedia, revokeLater } from '../lib/media'

export function useMediaUrl(mediaId: string | undefined): { url: string | null; missing: boolean } {
  const [state, setState] = useState<{ url: string | null; missing: boolean }>({
    url: null,
    missing: false,
  })
  useEffect(() => {
    if (!mediaId) return
    let url: string | null = null
    let live = true
    void getMedia(mediaId).then((blob) => {
      if (!live) return
      if (!blob) {
        setState({ url: null, missing: true })
        return
      }
      url = URL.createObjectURL(blob)
      setState({ url, missing: false })
    })
    return () => {
      live = false
      if (url) revokeLater(url)
    }
  }, [mediaId])
  return mediaId ? state : { url: null, missing: false }
}
