// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// Visits every route at both target sizes, fails on console errors, saves screenshots.
import { expect, test } from '@playwright/test'

const CASE = process.env.E2E_CASE_ID ?? 'styles'
const ROUTES = [
  '/',
  '/new',
  '/styleguide',
  `/case/${CASE}/book`,
  `/case/${CASE}/board`,
  `/case/${CASE}/cast`,
  `/case/${CASE}/sort`,
  `/case/${CASE}/timeline`,
  `/case/${CASE}/timeline/at/1290`,
  `/case/${CASE}/theories`,
  `/case/${CASE}/recap`,
  `/case/${CASE}/club`,
]
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
]

for (const size of SIZES) {
  for (const route of ROUTES) {
    test(`${route} at ${size.width}x${size.height} renders without console errors`, async ({
      page,
    }) => {
      const errors: string[] = []
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize(size)
      await page.goto(route)
      await expect(page.locator('h1').first()).toBeVisible()
      await page.waitForTimeout(300)
      const name = route.replace(/\//g, '_') || 'root'
      await page.screenshot({
        path: `test-results/screens/${size.width}${name}.png`,
        fullPage: false,
      })
      expect(errors, errors.join('\n')).toEqual([])
    })
  }
}
