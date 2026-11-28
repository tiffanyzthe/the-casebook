// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// The single store. Structured data persists to localStorage; photos and voice notes live in
// IndexedDB (src/lib/media.ts) and only their ids are kept here.
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { deleteMedia } from '../lib/media'
import { newId } from '../lib/ids'
import { normalizeState } from './normalize'
import * as ops from './ops'
import { buildSeed } from './seed'
import { ensureSeedMedia } from './seed/media'
import type {
  BoardNode,
  Case,
  CaseData,
  Category,
  Character,
  Connection,
  Evidence,
  Highlight,
  Settings,
  Theory,
} from './types'

/** Bump when types.ts changes shape, and give new fields defaults in normalize.ts. */
export const STORE_VERSION = 1
export const STORAGE_KEY = 'casebook'

export interface Actions {
  createCase: (input: ops.NewCaseInput) => string
  updateCase: (id: string, patch: Partial<Omit<Case, 'id'>>) => void
  openCase: (id: string) => void
  setCurrentChapter: (caseId: string, chapter: number) => void
  deleteCase: (id: string) => void

  addCharacter: (input: ops.NewCharacterInput) => string
  updateCharacter: (id: string, patch: Partial<Omit<Character, 'id' | 'caseId'>>) => void
  deleteCharacter: (id: string) => void

  addEvidence: (input: ops.NewEvidenceInput) => string
  updateEvidence: (
    id: string,
    patch: Partial<Omit<Evidence, 'id' | 'caseId' | 'createdAt'>>,
  ) => void
  moveEvidenceToCategory: (id: string, category: Category) => void
  addObservation: (evidenceId: string, text: string) => void
  deleteEvidence: (id: string) => void

  addBoardNode: (caseId: string, ref: BoardNode['ref'], x: number, y: number) => string | null
  moveBoardNodes: (positions: Record<string, { x: number; y: number }>) => void
  removeBoardNode: (id: string) => void
  addConnection: (input: ops.NewConnectionInput) => string | null
  updateConnection: (id: string, patch: Partial<Omit<Connection, 'id' | 'caseId'>>) => void
  deleteConnection: (id: string) => void

  addTheory: (caseId: string, suspectId: string) => string | null
  updateTheory: (id: string, patch: Partial<Omit<Theory, 'id' | 'caseId'>>) => void
  addSupportingEvidence: (theoryId: string, evidenceId: string) => void
  deleteTheory: (id: string) => void

  reorderLineup: (caseId: string, rankedSuspectIds: string[]) => void
  addMarginNote: (caseId: string, suspectId: string, text: string) => void

  addHighlight: (input: ops.NewHighlightInput) => string | null
  updateHighlight: (id: string, patch: Partial<Omit<Highlight, 'id' | 'caseId'>>) => void
  deleteHighlight: (id: string) => void

  shareLineup: (caseId: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetDemoData: () => void
}

export type Store = CaseData & Actions

const DATA_KEYS: (keyof CaseData)[] = [
  'cases',
  'characters',
  'evidence',
  'boardNodes',
  'connections',
  'theories',
  'lineups',
  'highlights',
  'clubs',
  'settings',
]

export function pickData(s: CaseData): CaseData {
  const out = {} as Record<keyof CaseData, unknown>
  for (const k of DATA_KEYS) out[k] = s[k]
  return out as CaseData
}

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      /** Apply a pure op to the data part of the store. */
      const apply = (fn: (s: CaseData) => CaseData) => set((st) => fn(pickData(st)))
      /** Apply an op that creates something; returns the id if it now exists. */
      const create = <K extends keyof CaseData>(
        key: K,
        id: string,
        fn: (s: CaseData) => CaseData,
      ) => {
        apply(fn)
        return (get()[key] as Record<string, unknown>)[id] ? id : null
      }

