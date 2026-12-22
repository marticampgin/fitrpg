import { test, expect } from '@playwright/test'
import sharp from 'sharp'

const button = (root, name) => root.getByRole('button', { name, exact: true }).first()
const click = (root, name) => button(root, name).click()

test.use({ viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e
  })
  await page.goto('/')
  await expect(page).toHaveTitle(/Pepstep/)
  await expect(button(page, 'Log workout')).toBeVisible()
})

test('Back crosses modal steps, Escape returns to the profile and Close dismisses the stack', async ({
  page: p,
}) => {
  const d = p.locator('dialog')
  await click(p, 'Profile and account')
  await d.getByLabel('Display name').fill('Profile edit')
  await d.locator('.row').filter({ hasText: 'Notifications' }).click()
  await expect(d).toHaveAccessibleName('Notifications')
  await p.keyboard.press('Escape')
  await expect(d.getByLabel('Display name')).toHaveValue('Profile edit')
  await d.locator('.row').filter({ hasText: 'Weekly goal' }).click()
  await click(d, 'Back')
  await expect(d.getByLabel('Display name')).toHaveValue('Profile edit')
  await d.locator('.row').filter({ hasText: 'Notifications' }).click()
  await click(d, 'Close')
  await expect(d).toHaveCount(0)
  await click(p, 'Log workout')
  await click(d, 'Workout roulette')
  await p.goBack()
  await expect(d).toHaveAccessibleName('Log workout')
  await click(d, 'Manual')
  await click(d, 'Back')
  await d.getByLabel('Describe your workout').fill('12 push-ups')
  await click(d, 'Review workout')
  await d.getByLabel('Private note').fill('keep this edit')
  await click(d, 'Back')
  await click(d, 'Resume unsaved workout')
  await expect(d.getByLabel('Private note')).toHaveValue('keep this edit')
  await click(d, 'Save workout')
  await expect(button(d, 'Done')).toBeVisible()
  await p.goBack()
  await expect(d).toHaveCount(0)
  await click(p, 'Log workout')
  await expect(button(d, 'Resume unsaved workout')).toHaveCount(0)
})

test('A chart point and edit survive a comparison, browser Back and tab traversal', async ({
  page: p,
}) => {
  test.slow()
  const d = p.locator('dialog')
  await click(p, 'Training')
  const heading = p.locator('.training h2').first()
  expect(
    await heading.evaluate((el) => el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight)),
  ).toBeLessThan(1.2)
  await click(p, 'Month')
  await click(p, 'Previous period')
  const month = await button(p, 'Return to current period').textContent()
  await click(p, 'Training journal')
  await click(d, 'Muscles')
  await click(d, 'Front view, Legs')
  await d.locator('.atlasLog').filter({ hasText: 'Run' }).first().click()
  const trend = d.getByRole('slider', { name: 'Pace trend' })
  await trend.press('Home')
  const source = d.locator('.attempts .atlasLog')
  await source.click()
  await expect(d.getByLabel('Workout name')).toHaveValue('Run')
  await d.getByLabel('Private note').fill('Unsaved note for return test')
  await click(d, 'Compare workouts')
  await expect(d).toHaveAccessibleName('Training report')
  await click(d, 'Back')
  await expect(d.getByLabel('Private note')).toHaveValue('Unsaved note for return test')
  expect(await p.evaluate(() => JSON.stringify(history.state))).not.toContain('Unsaved note')
  await p.goBack()
  await expect(d).toHaveAccessibleName('Training journal')
  await expect(trend).toHaveAttribute('aria-valuenow', '1')
  await expect(d.getByLabel('Journal period')).toHaveValue('1')
  await expect(source).toBeInViewport()
  await click(d, 'Close')
  await p.goBack()
  await expect(p.locator('.showroom')).toBeVisible()
  await p.goForward()
  await expect(button(p, 'Return to current period')).toHaveText(month)
  await expect(button(p, 'Month')).toHaveAttribute('aria-pressed', 'true')
  await expect(d).toHaveCount(0)
})

test('A minimized clock leaves checkout usable and the rest controls stay below the header', async ({
  page: p,
}) => {
  const d = p.locator('dialog')
  await click(p, 'Training')
  await click(p, 'Train now')
  await d.locator('.planName').filter({ hasText: 'Full Body' }).click()
  await click(d, 'Minimize')
  await click(p, 'Shop')
  await button(p, 'Wear look').click({ trial: true })
  const timer = button(p, 'Return to live workout')
  await expect(timer).toBeInViewport()
  expect((await timer.boundingBox()).y).toBeLessThan(60)
  await timer.click()
  await click(d, 'Complete set 1')
  await expect(d.locator('.restClock')).toBeVisible()
  await d.evaluate((el) => (el.scrollTop = el.scrollHeight))
  const header = await d.locator('.sheetHead').boundingBox()
  const clock = await d.locator('.restClock').boundingBox()
  expect(clock.y).toBeGreaterThanOrEqual(header.y + header.height - 1)
  await click(d, 'Skip rest')
  await click(d, 'Discard session')
  await click(d, 'Yes, discard session')
  await expect(timer).toHaveCount(0)
})

