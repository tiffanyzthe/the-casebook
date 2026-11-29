// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
import { expect, type Page } from '@playwright/test'

/**
 * WebKit (the iPad's engine) logs these when a test's page.goto() reloads the page while a
 * lazily loaded screen, or a photo's blob: URL, is still loading. In the app, moving between
 * screens never reloads the page, so they can't happen there; a screen that really failed to
 * load still fails the test because its heading never appears.
 */
const ABORTED_BY_RELOAD =
  /Importing a module script failed|blob:\S*[0-9a-f-]{36} due to access control checks|\/[0-9a-f-]{36} due to access control checks/

/** Fails the test if the page logs a console error or throws. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !ABORTED_BY_RELOAD.test(m.text())) errors.push(m.text())
  })
  page.on('pageerror', (e) => {
    if (!ABORTED_BY_RELOAD.test(e.message)) errors.push(e.message)
  })
  return errors
}

export async function noErrors(errors: string[]) {
  expect(errors, errors.join('\n')).toEqual([])
}

/** Reads the persisted store straight from localStorage. */
export async function savedState(page: Page): Promise<{
  cases: Record<string, { title: string; currentChapter: number }>
  evidence: Record<
    string,
    {
      body: string
      chapter: number
      category: string
      caseId: string
      saidBy?: string
      kind: string
      mediaId?: string
    }
  >
  [k: string]: unknown
}> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('casebook') ?? '{}').state)
}

/** Headless Chrome can hang on getUserMedia; give it a microphone that hums a tone instead. */
export async function fakeMicrophone(page: Page) {
  await page.addInitScript(() => {
    const md = navigator.mediaDevices
    if (!md) return
    // On the prototype, because WebKit ignores an override on the instance.
    Object.defineProperty(Object.getPrototypeOf(md), 'getUserMedia', {
      configurable: true,
      value: async () => {
        const ctx = new AudioContext()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        gain.gain.value = 0.2
        const dest = ctx.createMediaStreamDestination()
        osc.connect(gain).connect(dest)
        osc.start()
        return dest.stream
      },
    })
  })
}

/** Simulates a reader who blocked the microphone. */
export async function deniedMicrophone(page: Page) {
  await page.addInitScript(() => {
    if (!navigator.mediaDevices) return
    Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices), 'getUserMedia', {
      configurable: true,
      value: async () => {
        throw new DOMException('Permission denied', 'NotAllowedError')
      },
    })
  })
}