      return {
        ...buildSeed(),

        createCase: (input) => {
          const id = newId('case')
          apply((s) => ops.createCase(s, input, id))
          return id
        },
        updateCase: (id, patch) => apply((s) => ops.updateCase(s, id, patch)),
        openCase: (id) => apply((s) => ops.updateCase(s, id, { lastOpenedAt: Date.now() })),
        setCurrentChapter: (caseId, chapter) =>
          apply((s) => ops.setCurrentChapter(s, caseId, chapter)),
        deleteCase: (id) => {
          const st = get()
          const media = Object.values(st.evidence)
            .filter((e) => e.caseId === id && e.mediaId)
            .map((e) => e.mediaId as string)
          const book = st.cases[id]?.bookSource
          if (book?.kind === 'upload') media.push(book.mediaId)
          apply((s) => ops.deleteCase(s, id))
          media.forEach((m) => void deleteMedia(m))
        },

        addCharacter: (input) => {
          const id = newId('chr')
          apply((s) => ops.addCharacter(s, input, id))
          return id
        },
        updateCharacter: (id, patch) => apply((s) => ops.updateCharacter(s, id, patch)),
        deleteCharacter: (id) => apply((s) => ops.deleteCharacter(s, id)),

        addEvidence: (input) => {
          const id = newId('ev')
          apply((s) => ops.addEvidence(s, input, id))
          return id
        },
        updateEvidence: (id, patch) => apply((s) => ops.updateEvidence(s, id, patch)),
        moveEvidenceToCategory: (id, category) =>
          apply((s) => ops.moveEvidenceToCategory(s, id, category)),
        addObservation: (evidenceId, text) => {
          const e = get().evidence[evidenceId]
          const chapter = e ? (get().cases[e.caseId]?.currentChapter ?? e.chapter) : 1
          apply((s) => ops.addObservation(s, evidenceId, text, chapter))
        },
        deleteEvidence: (id) => {
          const mediaId = get().evidence[id]?.mediaId
          apply((s) => ops.deleteEvidence(s, id))
          if (mediaId) void deleteMedia(mediaId)
        },

        addBoardNode: (caseId, ref, x, y) => {
          const id = newId('node')
          apply((s) => ops.addBoardNode(s, caseId, ref, x, y, id))
          const node = Object.values(get().boardNodes).find(
            (n) => n.caseId === caseId && n.ref.type === ref.type && n.ref.id === ref.id,
          )
          return node?.id ?? null
        },
        moveBoardNodes: (positions) => apply((s) => ops.moveBoardNodes(s, positions)),
        removeBoardNode: (id) => apply((s) => ops.removeBoardNode(s, id)),
        addConnection: (input) => {
          const id = newId('conn')
          return create('connections', id, (s) => ops.addConnection(s, input, id))
        },
        updateConnection: (id, patch) => apply((s) => ops.updateConnection(s, id, patch)),
        deleteConnection: (id) => apply((s) => ops.deleteConnection(s, id)),

        addTheory: (caseId, suspectId) => {
          const id = newId('thy')
          return create('theories', id, (s) => ops.addTheory(s, caseId, suspectId, id))
        },
        updateTheory: (id, patch) => apply((s) => ops.updateTheory(s, id, patch)),
        addSupportingEvidence: (theoryId, evidenceId) =>
          apply((s) => ops.addSupportingEvidence(s, theoryId, evidenceId)),
        deleteTheory: (id) => apply((s) => ops.deleteTheory(s, id)),

        reorderLineup: (caseId, ids) => apply((s) => ops.reorderLineup(s, caseId, ids)),
        addMarginNote: (caseId, suspectId, text) =>
          apply((s) => ops.addMarginNote(s, caseId, suspectId, text)),

        addHighlight: (input) => {
          const id = newId('hl')
          return create('highlights', id, (s) => ops.addHighlight(s, input, id))
        },
        updateHighlight: (id, patch) => apply((s) => ops.updateHighlight(s, id, patch)),
        deleteHighlight: (id) => apply((s) => ops.deleteHighlight(s, id)),

        shareLineup: (caseId) => apply((s) => ops.shareLineup(s, caseId)),
        updateSettings: (patch) => set((st) => ({ settings: { ...st.settings, ...patch } })),
        resetDemoData: () => {
          // Drop media that only user-made clues referenced, then restore the seed.
          const seedMedia = new Set(Object.values(buildSeed().evidence).map((e) => e.mediaId))
          for (const e of Object.values(get().evidence)) {
            if (e.mediaId && !seedMedia.has(e.mediaId)) void deleteMedia(e.mediaId)
          }
          set(buildSeed())
          void ensureSeedMedia()
        },
      }
    },
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => pickData(s),
      migrate: (persisted) => normalizeState(persisted),
      // Nothing saved yet (first visit): keep the seed. Otherwise saved data wins, normalized.
      merge: (persisted, current) =>
        persisted && typeof persisted === 'object'
          ? { ...current, ...normalizeState(persisted) }
          : current,
    },
  ),
)

/** Non-hook access for event handlers and tests. */
export const store = {
  get: () => useStore.getState(),
  data: () => pickData(useStore.getState()),
}
