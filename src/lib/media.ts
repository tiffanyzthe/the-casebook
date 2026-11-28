// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Photo and voice blobs live in IndexedDB; zustand only keeps their ids.
import { del, get, set } from 'idb-keyval'
import { newId } from './ids'

export async function putMedia(blob: Blob, id: string = newId('media')): Promise<string> {
  await set(id, blob)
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
    return await get<Blob>(id)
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
