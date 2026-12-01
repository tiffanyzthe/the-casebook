// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Photo and voice blobs live in IndexedDB; zustand only keeps their ids.
// They are stored as plain bytes plus their type rather than as Blob objects: some WebKit
// storage (private sessions, and iPad web views in some modes) refuses Blobs in IndexedDB,
// but every engine accepts an ArrayBuffer. Blobs saved by older builds still read back.
import { del, get, set } from 'idb-keyval'
import { newId } from './ids'

interface StoredMedia {
  bytes: ArrayBuffer
  type: string
}

function isStored(v: unknown): v is StoredMedia {
  // toString rather than instanceof: a structured clone may come from another realm.
  return (
    !!v &&
    typeof v === 'object' &&
    Object.prototype.toString.call((v as StoredMedia).bytes) === '[object ArrayBuffer]'
  )
}

export async function putMedia(blob: Blob, id: string = newId('media')): Promise<string> {
  const stored: StoredMedia = { bytes: await blob.arrayBuffer(), type: blob.type }
  await set(id, stored)
  return id
}

let pending: Promise<unknown> = Promise.resolve()

/** Reads wait for this (the demo media being written on first load). */
export function mediaWriting(p: Promise<unknown>): void {
  pending = p.catch(() => undefined)
}

export async function getMedia(id: string): Promise<Blob | undefined> {
  await pending
  try {
    const v = await get<StoredMedia | Blob>(id)
    if (isStored(v)) return new Blob([v.bytes], { type: v.type })
    return v instanceof Blob ? v : undefined
  } catch {
    return undefined
  }
}

export async function deleteMedia(id: string): Promise<void> {
  try {
    await del(id)
  } catch {
    // Already gone, or storage unavailable: nothing to clean up.
  }
}

/**
 * Frees an object URL a little later rather than at once. WebKit (the iPad's engine) may still
 * be reading a recording or photo when its player or preview closes, and freeing the URL under
 * it logs a load error. A few seconds' delay costs nothing.
 */
export function revokeLater(url: string): void {
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}
