// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Every tab of a brand-new case, and of the lighter Hound case, renders a designed empty state
// without console errors.
import { expect, test } from '@playwright/test'
import { noErrors, watchErrors } from './helpers'

const TABS = [
  'book',
  'board',
  'cast',
  'sort',
  'timeline',
  'timeline/at/1290',
  'theories',
  'recap',
  'club',
]

test('a brand-new case has an empty state on every tab', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/new')
  await page.getByLabel('Title').fill('The Lantern Room')
  await page.getByLabel('Chapters').fill('1')
  await page.getByRole('button', { name: 'File the case →' }).click()
  await expect(page).toHaveURL(/\/board$/)
  const base = page.url().replace(/\/board$/, '')
  for (const tab of TABS) {
    await page.goto(`${base}/${tab}`)
    await expect(page.locator('h1, h2').first(), tab).toBeVisible()
    await page.screenshot({ path: `test-results/screens/empty_${tab.replace(/\//g, '_')}.png` })
  }
  await page.goto(`${base}/board`)
  await expect(page.getByText('The board is bare')).toBeVisible()
  await page.goto(`${base}/book`)
  await expect(page.getByText('No book linked to this case')).toBeVisible()
  await noErrors(errors)
})

test('the Hound case renders every tab', async ({ page }) => {
  const errors = watchErrors(page)
  for (const tab of TABS) {
    await page.goto(`/case/hound/${tab}`)
    await expect(page.locator('h1, h2').first(), tab).toBeVisible()
  }
  await page.goto('/case/hound/timeline')
  await expect(page.getByText('Nothing placed in time yet')).toBeVisible()
  await noErrors(errors)
})

test('an unknown case and an unknown page both lead home', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/nope/board')
  await expect(page.getByText("This case isn't in your casebook")).toBeVisible()
  await page.goto('/case/nope/recap')
  await expect(page.getByText("This case isn't in your casebook")).toBeVisible()
  await page.goto('/somewhere/else')
  await expect(page.getByRole('link', { name: 'Return to the front page' })).toBeVisible()
  await noErrors(errors)
})
