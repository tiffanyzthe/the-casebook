// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
// The main narrative scenario from docs/SPEC.md, end to end.
import { expect, test, type Locator, type Page } from '@playwright/test'
import { fakeMicrophone, noErrors, savedState, watchErrors } from './helpers'

const NOTE = 'Dorcas heard the quarrel through the boudoir door'

async function drag(page: Page, from: Locator, to: Locator, toPos?: { x: number; y: number }) {
  // Sort's in-tray is one sideways-scrolling row, so the new card can start out of view.
  await from.scrollIntoViewIfNeeded()
  const a = await from.boundingBox()
  const b = await to.boundingBox()
  if (!a || !b) throw new Error('missing box')
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(a.x + a.width / 2 + 10, a.y + a.height / 2 + 10, { steps: 4 })
  await page.mouse.move(b.x + (toPos?.x ?? b.width / 2), b.y + (toPos?.y ?? b.height / 2), {
    steps: 15,
  })
  await page.mouse.up()
  // dnd-kit ignores a click in the same instant as a drop; a person never clicks that fast.
  await page.waitForTimeout(300)
}

test('Charlotte’s session: capture, sort, connect, check the night, theorise, recap, share', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const errors = watchErrors(page)
  await fakeMicrophone(page)

  // 1. The bookshelf; resume Styles at Chapter 6.
  await page.goto('/')
  await expect(page.getByText(/Your current case · a novel, read to chapter VI/i)).toBeVisible()
  await page.getByRole('link', { name: 'Resume the case' }).click()
  await expect(page.getByLabel('Read to')).toHaveValue('6')

  // 2. Quick Capture: a voice note about the overheard quarrel, stamped Ch. 6, into the in-tray.
  await page.getByRole('button', { name: '+ Capture' }).click()
  const cap = page.getByRole('dialog', { name: 'Quick capture' })
  await expect(cap.getByText('Stamped · Chapter VI')).toBeVisible()
  await cap.getByRole('tab', { name: 'Voice note' }).click()
  await cap.getByRole('button', { name: 'Record' }).click()
  await page.waitForTimeout(800)
  await cap.getByRole('button', { name: 'Stop' }).click()
  await expect(cap.getByLabel('Play back the voice note')).toBeVisible()
  await cap.getByLabel('Transcript').fill(NOTE)
  await cap.getByRole('button', { name: 'Save to the in-tray' }).click()
  await expect(cap).toBeHidden()
  const tray = page.getByRole('complementary', { name: 'The in-tray' })
  await expect(tray.getByText(NOTE)).toBeVisible()
  await expect(tray.getByText(/Unfiled · Ch\. VI/).first()).toBeVisible()

  // 3. Sort: it becomes Testimony, said by the maid.
  await page.getByRole('link', { name: /IV\. Sort/ }).click()
  await expect(page.getByRole('heading', { name: 'Sorting the evidence' })).toBeVisible()
  const card = page.getByRole('button', { name: new RegExp(NOTE) })
  await drag(page, card, page.getByLabel('Testimony', { exact: true }), { x: 200, y: 120 })
  await expect(page.getByLabel('Testimony', { exact: true }).getByText(NOTE)).toBeVisible()
  await page.getByLabel('Testimony', { exact: true }).getByText(NOTE).click()
  const editor = page.getByRole('dialog', { name: 'The clipping' })
  await editor.getByLabel('Said by').selectOption({ label: 'Dorcas, the devoted parlourmaid' })
  await editor.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('— Dorcas, unverified').last()).toBeVisible()

  // 4. Board: drag it in and connect it to the husband: "argued with", suspected.
  await page.getByRole('link', { name: /II\. Board/ }).click()
  await expect(page.getByRole('heading', { name: 'Evidence board' })).toBeVisible()
  const hide = page.getByRole('button', { name: 'Got it – hide this' })
  if (await hide.isVisible()) await hide.click()
  await drag(
    page,
    page
      .getByRole('complementary', { name: 'The in-tray' })
      .getByRole('button', { name: new RegExp(NOTE) }),
    page.locator('.react-flow__pane'),
    { x: 140, y: 140 },
  )
  const node = page.locator('.react-flow__node').filter({ hasText: NOTE })
  await expect(node).toBeVisible()
  await expect(node.getByText(/Testimony · Ch\. VI/)).toBeVisible()
  await node.hover()
  await drag(
    page,
    node.locator('.react-flow__handle').first(),
    page.locator('.react-flow__node').filter({ hasText: 'Alfred Inglethorp' }),
  )
  const pop = page.getByRole('dialog', { name: 'New thread' })
  await pop.getByLabel('How are they linked?').fill('argued with')
  await pop.getByRole('radio', { name: 'Suspected' }).check({ force: true })
  await pop.getByRole('button', { name: 'Pin the thread' }).click()
  await expect(
    page.getByRole('button', { name: /Thread: argued with \(suspected\)/ }),
  ).toBeVisible()

  // 5. Timeline: who was where at 9:30 p.m.; the alibi overlap is shaded.
  await page.getByRole('link', { name: /V\. Timeline/ }).click()
  await expect(
    page.getByText('when the poison was likely taken, my estimate from Ch. VI').first(),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /The village — per Alfred/ })).toBeVisible()
  await page.getByRole('slider', { name: 'Time' }).click()
  await expect(page.getByRole('heading', { name: 'What is known at this moment?' })).toBeVisible()
  await expect(page.getByText('9:30')).toBeVisible()
  await expect(page.getByText('Emily Inglethorp').first()).toBeVisible()
  await expect(page.getByText(/overlaps when the poison was likely taken/)).toBeVisible()

  // 6. Theories: the husband drops below the companion; confidence up; Make your case.
  await page.getByRole('link', { name: /VI\. Theories/ }).click()
  await page.getByRole('button', { name: 'Move Alfred Inglethorp down' }).click()
  const lineup = page.getByRole('complementary', { name: 'The lineup' })
  await expect(lineup.locator('li').first()).toContainText('Evelyn Howard')
  await expect(lineup.locator('li').nth(1)).toContainText('Alfred Inglethorp')
  const alfred = page.getByRole('article', { name: 'Theory: Alfred Inglethorp' })
  await alfred.getByLabel('My confidence').fill('75')
  await expect(alfred.getByText('75 per cent')).toBeVisible()
  await alfred.getByRole('button', { name: 'Make your case' }).click()
  const caseView = page.getByRole('dialog', { name: 'The case against Alfred Inglethorp' })
  await expect(caseView.getByText(/What this case doesn’t explain yet · [2-9]/)).toBeVisible()
  await caseView.getByRole('button', { name: 'Done' }).click()

  // 7. Recap at Chapter 6: nothing from later chapters. Then share the lineup.
  await page.getByLabel('Read to').selectOption('7')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '+ Capture' }).click()
  await page
    .getByRole('dialog', { name: 'Quick capture' })
    .getByLabel('Your note')
    .fill('A chapter seven discovery')
  await page
    .getByRole('dialog', { name: 'Quick capture' })
    .getByRole('button', { name: 'Save to the in-tray' })
    .click()
  await page.getByLabel('Read to').selectOption('6')
  await page.getByRole('link', { name: 'Recap' }).click()
  await expect(page.getByRole('heading', { name: 'The Mysterious Affair at Styles' })).toBeVisible()
  await expect(page.getByText('Chapters I–VI, from your own notes.')).toBeVisible()
  await expect(page.getByText(NOTE, { exact: true })).toBeVisible()
  await expect(page.getByText('A chapter seven discovery')).toHaveCount(0)
  await page.goto('/case/styles/theories')
  await page.getByRole('button', { name: 'Share with the club' }).click()
  await expect(page.getByText(/Shared, locked at Chapter VI for club members/)).toBeVisible()
  const state = await savedState(page)
  expect(
    (state.clubs as Record<string, { myShare?: { chapter: number; rankedSuspectIds: string[] } }>)
      .styles?.myShare,
  ).toMatchObject({ chapter: 6 })
  expect(
    (state.clubs as Record<string, { myShare?: { rankedSuspectIds: string[] } }>).styles?.myShare
      ?.rankedSuspectIds[0],
  ).toBe('s-evelyn')
  await noErrors(errors)
})
