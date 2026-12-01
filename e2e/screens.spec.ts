// AI-assisted: generated with Claude Code (Claude), reviewed by: pending. See README "AI use".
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
// iPad Pro 11" and iPad Air, in landscape.
const SIZES = [
  { width: 1194, height: 834 },
  { width: 1180, height: 820 },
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
      // Nothing may scroll sideways on the iPad.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, 'page scrolls sideways').toBeLessThanOrEqual(0)
      const name = route.replace(/\//g, '_') || 'root'
      await page.screenshot({
        path: `test-results/screens/${test.info().project.name}-${size.width}${name}.png`,
        fullPage: false,
      })
      expect(errors, errors.join('\n')).toEqual([])
    })
  }
}