test('A long session, an invitation and a five-digit balance fit together in the header', async ({
  page: p,
}) => {
  await click(p, 'Training')
  await click(p, 'Train now')
  await p.locator('.planName').filter({ hasText: 'Full Body' }).click()
  await click(p, 'Minimize')
  await p.route('**/api/game', async (route) => {
    const response = await route.fetch()
    const json = await response.json()
    json.inbox = [{ type: 'challenge', from: 'friend' }]
    json.progress.coins = 19160
    await route.fulfill({ response, json })
  })
  await p.clock.setFixedTime(new Date(Date.now() + 88 * 60000))
  await p.reload()
  const timer = button(p, 'Return to live workout')
  await expect(timer).toContainText('01:28:')
  await p.evaluate(() => document.fonts.ready)
  for (const width of [320, 381, 430]) {
    await p.setViewportSize({ width, height: 640 })
    const bar = p.locator('.pepBar')
    const bounds = await timer.boundingBox()
    expect(bounds.y).toBeGreaterThanOrEqual(0)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual((await bar.boundingBox()).height)
    await expect(button(p, 'Profile and account')).toBeInViewport({ ratio: 0.99 })
    await button(p, 'Notifications').click({ trial: true })
  }
  await timer.click()
  await expect(button(p, 'Complete set 1')).toBeVisible()
})

test('Small landscape fitting room keeps a live model and the bottom controls accessible', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 768, height: 360 })
  await click(p, 'My pal and progress')
  const d = p.locator('dialog')
  await expect(d.locator('.focusMatrix')).toBeVisible()
  expect(await d.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  await click(d, 'Close')
  await click(p, 'Customize')
  await expect(d.locator('.tryOn [data-rig=street] canvas')).toBeInViewport({ ratio: 0.97 })
  await click(d, 'Shoes')
  await d.locator('.tiles .designTile').last().locator('button').first().click({ trial: true })
  await expect(d.locator('.checkout')).toBeInViewport({ ratio: 0.97 })
  await click(d, 'Close')
  await click(p, 'Shop')
  await expect(p.locator('.shopPage .checkout')).toBeInViewport({ ratio: 0.97 })
  await expect(p.locator('.shopPage .merch')).toBeInViewport({ ratio: 0.97 })
  await p.locator('.tiles button').filter({ hasText: 'Beach Club' }).first().click()
  await expect(button(p, 'Preview Island wave')).toBeVisible()
  await p.setViewportSize({ width: 915, height: 412 })
  await expect(p.locator('.shopPage .tryOn [data-rig=street] canvas')).toBeInViewport({ ratio: 0.97 })
  const list = p.locator('.shopPage .merch')
  await expect(list).toBeInViewport({ ratio: 0.97 })
  expect(await list.evaluate((el) => el.clientHeight)).toBeGreaterThan(80)
})

test('A slow costume holds the dressed pal and gates checkout until the right preview is ready', async ({
  page: p,
}) => {
  let release
  const blocked = new Promise((resolve) => {
    release = resolve
  })
  await p.route('**/knight.glb', async (route) => {
    await blocked
    await route.continue()
  })
  await click(p, 'Shop')
  const model = p.locator('.tryOn .petModel')
  await expect(model).toHaveAttribute('data-rig', 'street')
  const canvas = model.locator('canvas')
  await expect(canvas).toHaveAttribute('data-pose', 'idle')
  const armor = p.locator('.tiles button').filter({ hasText: 'Round Table' }).first()
  await click(p, 'Turn around')
  try {
    await armor.click()
    await expect(model).toHaveAttribute('aria-busy', 'true')
    await expect(model.locator('img')).toHaveCount(0)
    await expect(canvas).toHaveCSS('opacity', '1')
    await expect(p.locator('.checkout .btn')).toBeDisabled()
  } finally {
    release()
  }
  await expect(model).toHaveAttribute('data-rig', 'street')
  await expect(canvas).toHaveAttribute('data-pose', 'oath')
  await expect(p.locator('.checkout .btn')).toBeEnabled()
  // The held pose should match pixel for pixel. Compositing the transparent
  // canvas over the gradient can round an 8-bit channel up or down by one.
  const frame = async () =>
    sharp(await canvas.screenshot())
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
  const first = await frame()
  await armor.click()
  const second = await frame()
  expect(second.info).toEqual(first.info)
  expect(
    first.data.every((v, i) => Math.abs(v - second.data[i]) <= 1),
    'The cold preview should also face forward',
  ).toBe(true)
})
