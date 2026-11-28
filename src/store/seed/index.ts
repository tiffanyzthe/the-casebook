// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Builds the demo data. "Reset demo data" restores exactly this.
import type { CaseData } from '../types'
import {
  HOUND,
  houndCase,
  houndCharacters,
  houndConnections,
  houndEvidence,
  houndLineup,
  houndNodes,
  houndTheories,
} from './hound'
import {
  STYLES,
  stylesCase,
  stylesCharacters,
  stylesClub,
  stylesConnections,
  stylesEvidence,
  stylesHighlights,
  stylesLineup,
  stylesNodes,
  stylesTheories,
} from './styles'

const byId = <T extends { id: string }>(items: T[]): Record<string, T> =>
  Object.fromEntries(items.map((x) => [x.id, structuredClone(x)]))

export function buildSeed(): CaseData {
  return {
    cases: byId([stylesCase, houndCase]),
    characters: byId([...stylesCharacters, ...houndCharacters]),
    evidence: byId([...stylesEvidence, ...houndEvidence]),
    boardNodes: byId([...stylesNodes, ...houndNodes]),
    connections: byId([...stylesConnections, ...houndConnections]),
    theories: byId([...stylesTheories, ...houndTheories]),
    lineups: { [STYLES]: structuredClone(stylesLineup), [HOUND]: structuredClone(houndLineup) },
    highlights: byId(stylesHighlights),
    clubs: { [STYLES]: structuredClone(stylesClub) },
    settings: { boardHintDismissed: false },
  }
}

export { HOUND, STYLES }
