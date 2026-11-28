// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { beforeEach, describe, expect, it } from 'vitest'
import { getMedia, putMedia } from '../lib/media'
import { STYLES } from './seed'
import { STORAGE_KEY, useStore } from './store'

describe('store', () => {
  beforeEach(() => {
    useStore.getState().resetDemoData()
  })

  it('starts from the demo data and persists to localStorage', () => {
    const s = useStore.getState()
    expect(s.cases[STYLES]?.currentChapter).toBe(6)
    s.setCurrentChapter(STYLES, 5)
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as {
      state: { cases: Record<string, { currentChapter: number }> }
      version: number
    }
    expect(saved.version).toBe(1)
    expect(saved.state.cases[STYLES]?.currentChapter).toBe(5)
  })

  it('reset restores the seed', () => {
    const s = useStore.getState()
    const id = s.addEvidence({ caseId: STYLES, chapter: 6, body: 'New note' })
    expect(useStore.getState().evidence[id]).toBeDefined()
    useStore.getState().resetDemoData()
    expect(useStore.getState().evidence[id]).toBeUndefined()
    expect(useStore.getState().cases[STYLES]?.currentChapter).toBe(6)
  })

  it('deleting a clue deletes its media blob', async () => {
    const mediaId = await putMedia(new Blob(['x'], { type: 'text/plain' }))
    const id = useStore
      .getState()
      .addEvidence({ caseId: STYLES, chapter: 6, body: 'Photo', kind: 'photo', mediaId })
    expect(await getMedia(mediaId)).toBeDefined()
    useStore.getState().deleteEvidence(id)
    await new Promise((r) => setTimeout(r, 20))
    expect(await getMedia(mediaId)).toBeUndefined()
  })

  it('returns null for things that could not be created', () => {
    const s = useStore.getState()
    expect(
      s.addConnection({ caseId: STYLES, sourceNodeId: 'nope', targetNodeId: 's-n-alfred' }),
    ).toBeNull()
    expect(s.addTheory(STYLES, 'nobody')).toBeNull()
    expect(s.addBoardNode(STYLES, { type: 'evidence', id: 'missing' }, 0, 0)).toBeNull()
  })
})
