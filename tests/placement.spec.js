import { expect, test } from '@playwright/test'

const button = (where, name) => where.getByRole('button', { name, exact: true })
const tap = (where, name) => button(where, name).tap()
test.use({ hasTouch: true, viewport: { width: 390, height: 759 }, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('/')
  await expect(button(page, 'Log workout')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
})

test('Both workout actions clear mobile navigation and match the Training tab', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 759],
    [393, 852],
    [430, 932],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate((insets) => {
      document.documentElement.style.setProperty('--safe', insets ? '34px' : '0px')
      document.documentElement.style.setProperty('--safe-top', insets ? '59px' : '0px')
    }, height >= 800)
    const nav = await page.locator('.pepNav').boundingBox()
    for (const name of ['Log workout', 'Train now']) {
      const box = await button(page, name).boundingBox()
      expect(box.y + box.height, name + ' at ' + width).toBeLessThan(nav.y - 5)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    const left = await button(page, 'Customize').boundingBox()
    const right = await button(page, 'Play and care').boundingBox()
    expect(left.y).toBeCloseTo(right.y, 0)
    expect(left.height).toEqual(right.height)
  }
  const actions = page.locator('.workoutActions button')
  const labels = await actions.allTextContents()
  await tap(page, 'Train now')
  const d = page.getByRole('dialog')
  await expect(d.locator('.planName').first()).toBeVisible()
  await tap(d, 'Close')
  await tap(page, 'Training')
  await expect(actions).toHaveText(labels)
  await tap(page, 'Log workout')
  await expect(d.getByLabel('Describe your workout')).toBeInViewport()
  await tap(d, 'Manual')
  await tap(d, 'Back')
  await expect(button(d, 'Manual')).toBeVisible()
})

