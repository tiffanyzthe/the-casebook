// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Case-wide actions any screen can call: open Quick Capture (optionally pre-filled) or open
// the clue editor for one clue.
import { createContext, useContext } from 'react'
import type { Category, TimeRange } from '../store/types'

export type CaptureTab = 'voice' | 'photo' | 'text' | 'event'

export interface CaptureOptions {
  tab?: CaptureTab
  body?: string
  saidBy?: string
  category?: Exclude<Category, 'inbox'>
  time?: TimeRange
  location?: string
  characterIds?: string[]
  chapter?: number
  page?: number
  /** Called with the new clue's id after it is saved. */
  onSaved?: (evidenceId: string) => void
}

export interface CaseUi {
  openCapture: (opts?: CaptureOptions) => void
  openClue: (evidenceId: string) => void
  openCharacter: (characterId: string) => void
}

export const CaseUiContext = createContext<CaseUi | null>(null)

export function useCaseUi(): CaseUi {
  const ui = useContext(CaseUiContext)
  if (!ui) throw new Error('useCaseUi must be used inside a case')
  return ui
}
