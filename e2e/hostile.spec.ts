// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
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

// ---------- Timeline, Theories, Recap and Club, the way a TA would poke at them ----------

test('switching cases resets each screen, and a refresh keeps what you picked', async ({
  page,
}) => {
  const errors = watchErrors(page)
  // Recap: the chapter and grouping survive a refresh, but not a switch to another case.
  await page.goto('/case/styles/recap')
  await page.locator('select').first().selectOption('3')
  await page.getByRole('button', { name: 'Place', exact: true }).click()
  await expect(page).toHaveURL(/upto=3/)
  await page.reload()
  await expect(page.getByText(/Chapters I–III, from your own notes/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Your notes, by place' })).toBeVisible()
  await page.goto('/case/hound/recap')
  await expect(page.getByText(/Chapters I–IV, from your own notes/)).toBeVisible()

  // Club: meeting mode survives a refresh.
  await page.goto('/case/styles/club')
  await page.getByRole('button', { name: 'Meeting mode' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Leave meeting mode' })).toBeVisible()

  // Moment: the account you opened survives a refresh.
  await page.goto('/case/styles/timeline/at/1290')
  const entries = page
    .getByRole('region', { name: 'What is known at this moment?' })
    .getByRole('button', { pressed: false })
  const heading = page.getByRole('complementary', { name: 'The account' }).locator('h2')
  const before = await heading.innerText()
  await entries.first().click()
  await expect(page).toHaveURL(/clue=/)
  await expect(heading).not.toHaveText(before)
  const title = await heading.innerText()
  await page.reload()
  await expect(page.getByRole('complementary', { name: 'The account' }).locator('h2')).toHaveText(
    title,
  )

  // Odd URLs fall back instead of crashing.
  await page.goto('/case/styles/recap?upto=banana&by=nonsense')
  await expect(page.getByText(/Chapters I–VI, from your own notes/)).toBeVisible()
  await page.goto('/case/styles/timeline/at/notatime?clue=nope')
  await expect(page.getByRole('heading', { name: 'What is known at this moment?' })).toBeVisible()
  await noErrors(errors)
})

test('a long timeline title wraps, and a new case can mark and remove the time of death', async ({
  page,
}) => {
  const errors = watchErrors(page)
  await page.goto('/new')
  await page.getByLabel('Title').fill('The Lantern Room')
  await page.getByLabel('Chapters').fill('3')
  await page.getByRole('button', { name: 'File the case →' }).click()
  await expect(page).toHaveURL(/\/board$/)
  const base = page.url().replace(/\/board$/, '')
  await page.goto(`${base}/timeline`)

  await page.getByRole('button', { name: 'rename' }).click()
  await page.getByLabel('Timeline title').fill('W'.repeat(60))
  await page.getByRole('button', { name: 'Save' }).click()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)

  await page.getByRole('button', { name: 'mark the time of death' }).click()
  const pop = page.getByRole('dialog', { name: 'When the crime happened' })
  await pop.getByLabel('From').selectOption(String(20 * 60))
  await pop.getByLabel('Until').selectOption(String(21 * 60))
  await pop.getByRole('button', { name: 'Save' }).click()
  await expect(pop).toBeHidden()
  const saved = await savedState(page)
  const id = Object.keys(saved.cases).find((k) => saved.cases[k]?.title === 'The Lantern Room')
  const win = (saved.cases as Record<string, { crimeWindow?: { start: number; label: string } }>)[
    id ?? ''
  ]?.crimeWindow
  expect(win?.start).toBe(20 * 60)
  expect(win?.label).toBe('estimated time of death')

  await page.getByRole('button', { name: 'time of death', exact: true }).click()
  await page
    .getByRole('dialog', { name: 'When the crime happened' })
    .getByRole('button', { name: 'Remove it' })
    .click()
  await expect(page.getByRole('button', { name: 'mark the time of death' })).toBeVisible()
  await noErrors(errors)
})

test('the club meeting never shows a suspect from beyond the slowest reader', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/club?meeting=1')
  // Opening a case saves the store, so the seed is in localStorage from here on.
  await expect.poll(async () => (await savedState(page))?.clubs).toBeTruthy()
  const state = await savedState(page)
  const club = (state.clubs as Record<string, { members: { readTo: number }[] }>).styles
  const safe = Math.min(6, ...(club?.members ?? []).map((m) => m.readTo))
  const people = state.characters as Record<string, { name: string; firstChapter: number }>
  const you = page.getByRole('heading', { name: 'You', exact: true }).locator('..')
  for (const p of Object.values(people)) {
    if (p.firstChapter > safe) await expect(you.getByText(p.name, { exact: true })).toHaveCount(0)
  }
  await noErrors(errors)
})
