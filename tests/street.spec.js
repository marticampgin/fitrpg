import { test, expect } from '@playwright/test'
import { collectionsByLabel } from '../client/src/fashion.js'
import { runway } from '../client/src/identity.js'
import { rooms } from '../client/src/places.js'

const button = (page, name) => page.getByRole('button', { name, exact: true }).first()
const click = (p, name) => button(p, name).click()
test.use({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (err) => {
    throw err
  })
  await page.goto('/')
  await expect(button(page, 'Log workout')).toBeVisible()
})

test('All rooms have a pose, a group can keep a photo and a private home survives reload', async ({
  page: p,
}) => {
  test.slow()
  await click(p, 'My room')
  const room = p.locator('dialog .hangout')
  for (const [id, { name, label, move }] of Object.entries(rooms)) {
    await click(p, name)
    await expect(room).toHaveAttribute('data-place', id)
    await expect(room.locator('.roomLayer canvas')).toHaveAttribute('data-ready', 'true')
    await click(p, label)
    await expect(room.locator('[data-rig=street] canvas')).toHaveAttribute('data-pose', move)
  }
  await click(p, 'Kyoto courtyard')
  await expect(p.getByLabel('Let friends visit and see my badges')).not.toBeChecked()
  await click(p, 'Together')
  for (const name of ['Fin', 'Boo', 'Lily']) await click(p, name)
  await expect(room.locator('[data-rig=street]')).toHaveCount(4)
  await click(p, 'Celebrate')
  await expect(room.locator('canvas[data-pose=record]')).toHaveCount(4)
  await click(p, 'Take photo')
  const photo = p.locator('.souvenir img')
  await expect(photo).toBeVisible()
  expect(await photo.evaluate((img) => img.naturalWidth)).toBe(1440)
  await expect(p.getByRole('link', { name: 'Save photo' })).toHaveAttribute('download', 'Pepstep.png')
  await click(p, 'Retake')
  await click(p, 'Space station')
  await expect(room).toHaveAttribute('data-place', 'station')
  await click(p, 'Room')
  await expect(room).toHaveAttribute('data-place', 'garden')
  await click(p, 'Set as home')
  await expect(p.locator('.showroom')).toHaveAttribute('data-place', 'garden')
  await p.reload()
  await expect(p.locator('.showroom .roomLayer canvas')).toHaveAttribute('data-ready', 'true')
  await click(p, 'Friends')
  await p.getByRole('button', { name: /Lysa/ }).first().click()
  await click(p, 'Compare builds')
  await expect(room.locator('[data-rig=street]')).toHaveCount(2)
  await click(p, 'Starter')
  await expect(room.locator('[data-growth="0.0000000,0.0000000,0.0000000"]')).toHaveCount(2)
  await click(p, 'Current')
  await expect(p.getByRole('slider', { name: 'Compare builds' })).toHaveValue('100')
  await click(p, 'Room')
  await expect(room).toHaveAttribute('data-place', 'garden')
  await click(p, 'Together')
  await click(p, 'Space station')
  await expect(room).toHaveAttribute('data-place', 'station')
  await click(p, 'Room')
  await expect(room).toHaveAttribute('data-place', 'garden')
  await click(p, 'Together')
  await expect(room).toHaveAttribute('data-place', 'station')
})

test('Reset preview cancels a held costume pose and restores the original view', async ({
  page: p,
}) => {
  await click(p, 'Shop')
  const canvas = p.locator('.tryOn [data-rig=street] canvas')
  await expect(canvas).toHaveAttribute('data-pose', 'idle')
  const original = await p.locator('.chosen').innerText()
  await p.locator('.tiles button').filter({ hasText: 'Superhero' }).first().click()
  await expect(canvas).toHaveAttribute('data-pose', 'launch')
  await click(p, 'Turn around')
  await click(p, 'Reset preview')
  await expect(canvas).toHaveAttribute('data-pose', 'idle')
  await expect(p.locator('.chosen')).toHaveText(original, { useInnerText: true })
  await expect(p.locator('.chosen')).toHaveJSProperty('scrollLeft', 0)
})

