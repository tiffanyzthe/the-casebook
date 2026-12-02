// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// Shell for every case screen (frames 04–11): running head, section nav, Quick Capture
// reachable from anywhere (button or the C key), and the shared clue / person editors.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { Page } from '../components/Page'
import { RunningHead } from '../components/RunningHead'
import { CharacterEditor } from '../features/cast/CharacterEditor'
import { ClueEditor } from '../features/capture/ClueEditor'
import { QuickCapture } from '../features/capture/QuickCapture'
import { useCase, useCaseId } from '../store/hooks'
import { useStore } from '../store/store'
import { CaseUiContext, type CaptureOptions, type CaseUi } from './caseUi'
import shell from './AppShell.module.css'
import { ChapterControl } from './ChapterControl'

function isTyping(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    (el as HTMLElement).isContentEditable
  )
}

export function CaseLayout() {
  const caseId = useCaseId()
  const c = useCase(caseId)
  const openCase = useStore((s) => s.openCase)
  const [capture, setCapture] = useState<CaptureOptions | null>(null)
  const [clueId, setClueId] = useState<string | null>(null)
  const [characterId, setCharacterId] = useState<string | null>(null)

  useEffect(() => {
    if (c) openCase(caseId)
    // Only when the case changes, not on every edit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId])

  const ui: CaseUi = useMemo(
    () => ({
      openCapture: (opts) => setCapture(opts ?? {}),
      openClue: (id) => setClueId(id),
      openCharacter: (id) => setCharacterId(id),
    }),
    [],
  )

  const onKey = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'c' && e.key !== 'C') return
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (isTyping(document.activeElement) || document.querySelector('dialog[open]')) return
    e.preventDefault()
    setCapture({})
  }, [])
  useEffect(() => {
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onKey])

  if (!c) {
    return (
      <Page>
        <div style={{ paddingTop: 80 }}>
          <EmptyState
            heading="h1"
            title="This case isn't in your casebook"
            action={<ButtonLink to="/">Return to the front page</ButtonLink>}
          >
            It may have been deleted, or the link is from another browser. Your cases live in this
            browser only.
          </EmptyState>
        </div>
      </Page>
    )
  }

  const base = `/case/${c.id}`
  const tabs = [
    { to: `${base}/book`, numeral: 'I', label: 'The Book' },
    { to: `${base}/board`, numeral: 'II', label: 'Board' },
    { to: `${base}/cast`, numeral: 'III', label: 'Cast' },
    { to: `${base}/sort`, numeral: 'IV', label: 'Sort' },
    { to: `${base}/timeline`, numeral: 'V', label: 'Timeline' },
    { to: `${base}/theories`, numeral: 'VI', label: 'Theories' },
  ]

  return (
    <CaseUiContext.Provider value={ui}>
      <Page className={shell.caseShell}>
        <RunningHead
          title={c.title}
          tabs={tabs}
          right={
            <>
              <ChapterControl c={c} />
              <Link to={`${base}/recap`} className="recap-link tap-target">
                Recap
              </Link>
              <Button
                onClick={() => setCapture({})}
                aria-keyshortcuts="C"
                title="Quick capture (C)"
              >
                + Capture
              </Button>
            </>
          }
        />
        <main className={shell.screen}>
          <Outlet />
        </main>
      </Page>
      <QuickCapture caseId={c.id} options={capture} onClose={() => setCapture(null)} />
      <ClueEditor evidenceId={clueId} onClose={() => setClueId(null)} />
      <CharacterEditor
        caseId={c.id}
        characterId={characterId}
        onClose={() => setCharacterId(null)}
      />
    </CaseUiContext.Provider>
  )
}
