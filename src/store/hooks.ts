// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Convenience hooks over the store.
import { useParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { selectCaseCharacters, selectCaseEvidence } from './selectors'
import { useStore } from './store'
import type { Case } from './types'

export function useCaseId(): string {
  return useParams().caseId ?? ''
}

export function useCase(caseId: string): Case | undefined {
  return useStore((s) => s.cases[caseId])
}

/** The case for the current route. Case routes render inside CaseLayout, which guarantees it. */
export function useCurrentCase(): Case {
  const id = useCaseId()
  const c = useStore((s) => s.cases[id])
  if (!c) throw new Error(`Case ${id} not found`)
  return c
}

export function useCaseEvidence(caseId: string) {
  return useStore(useShallow(selectCaseEvidence(caseId)))
}

export function useCaseCharacters(caseId: string) {
  return useStore(useShallow(selectCaseCharacters(caseId)))
}