test('A long name clears the room button and primary actions retain contrast on hover', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 640 })
  await click(p, 'Shop')
  await click(p, 'Pal')
  const name = 'WWWWWWWWWWWWWW'
  await p.getByLabel('Pal name').fill(name)
  await click(p, 'Wear look')
  await expect(p.locator('.palName')).toContainText(name)
  await p.evaluate(() => document.fonts.ready)
  const pal = await p.locator('.palName').boundingBox()
  const room = await button(p, 'My room').boundingBox()
  expect(pal.x).toBeGreaterThan(room.x + room.width)
  for (const label of ['Log workout', 'Play and care', 'Customize']) {
    const control = button(p, label)
    await p.mouse.move(0, 0)
    const ink = await control.evaluate((el) => getComputedStyle(el).color)
    await control.hover()
    await expect(control).toHaveCSS('color', ink)
  }
})

test('All new collections load on the 3D rig, play the matching gesture and save in the active room', async ({
  page: p,
}) => {
  test.slow()
  await click(p, 'My room')
  await click(p, 'Penthouse')
  await click(p, 'Set as home')
  await click(p, 'Shop')
  for (const [name, ids] of collectionsByLabel) {
    const gesture = runway.find((entry) => ids.includes(entry.top))
    const tile = p.locator('.tiles button').filter({ hasText: name }).first()
    await tile.click()
    await expect(tile).toHaveAttribute('aria-pressed', 'true')
    await expect(p.locator('.tryOn')).toHaveAttribute('data-place', 'suite')
    await click(p, 'Preview ' + gesture.label)
    await expect(p.locator('.tryOn [data-rig=street] canvas')).toHaveAttribute('data-pose', gesture.key)
  }
  await p.locator('.tiles button').filter({ hasText: 'Secret Agent' }).first().click()
  await click(p, 'Wear look')
  await expect(p.locator('.showroom')).toHaveAttribute('data-place', 'suite')
  await p.reload()
  await click(p, 'Shop')
  await expect(button(p, 'Preview Time check')).toBeVisible()
  await expect(p.locator('.chosen')).toContainText('Chronograph')
})

async function register(p, handle, name) {
  await click(p, 'Profile and account')
  await click(p, 'Create account or sign in')
  await p.getByLabel('Username').fill(handle)
  await p.getByLabel(/Password/).fill('example pass for testing')
  await p.locator('form button').click()
  await p.getByLabel('Pal name').fill(name)
  await click(p, 'Meet ' + name)
  await expect(p.locator('.palName')).toContainText(name)
}

test('Two friends can opt in to visits, exchange cheers and start a private seven-day duo', async ({
  page: p,
  browser,
  baseURL,
}) => {
  test.slow()
  const q = await browser.newPage({
    baseURL,
    reducedMotion: 'reduce',
    viewport: { width: 360, height: 780 },
  })
  const tag = Date.now().toString().slice(-6)
  try {
    await q.goto('/')
    await register(p, 'ember' + tag, 'River')
    await register(q, 'storm' + tag, 'Toby')
    await click(p, 'Friends')
    await click(p, 'Add friend')
    await p.getByLabel('Username').fill('storm' + tag)
    await click(p, 'Send friend request')
    await expect(p.locator('dialog')).toHaveCount(0)
    await q.reload()
    await click(q, 'Notifications')
    await click(q, 'Accept')
    await expect(q.locator('dialog')).toHaveCount(0)
    const profile = async () => {
      await p.reload()
      await click(p, 'Friends')
      await p
        .getByText('storm' + tag, { exact: true })
        .first()
        .click()
    }
    await profile()
    await expect(button(p, 'Compare builds')).toBeVisible()
    await expect(p.getByRole('button', { name: /Visit Toby/ })).toHaveCount(0)
    await click(q, 'My room')
    await click(q, 'Space station')
    await q.getByLabel('Let friends visit and see my badges').check()
    await click(q, 'Set as home')
    await expect(q.locator('.showroom')).toHaveAttribute('data-place', 'station')
    await profile()
    await p.getByRole('button', { name: /Visit Toby/ }).click()
    await expect(p.locator('.hangout')).toHaveAttribute('data-place', 'station')
    await expect(p.getByLabel('Let friends visit and see my badges')).toHaveCount(0)
    await profile()
    await click(p, 'Happy dance')
    await expect(button(p, 'Sent ✓')).toBeVisible()
    await click(p, 'Invite to challenge')
    await expect(p.locator('dialog')).toHaveCount(0)
    await q.reload()
    await click(q, 'Notifications')
    await click(q, 'Accept challenge')
    await expect(q.locator('dialog')).toHaveCount(0)
    await click(q, 'Notifications')
    await click(q, 'Play cheer')
    await expect(q.locator('.hangout [data-rig=street] canvas[data-pose=sway]')).toHaveCount(2)
    await profile()
    await expect(p.locator('.paired')).toContainText('You · 0/3')
    await expect(p.locator('.paired')).toContainText('Toby · 0/3')
  } finally {
    await q.close()
  }
})

