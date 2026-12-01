// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// A finger, not a mouse: press and hold a card, then drag it. WebKit won't let a test fake a
// touch, so these run in Chromium with a touch screen, sending real touch input through the
// DevTools protocol. They cover the three drags a reader does on the iPad: in-tray to board,
// a clipping onto the timeline, and re-ranking the lineup.
import { expect, test, type Locator, type Page } from '@playwright/test'
import { noErrors, savedState, watchErrors } from './helpers'

test.use({ hasTouch: true })
test.skip(({ browserName }) => browserName !== 'chromium', 'touch input needs Chromium')

async function fingerDrag(page: Page, from: Locator, to: { x: number; y: number }) {
  const box = await from.boundingBox()
  if (!box) throw new Error('nothing to press')
  const cdp = await page.context().newCDPSession(page)
  const sx = box.x + box.width / 2
  const sy = box.y + Math.min(box.height / 2, 30)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
    })
  await touch('touchStart', sx, sy)
  await page.waitForTimeout(350) // press and hold
  const steps = 16
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', sx + ((to.x - sx) * i) / steps, sy + ((to.y - sy) * i) / steps)
    await page.waitForTimeout(16)
  }
  await touch('touchEnd', to.x, to.y)
  await page.waitForTimeout(300)
}

async function centre(l: Locator, dx = 0, dy = 0) {
  const b = await l.boundingBox()
  if (!b) throw new Error('missing box')
  return { x: b.x + b.width / 2 + dx, y: b.y + b.height / 2 + dy }
}

test('a finger carries a clipping from the in-tray onto the board', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: 'Got it – hide this' }).click()
  const tray = page.getByRole('complementary', { name: 'The in-tray' })
  const card = tray.getByRole('button', { name: /Verdict: wilful murder/ })
  const pane = page.locator('.react-flow__pane')
  const b = await pane.boundingBox()
  if (!b) throw new Error('no board')
  await fingerDrag(page, card, { x: b.x + 140, y: b.y + b.height - 120 })
  await expect(
    page.locator('.react-flow__node').filter({ hasText: 'Verdict: wilful murder' }),
  ).toBeVisible()
  await noErrors(errors)
})

test('a finger re-ranks the lineup, and the order is saved', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/theories')
  const lineup = page.getByRole('complementary', { name: 'The lineup' })
  const second = lineup.getByRole('listitem').nth(1)
  const name = (await second.locator('span').nth(1).locator('span').first().innerText()).trim()
  const first = lineup.getByRole('listitem').first()
  await fingerDrag(
    page,
    second.getByRole('button', { name: /Drag .* to re-rank/ }),
    await centre(first, 0, -20),
  )
  await expect(lineup.getByRole('listitem').first()).toContainText(name)
  await expect
    .poll(async () => {
      const st = await savedState(page)
      const ids = (st?.lineups as Record<string, { rankedSuspectIds: string[] }> | undefined)
        ?.styles?.rankedSuspectIds
      const people = st?.characters as Record<string, { name: string }> | undefined
      return ids && people ? people[ids[0] ?? '']?.name : undefined
    })
    .toBe(name)
  await noErrors(errors)
})

test('a finger places an unplaced clipping on a timeline row', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/timeline')
  const side = page.getByRole('complementary', { name: 'Not yet placed' })
  const card = side.getByRole('button').first()
  const label = (await card.getAttribute('aria-label')) ?? ''
  const body = label.split('. Press and hold')[0] ?? ''
  const row = page.locator('[data-row]').first()
  const r = await row.boundingBox()
  if (!r) throw new Error('no row')
  await fingerDrag(page, card, { x: r.x + r.width * 0.55, y: r.y + r.height / 2 })
  await expect(
    side.getByRole('button', { name: new RegExp(`^${escape(body.slice(0, 30))}`) }),
  ).toHaveCount(0)
  await noErrors(errors)
})

function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