test('History search crosses dates, opens the right workout and keeps prior chart dates', async ({
  page,
}) => {
  await tap(page, 'Training')
  await tap(page, 'Month')
  await tap(page, 'Previous period')
  const month = await button(page, 'Return to current period').textContent()
  await tap(page, 'Training report')
  const report = page.getByRole('dialog')
  await expect(report.getByLabel('Report period')).toHaveValue('4')
  const prior = await button(report, 'Return to latest window').textContent()
  await expect(button(report, 'Next window')).toBeEnabled()
  await report.locator('.storyLink').tap()
  await expect(report.getByLabel('Replay period')).toHaveValue('4')
  await tap(report, 'Training report')
  await expect(button(report, 'Return to latest window')).toHaveText(prior)
  await tap(report, 'Close')
  await tap(page, 'History')
  const search = page.getByLabel('Search workout history')
  await search.fill('nowhere-123')
  await expect(page.getByRole('status')).toContainText('No matching')
  await tap(page, 'Search all dates')
  await search.fill('pushups')
  const results = page.locator('.logbook .history')
  expect(await results.count()).toBeGreaterThan(1)
  await results.nth(1).tap()
  const d = page.getByRole('dialog')
  await expect(d.getByLabel('Workout name')).toHaveValue('Push-ups')
  await page.goBack()
  await expect(search).toHaveValue('pushups')
  await expect(button(page, 'All time')).toHaveAttribute('aria-pressed', 'true')
  await tap(page, 'Clear search')
  await tap(page, 'Records')
  await expect(page.locator('.timeRange')).toHaveCount(0)
  await expect(page.locator('.recordTop')).toBeVisible()
  await tap(page, 'Muscles')
  await expect(button(page, 'Return to current period')).toHaveText(month)
  await tap(page, 'Overview')
  await page.locator('.breakdown button:enabled').first().tap()
  await expect(button(page, 'History')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.inspect')).toContainText('Sessions with')
  await expect(button(page, 'Month')).toHaveAttribute('aria-pressed', 'true')
})

test('A calendar date opens its workout, and a projected unlock does not start the clock', async ({
  page,
}) => {
  const d = page.getByRole('dialog')
  await page.setViewportSize({ width: 320, height: 568 })
  const skill = page.locator('.weekly .skills button').first()
  const days = (await skill.innerText()).match(/in (\d+) day/)[1]
  await skill.tap()
  await expect(button(d, 'Strength')).toHaveAttribute('aria-pressed', 'true')
  await expect(d.getByLabel('Future training days')).toHaveValue(days)
  await tap(d, 'Close')
  await expect(page.locator('.liveChip')).toHaveCount(0)
  await tap(page, 'Training')
  const date = page.locator('.calendar button:enabled:not([data-level="0"])').last()
  const label = await date.getAttribute('aria-label')
  const box = await date.boundingBox()
  expect(box.width).toBeGreaterThanOrEqual(32)
  expect(box.height).toBeGreaterThanOrEqual(36)
  await date.tap()
  await expect(d.locator('.history')).toHaveCount(1)
  await d.locator('.history').first().tap()
  const saved = await d.getByLabel('Date').inputValue()
  expect(
    new Date(saved + 'T12:00:00Z').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  ).toEqual(label.split(' · ')[0])
  await tap(d, 'Back')
  await expect(d.locator('.history')).toBeVisible()
})

test('An owned outfit can be saved, found above the catalog and worn again', async ({ page }) => {
  const before = await page.locator('.pepBar .currency').innerText()
  await tap(page, 'Customize')
  const d = page.getByRole('dialog')
  await tap(d, 'Owned items only')
  await tap(d, 'Extras')
  await expect(d.locator('.tiles .currency')).toHaveCount(0)
  await tap(d, 'Colors')
  await expect(d.locator('.colorGrid .currency')).toHaveCount(0)
  const save = d.getByLabel('Save combination')
  await expect(save).toBeInViewport({ ratio: 0.98 })
  await save.selectOption('1')
  await tap(d, 'Wear look')
  await expect(d).toHaveCount(0)
  await tap(page, 'Shop')
  await expect(button(page, 'Wear 2')).toBeInViewport({ ratio: 0.98 })
  await tap(page, 'Wear 2')
  await tap(page, 'Wear look')
  await expect(page.locator('.showroom')).toBeVisible()
  await expect(page.locator('.pepBar .currency')).toHaveText(before)
})

test('Care and adding friends are reachable before the lists and return to the same context', async ({
  page,
}) => {
  await tap(page, 'Play and care')
  const d = page.getByRole('dialog')
  await expect(d.getByRole('button', { name: /Share snack/ })).toBeInViewport({ ratio: 0.98 })
  await tap(d, 'Close')
  await tap(page, 'Friends')
  await expect(button(page, 'Add friend')).toBeInViewport({ ratio: 0.98 })
  await tap(page, 'Members')
  await tap(page, 'Add friend')
  await tap(d, 'Create account or sign in')
  await tap(d, 'Back')
  await expect(d).toHaveAccessibleName('Add friend')
  await tap(d, 'Close')
  await expect(button(page, 'Members')).toHaveAttribute('aria-pressed', 'true')
  await page.setViewportSize({ width: 320, height: 568 })
  const lines = await page
    .locator('.crewTitle h2')
    .evaluate((el) => el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight))
  expect(lines).toBeLessThan(1.2)
})

test('Character screens reuse the canvas without carrying over the pose or input state', async ({
  page,
}) => {
  const d = page.getByRole('dialog')
  await tap(page, 'Play and care')
  await tap(d, 'Jump')
  const canvas = d.locator('.petModel canvas')
  await expect(canvas).toHaveAttribute('data-pose', 'jump')
  const first = await canvas.elementHandle()
  await tap(d, 'Close')
  await tap(page, 'Customize')
  await expect(d.locator('[data-rig="street"]')).toBeVisible()
  expect(await canvas.evaluate((el, prior) => el === prior, first)).toBe(true)
  await expect(canvas).not.toHaveAttribute('data-pose', 'jump')
  await expect(canvas).toHaveAccessibleName(/Play with Riff/)
  await canvas.press('Enter')
  await expect(canvas).toHaveAttribute('data-pose', 'hello')
  await tap(d, 'Close')
  await tap(page, 'Training report')
  await expect(d.locator('.reportHero canvas')).toHaveAttribute('aria-hidden', 'true')
  await tap(d, 'Close')
  await tap(page, 'Play and care')
  await expect(canvas).toHaveAttribute('role', 'button')
  expect(await canvas.evaluate((el) => el.getContext('webgl2').isContextLost())).toBe(false)
})
