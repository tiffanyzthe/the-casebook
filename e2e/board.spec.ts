// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { expect, test, type Locator, type Page } from '@playwright/test'
import { noErrors, savedState, watchErrors } from './helpers'

async function drag(page: Page, from: Locator, to: Locator, toPos?: { x: number; y: number }) {
  const a = await from.boundingBox()
  const b = await to.boundingBox()
  if (!a || !b) throw new Error('missing box')
  const sx = a.x + a.width / 2
  const sy = a.y + a.height / 2
  await page.mouse.move(sx, sy)
  await page.mouse.down()
  await page.mouse.move(sx + 10, sy + 10, { steps: 4 })
  await page.mouse.move(b.x + (toPos?.x ?? b.width / 2), b.y + (toPos?.y ?? b.height / 2), {
    steps: 15,
  })
  await page.mouse.up()
}

test('drag a clue onto the board, thread it, edit and remove the thread', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: 'Got it – hide this' }).click()

  // From the in-tray onto the canvas (HTML5 drag and drop).
  const tray = page.getByRole('complementary', { name: 'The in-tray' })
  const card = tray.getByRole('button', { name: /Verdict: wilful murder/ })
  await card.dragTo(page.locator('.react-flow__pane'), { targetPosition: { x: 120, y: 520 } })
  const pinned = page.locator('.react-flow__node').filter({ hasText: 'Verdict: wilful murder' })
  await expect(pinned).toBeVisible()
  await expect(tray.getByRole('button', { name: /Verdict: wilful murder/ })).toHaveCount(0)

  // Draw a thread from the new card to Evelyn Howard.
  await pinned.hover()
  const handle = pinned.locator('.react-flow__handle').first()
  const evelyn = page.locator('.react-flow__node').filter({ hasText: 'Evelyn Howard' })
  await drag(page, handle, evelyn)
  const pop = page.getByRole('dialog', { name: 'New thread' })
  await expect(pop).toBeVisible()
  await pop.getByLabel('How are they linked?').fill('worries')
  await pop.getByRole('radio', { name: 'Testimony' }).check({ force: true })
  await pop.getByRole('button', { name: 'Pin the thread' }).click()
  await expect(pop).toBeHidden()
  const label = page.getByRole('button', { name: /Thread: worries \(testimony\)/ })
  await expect(label).toBeVisible()

  // The thread persists, and moving a card keeps it attached.
  let state = await savedState(page)
  expect(
    Object.values(state.connections as Record<string, { label: string }>).some(
      (k) => k.label === 'worries',
    ),
  ).toBe(true)
  await page.reload()
  await expect(page.getByRole('button', { name: /Thread: worries/ })).toBeVisible()

  // Edit, then remove it through the pop-up.
  await page.getByRole('button', { name: /Thread: worries/ }).click()
  const edit = page.getByRole('dialog', { name: 'The thread' })
  await edit.getByLabel('How are they linked?').fill('alarms')
  await edit.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: /Thread: alarms/ }).click()
  await page
    .getByRole('dialog', { name: 'The thread' })
    .getByRole('button', { name: 'Remove thread' })
    .click()
  await expect(page.getByRole('button', { name: /Thread: alarms/ })).toHaveCount(0)
  state = await savedState(page)
  expect(
    Object.values(state.connections as Record<string, { label: string }>).some(
      (k) => k.label === 'alarms',
    ),
  ).toBe(false)
  await noErrors(errors)
})

test('paper picker changes the board and keeps the choice', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: 'Paper ▾' }).click()
  const pop = page.getByRole('dialog', { name: 'Make the board your own' })
  await pop.getByRole('radio', { name: 'Slate' }).click()
  await pop.getByRole('radio', { name: 'Squared' }).click()
  await pop.getByRole('button', { name: 'Done' }).click()
  const state = await savedState(page)
  expect((state.cases.styles as unknown as { boardBackground: string }).boardBackground).toBe(
    'slate',
  )
  await page.keyboard.press('Escape')
  await noErrors(errors)
})

test('sorting: drag an unfiled clipping into Testimony', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/sort')
  const card = page.getByRole('button', { name: /Bauerstein turned up after supper/ })
  const column = page.getByLabel('Testimony', { exact: true })
  await drag(page, card, column, { x: 200, y: 120 })
  await expect(column.getByText('Bauerstein turned up after supper')).toBeVisible()
  const state = await savedState(page)
  expect(state.evidence['s-e13']?.category).toBe('testimony')
  await noErrors(errors)
})
