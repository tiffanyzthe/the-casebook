// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { expect, type Page } from '@playwright/test'

/** Fails the test if the page logs a console error or throws. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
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
    md.getUserMedia = async () => {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      gain.gain.value = 0.2
      const dest = ctx.createMediaStreamDestination()
      osc.connect(gain).connect(dest)
      osc.start()
      return dest.stream
    }
  })
}

/** Simulates a reader who blocked the microphone. */
export async function deniedMicrophone(page: Page) {
  await page.addInitScript(() => {
    if (!navigator.mediaDevices) return
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('Permission denied', 'NotAllowedError')
    }
  })
}