test('A second workout can add a new muscle group without duplicating a training day', async ({
  page: p,
}) => {
  await register(p, 'focus' + Date.now().toString().slice(-7), 'Miles')
  const log = async (text) => {
    await click(p, 'Log workout')
    await p.getByLabel('Describe your workout').fill(text)
    await click(p, 'Review workout')
    await click(p, 'Save workout')
    await expect(button(p, 'Done')).toBeVisible()
  }
  const sheet = p.locator('dialog')
  await log('3 pull ups')
  await expect(sheet).toContainText('Strength +1')
  await click(p, 'Done')
  await log('15 push ups')
  await expect(sheet).toContainText('Chest +1 day')
  await expect(sheet).not.toContainText('Already counted')
  await expect(sheet.locator('.loot')).toBeHidden()
  await click(p, 'Before workout')
  await expect(sheet.locator('.focusMatrix')).toContainText(/chest\s*0d/i)
  await click(p, 'After workout')
  await expect(sheet.locator('.focusMatrix')).toContainText(/chest\s*1d/i)
  await expect(sheet).toContainText(/Strength\s*1 day/)
  await click(p, 'Done')
  await log('10 bench presses')
  await expect(sheet).toContainText('Already counted for this date')
  await expect(sheet).not.toContainText('Chest +1 day')
})

test('A first pull-up day teaches a trick and adds one back day', async ({ page: p }) => {
  await register(p, 'trick' + Date.now().toString().slice(-7), 'Kai')
  await click(p, 'Log workout')
  await p.getByLabel('Describe your workout').fill('3 pull ups')
  await click(p, 'Review workout')
  await click(p, 'Save workout')
  await p.getByRole('button', { name: /Play First pull-up/ }).click()
  await expect(p.locator('dialog [data-rig=street] canvas')).toHaveAttribute('data-pose', 'pull')
  await p.reload()
  await click(p, 'Play and care')
  await click(p, 'Play First pull-up')
  await expect(button(p, 'Unlock Muscle-up')).toContainText('1/12d')
  await expect(button(p, 'Unlock Muscle-up').locator('.bar')).toBeVisible()
  await click(p, 'Growth')
  await expect(p.locator('.focusMatrix')).toContainText(/back\s*1d/i)
  await click(p, 'Training preview')
  await click(p, 'Strength')
  await p.getByLabel('Practice').selectOption({ label: 'Shoulder press' })
  await p.getByLabel('Future training days').press('End')
  await expect(p.locator('.focusMatrix')).toContainText(/shoulders\s*730d/i)
  for (const width of [320, 390, 402, 768]) {
    await p.setViewportSize({ width, height: 844 })
    expect(
      await p
        .locator('.focusMatrix span')
        .evaluateAll((nodes) => nodes.every((el) => el.clientWidth >= el.scrollWidth)),
    ).toBe(true)
  }
})
