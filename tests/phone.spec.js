import { test, expect } from '@playwright/test'

const button = (root, name) => root.getByRole('button', { name, exact: true }).first()
const tap = (root, name) => button(root, name).tap()
const panel = (page) => page.locator('dialog[open]')

test.use({ hasTouch: true, viewport: { width: 390, height: 715 }, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('/')
  await expect(button(page, 'Log workout')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
})

async function keyboard(page, height) {
  // Desktop engines don't summon the iPhone keyboard. Change only the
  // visual viewport, leaving the full document and layout viewport intact.
  await page.evaluate((h) => {
    if (h) Object.defineProperty(visualViewport, 'height', { configurable: true, value: h })
    else delete visualViewport.height
    visualViewport.dispatchEvent(new Event('resize'))
  }, height)
  await expect(panel(page)).toHaveClass(height ? /keyboardOpen/ : /^$/)
}

test('Touch search keeps results above the keyboard and returns from Custom to the same filter', async ({
  page,
}) => {
  const d = panel(page)
  await tap(page, 'Log workout')
  await tap(d, 'Manual')
  const rows = d.locator('.pick')
  const [first, second] = await Promise.all([rows.first().boundingBox(), rows.nth(1).boundingBox()])
  expect(first.height).toBeGreaterThanOrEqual(56)
  expect(second.y - first.y - first.height).toBeGreaterThanOrEqual(8)
  const search = d.getByLabel('Find exercise')
  await search.tap()
  await keyboard(page, 365)
  const y = (await search.boundingBox()).y
  await search.fill('pushups')
  await expect(rows).toHaveCount(1)
  await expect(rows).toContainText('Push-ups')
  expect((await search.boundingBox()).y).toBeCloseTo(y, 0)
  const match = await rows.first().boundingBox()
  expect(match.y + match.height).toBeLessThan(365)
  await search.fill('Cable fly')
  await expect(d.getByRole('status')).toContainText('No matching')
  await keyboard(page, 0)
  await d.getByLabel('Discipline').selectOption('Strength')
  await tap(d, 'Custom exercise')
  await expect(d.getByLabel('Exercise name')).toHaveValue('Cable fly')
  await tap(d, 'Back')
  await expect(search).toHaveValue('Cable fly')
  await expect(d.getByLabel('Discipline')).toHaveValue('Strength')
  await tap(d, 'Clear search')
  await expect(rows.first()).toContainText('Bench press')
})

test('A mixed log keeps the new exercise visible and a small phone has room for every effort score', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const d = panel(page)
  await tap(page, 'Log workout')
  await tap(d, 'Manual')
  await d.locator('.pick').first().tap()
  await d.getByLabel('Set 1 reps').fill('12')
  for (let n = 2; n <= 4; n++) await tap(d, 'Add set')
  await expect(d.getByLabel('Set 4 reps')).toHaveValue('12')
  await tap(d, 'Add exercise')
  await d.getByLabel('Find exercise').fill('run')
  await d.locator('.pick').tap()
  const distance = d.getByLabel('Distance (km)')
  await expect(distance).toBeInViewport({ ratio: 0.98 })
  await distance.tap()
  await keyboard(page, 295)
  await distance.fill('0.75')
  const box = await distance.boundingBox()
  expect(box.y + box.height).toBeLessThan(295)
  const header = await d.locator('.sheetHead').boundingBox()
  expect(box.y).toBeGreaterThanOrEqual(header.y + header.height)
  await keyboard(page, 0)
  const targets = d.locator('.effort button,.removeExercise,.setActions button')
  expect(
    await targets.evaluateAll((els) =>
      els.every((el) => el.offsetWidth >= 44 && el.offsetHeight >= 44),
    ),
  ).toBe(true)
  await tap(d, 'Effort 8 of 10')
  await expect(button(d, 'Effort 8 of 10')).toHaveAttribute('aria-pressed', 'true')
  await tap(d, 'Save workout')
  await expect(button(d, 'Done')).toBeVisible()
})

test('On a narrow phone the live pal, exercise switcher and rest actions stay reachable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const d = panel(page)
  await tap(page, 'Training')
  await tap(page, 'Train now')
  await d.locator('.planName').filter({ hasText: 'Full Body' }).tap()
  await expect(d.locator('.yard canvas')).toBeInViewport({ ratio: 0.98 })
  expect(await d.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await tap(d, '+ Add exercise')
  await d.getByLabel('Find exercise').fill('Single leg Romanian deadlift with kettlebells')
  await tap(d, 'Custom exercise')
  await tap(d, 'Add exercise')
  await expect(d.locator('h3')).toContainText('Single leg Romanian')
  await d.getByLabel('Set 1 reps').fill('8')
  await tap(d, 'Complete set 1')
  await tap(d, '+15s')
  await tap(d, 'Skip rest')
  await tap(d, 'Swap')
  await tap(d, 'Custom exercise')
  await page.goBack()
  await expect(d.getByLabel('Find exercise')).toBeVisible()
  await tap(d, 'Back')
  await expect(d.locator('h3')).toContainText('Single leg Romanian')
  await tap(d, 'Finish workout')
  await expect(d.getByLabel('Set 1 reps')).toHaveValue('8')
})

test('Journal and replay period text clears the calendar and dropdown arrow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const d = panel(page)
  for (const [open, period] of [
    ['Training replay', 'Replay period'],
    ['Training journal', 'Journal period'],
  ]) {
    await tap(page, open)
    const control = d.getByLabel(period)
    await control.selectOption('1')
    const spacing = await control.evaluate((el) => {
      const icon = el.parentElement.querySelector('svg').getBoundingClientRect()
      const style = getComputedStyle(el)
      return {
        left: el.getBoundingClientRect().left + parseFloat(style.paddingLeft) - icon.right,
        right: parseFloat(style.paddingRight),
      }
    })
    expect(spacing.left).toBeGreaterThanOrEqual(4)
    expect(spacing.right).toBeGreaterThanOrEqual(22)
    await tap(d, 'Close')
  }
})

test('Rotating across the two landscape layouts leaves space for the notch and home bar', async ({
  page,
}) => {
  test.slow()
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--safe-side', '59px')
    document.documentElement.style.setProperty('--safe', '21px')
  })
  for (const [width, height] of [
    [812, 375],
    [852, 393],
  ]) {
    await page.setViewportSize({ width, height })
    const clear = async (selector) => {
      const controls = page.locator(selector)
      await expect(controls.first()).toBeVisible()
      expect(
        await controls.evaluateAll((els) =>
          els
            .filter((e) => {
              const r = e.getBoundingClientRect()
              return r.left < 58 || r.right > innerWidth - 58 || r.bottom > innerHeight - 20
            })
            .map((e) => e.className),
        ),
      ).toEqual([])
    }
    await tap(page, 'Home')
    await clear('.pepBar button,.pepNav button,.showroom .orb,.workoutActions button')
    await tap(page, 'Customize')
    await clear('dialog .sheetHead button,dialog .rack button,dialog .checkout button')
    await tap(panel(page), 'Close')
    await tap(page, 'Shop')
    await clear('.shopPage .rack button,.shopPage .checkout button,.pepNav button')
    await tap(page, 'Home')
  }
})
