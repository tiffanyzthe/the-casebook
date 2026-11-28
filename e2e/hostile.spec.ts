// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// A TA who won't follow the script: long text, deleting things that are used everywhere,
// odd chapters, refreshes, and a non-image "photo".
import { expect, test } from '@playwright/test'
import { noErrors, savedState, watchErrors } from './helpers'

test('very long notes, deleting a clue used on the board, timeline and in a theory', async ({
  page,
}) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: '+ Capture' }).click()
  const cap = page.getByRole('dialog', { name: 'Quick capture' })
  await cap.getByLabel('Your note').fill('Very long note '.repeat(140))
  await cap.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(cap).toBeHidden()

  // s-e12 (Alfred poured the coffee) is on the board, on the timeline, and cited by a theory.
  await page
    .locator('.react-flow__node')
    .filter({ hasText: 'After supper Alfred poured' })
    .dblclick()
  await page.goto('/case/styles/sort')
  await page.getByRole('button', { name: /After supper Alfred poured/ }).click()
  const editor = page.getByRole('dialog', { name: 'The clipping' })
  await editor.getByRole('button', { name: 'Delete this clipping' }).click()
  await page
    .getByRole('dialog', { name: 'Delete this clipping?' })
    .getByRole('button', { name: 'Delete' })
    .click()
  await expect(page.getByText('After supper Alfred poured')).toHaveCount(0)
  const state = await savedState(page)
  expect(state.evidence['s-e12']).toBeUndefined()
  expect(
    Object.values(state.boardNodes as Record<string, { ref: { id: string } }>).some(
      (n) => n.ref.id === 's-e12',
    ),
  ).toBe(false)
  for (const route of ['board', 'timeline', 'theories', 'timeline/at/1215']) {
    await page.goto(`/case/styles/${route}`)
    await expect(page.locator('h1').first()).toBeVisible()
  }
  await expect(page.getByText('After supper Alfred poured')).toHaveCount(0)
  await noErrors(errors)
})

test('chapter one and the last chapter, refresh keeps everything', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/recap')
  await page.locator('select').first().selectOption('1')
  await expect(page.getByText(/Chapter I, from your own notes/)).toBeVisible()
  await expect(page.getByText('The post-mortem says strychnine.')).toHaveCount(0)
  await page.goto('/case/styles/board')
  await page.getByLabel('Read to').selectOption('13')
  await page.reload()
  await expect(page.getByLabel('Read to')).toHaveValue('13')
  await page.goto('/case/hound/board')
  await expect(page.getByLabel('Read to')).toHaveValue('4')
  await page.goto('/case/styles/book')
  await expect(page.getByRole('heading', { name: 'The Inquest' })).toBeVisible()
  await noErrors(errors)
})

test('a non-image photo is refused politely', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: '+ Capture' }).click()
  const cap = page.getByRole('dialog', { name: 'Quick capture' })
  await cap.getByRole('tab', { name: 'Photo of a page' }).click()
  await cap
    .getByLabel('Choose a photo')
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') })
  await expect(cap.getByRole('alert')).toContainText('isn’t an image')
  await cap.getByLabel('Choose a photo').setInputFiles({
    name: 'page.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    ),
  })
  await expect(cap.getByAltText('Preview of the photo')).toBeVisible()
  await cap.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(cap).toBeHidden()
  const state = await savedState(page)
  expect(
    Object.values(state.evidence).some((e) => e.kind === 'photo' && e.body === 'Photo of a page'),
  ).toBe(true)
  await noErrors(errors)
})
