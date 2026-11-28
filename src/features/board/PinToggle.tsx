// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Keyboard-friendly alternative to dragging: pin a clue or person to the board, or take it off.
import { useShallow } from 'zustand/react/shallow'
import { Button } from '../../components/Button'
import { selectCaseNodes } from '../../store/selectors'
import { useStore } from '../../store/store'
import type { BoardNode } from '../../store/types'
import { freeSpot } from './freeSpot'

export function PinToggle({ caseId, refTo }: { caseId: string; refTo: BoardNode['ref'] }) {
  const nodes = useStore(useShallow(selectCaseNodes(caseId)))
  const addBoardNode = useStore((st) => st.addBoardNode)
  const removeBoardNode = useStore((st) => st.removeBoardNode)
  const node = nodes.find((n) => n.ref.type === refTo.type && n.ref.id === refTo.id)
  if (node) {
    return (
      <Button variant="link" onClick={() => removeBoardNode(node.id)}>
        Take it off the board
      </Button>
    )
  }
  return (
    <Button
      variant="link"
      onClick={() => {
        const p = freeSpot(nodes)
        addBoardNode(caseId, refTo, p.x, p.y)
      }}
    >
      Pin to the board
    </Button>
  )
}
