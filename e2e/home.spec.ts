// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
import { expect, test } from '@playwright/test'
import { deniedMicrophone, fakeMicrophone, noErrors, savedState, watchErrors } from './helpers'

test('front page leads with Styles and opens it', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'The Mysterious Affair at Styles' })).toBeVisible()
  await page.getByRole('link', { name: 'Resume the case' }).click()
  await expect(page).toHaveURL(/\/case\/styles\/board/)
  await expect(page.getByRole('navigation', { name: 'Case sections' })).toBeVisible()
  await noErrors(errors)
})

test('a new case validates, files, and keeps its own chapter', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/new')
  await page.getByRole('button', { name: 'File the case →' }).click()
  await expect(page.getByText('Give the case a title.')).toBeVisible()
  await page.getByRole('radio', { name: 'Television' }).check({ force: true })
  await page.getByRole('button', { name: 'Disappearance' }).click()
  await expect(page.getByText('the missing person')).toBeVisible()
  await page.getByLabel('Title').fill('Hollow Creek')
  await page.getByLabel('Episodes').fill('8')
  await page.getByLabel('Watched as far as').selectOption('4')
  await page.getByRole('button', { name: 'File the case →' }).click()
  await expect(page).toHaveURL(/\/case\/case-.+\/board/)
  await expect(page.getByText('Hollow Creek')).toBeVisible()
  const state = await savedState(page)
  const created = Object.values(state.cases).find((c) => c.title === 'Hollow Creek')
  expect(created?.currentChapter).toBe(4)
  expect(state.cases.styles?.currentChapter).toBe(6)
  await noErrors(errors)
})

test('quick capture saves a written note stamped with the chapter (C key)', async ({ page }) => {
  const errors = watchErrors(page)
  await page.goto('/case/styles/board')
  await expect(page.getByRole('navigation', { name: 'Case sections' })).toBeVisible()
  await page.keyboard.press('c')
  const dialog = page.getByRole('dialog', { name: 'Quick capture' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('Stamped · Chapter VI')).toBeVisible()
  await dialog.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(dialog.getByText('Write the note first.')).toBeVisible()
  await dialog.getByLabel('Your note').fill('Dorcas says the tray stood unattended')
  await dialog.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(dialog).toBeHidden()
  const state = await savedState(page)
  const note = Object.values(state.evidence).find(
    (e) => e.body === 'Dorcas says the tray stood unattended',
  )
  expect(note).toMatchObject({ chapter: 6, category: 'inbox', caseId: 'styles' })
  await noErrors(errors)
})

test('voice capture records with the fake mic and keeps audio without a transcript', async ({
  page,
}) => {
  const errors = watchErrors(page)
  await fakeMicrophone(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: '+ Capture' }).click()
  const dialog = page.getByRole('dialog', { name: 'Quick capture' })
  await dialog.getByRole('tab', { name: 'Voice note' }).click()
  await dialog.getByRole('button', { name: 'Record' }).click()
  await expect(dialog.getByText(/Rec 0:0/)).toBeVisible()
  await page.waitForTimeout(1200)
  await dialog.getByRole('button', { name: 'Stop' }).click()
  await expect(dialog.getByLabel('Play back the voice note')).toBeVisible()
  await dialog.getByLabel('Transcript').fill('The maid overheard the quarrel at four')
  await dialog.getByLabel('Said by').selectOption({ label: 'Dorcas, the devoted parlourmaid' })
  await dialog.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(dialog).toBeHidden()
  const state = await savedState(page)
  const note = Object.values(state.evidence).find(
    (e) => e.body === 'The maid overheard the quarrel at four',
  )
  expect(note).toMatchObject({ kind: 'voice', saidBy: 's-dorcas', chapter: 6 })
  expect(note?.mediaId).toBeTruthy()
  await noErrors(errors)
})

test('a blocked microphone explains itself and offers a written note', async ({ page }) => {
  const errors = watchErrors(page)
  await deniedMicrophone(page)
  await page.goto('/case/styles/board')
  await page.getByRole('button', { name: '+ Capture' }).click()
  const dialog = page.getByRole('dialog', { name: 'Quick capture' })
  await dialog.getByRole('tab', { name: 'Voice note' }).click()
  await dialog.getByRole('button', { name: 'Record' }).click()
  await expect(dialog.getByRole('alert')).toContainText('Microphone access is blocked')
  await dialog.getByRole('button', { name: 'Write it instead' }).click()
  await expect(dialog.getByLabel('Your note')).toBeVisible()
  await noErrors(errors)
})
