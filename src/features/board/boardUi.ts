// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { createContext, useContext } from 'react'

export type BoardMode = 'move' | 'draw'

export interface BoardUi {
  mode: BoardMode
  /** The node a thread is being drawn from, while a connection is in progress. */
  connectingFrom: string | null
  connectingFromName: string
  threadColour: string
  dark: boolean
  openThread: (connectionId: string) => void
}

export const BoardUiContext = createContext<BoardUi>({
  mode: 'move',
  connectingFrom: null,
  connectingFromName: '',
  threadColour: '#a3392b',
  dark: false,
  openThread: () => undefined,
})

export function useBoardUi(): BoardUi {
  return useContext(BoardUiContext)
}

/** A slight, stable tilt per card so the board reads as pinned paper. */
export function tiltFor(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return ((Math.abs(h) % 5) - 2) * 0.6
}
