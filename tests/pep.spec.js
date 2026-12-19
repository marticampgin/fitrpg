import { test, expect } from '@playwright/test'
const button = (p, name) => p.getByRole('button', { name, exact: true }).first()
const click = (p, name) => button(p, name).click()
const tile = (p, name) => p.locator('.tiles button').filter({ hasText: name }).first()
async function start(p) {
  p.on('pageerror', (err) => {
    throw err
  })
  await p.goto('/')
  await expect(button(p, 'Log workout')).toBeVisible()
}
test('Pepstep starts a personal pal, logs mixed activity, learns moves, feeds once and keeps progress', async ({
  page: p,
}) => {
  await start(p)
  await click(p, 'Profile and account')
  await click(p, 'Create account or sign in')
  await p.getByLabel('Username').fill('runner' + Date.now().toString().slice(-6))
  await p.getByLabel(/Password/).fill('example pass for testing')
  await p.locator('form button').click()
  await p.getByLabel('Pal name').fill('Kip')
  await expect(button(p, 'Low-poly 3D')).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Meet Kip')
  await expect(p.locator('.palName')).toContainText('Kip')
  await click(p, 'Log workout')
  await p.getByLabel('Describe your workout').fill('10 pushups and 3km run')
  await click(p, 'Review workout')
  await click(p, 'Save workout')
  await expect(p.locator('dialog')).toContainText('Power pose + Quick feet')
  await expect(p.locator('.loot')).toContainText('+140 XP')
  await click(p, 'Share a snack')
  await click(p, 'Share snack · 1 left')
  await expect(button(p, 'Share snack · 0 left')).toBeDisabled()
  await click(p, 'Growth')
  await expect(p.locator('.skills').last()).toContainText('Victory stars in 2 days')
  await click(p, 'Close')
  await click(p, 'Shop')
  await click(p, 'Extras')
  await tile(p, 'Rocket wings').click()
  await expect(p.locator('.checkout .btn')).toBeDisabled()
  await expect(p.locator('.checkout')).toContainText('Train Strength')
  await click(p, 'Reset preview')
  await click(p, 'Effects')
  await tile(p, 'Love notes').click()
  await click(p, 'Buy & wear · 15 coins')
  await p.reload()
  await expect(p.locator('.showroom .hearts')).toHaveCount(1)
  await expect(p.locator('.pepBar .currency')).toHaveText('5')
  await click(p, 'Play and care')
  await expect(button(p, 'Share snack · 0 left')).toBeDisabled()
})
test('Pepstep previews layered gear, swaps locations, saves a look and restores it without paying twice', async ({
  page: p,
}) => {
  await start(p)
  await click(p, 'Customize')
  await click(p, 'Extras')
  await tile(p, 'Rocket wings').click()
  await tile(p, 'Headphones').click()
  await click(p, 'Places')
  await tile(p, 'Boardwalk').click()
  await tile(p, 'Sunset court').click()
  await tile(p, 'Blue hour').click()
  await click(p, 'Effects')
  await tile(p, 'Fireflies').click()
  await tile(p, 'Bubbles').click()
  await expect(p.locator('.tryOn .floaties')).toHaveCount(2)
  await expect(p.locator('.tryOn .dusk')).toHaveCount(1)
  await p.getByLabel('Save combination').selectOption('0')
  await click(p, 'Buy & wear · 170 coins')
  await expect(p.locator('.showroom')).toHaveAttribute('data-place', 'court')
  const balance = await p.locator('.pepBar .currency').innerText()
  await click(p, 'Shop')
  await tile(p, 'Kickflip').click()
  await click(p, 'Wear look')
  await expect(p.locator('.showroom .floaties')).toHaveCount(0)
  await click(p, 'Shop')
  await click(p, 'Wear 1')
  await click(p, 'Wear look')
  await expect(p.locator('.showroom .floaties')).toHaveCount(2)
  await expect(p.locator('.pepBar .currency')).toHaveText(balance)
  await click(p, 'Friends')
  await click(p, 'View')
  await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', 'frog')
})
test('Pepstep adjusts to small screens, desktop and reduced motion and retains frozen poses', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await start(p)
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [768, 1024],
    [1280, 840],
  ]) {
    await p.setViewportSize({ width, height })
    await expect
      .poll(() => p.evaluate(() => document.body.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(1)
    const log = await button(p, 'Log workout').boundingBox()
    expect(log.y + log.height).toBeLessThanOrEqual(height)
  }
  const canvas = p.locator('.showroom canvas')
  if (await canvas.isVisible()) {
    await canvas.press('ArrowRight')
    await canvas.press('Enter')
    await expect(canvas).toHaveAttribute('data-pose', 'hello')
  }
  await click(p, 'Play and care')
  await click(p, 'Jump')
  const play = p.locator('dialog canvas')
  if (await play.isVisible()) await expect(play).toHaveAttribute('data-pose', 'jump')
  await click(p, 'Close')
  await click(p, 'Training')
  await p.locator('.reportLink').click()
  await expect(p.locator('.almanac')).toBeVisible()
})
