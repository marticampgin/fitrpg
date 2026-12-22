import { test, expect } from '@playwright/test'
const button = (page, name) => page.getByRole('button', { name, exact: true }).first()
const click = (page, name) => button(page, name).click()

test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (err) => {
    throw err
  })
  await page.goto('/')
  await expect(button(page, 'Log workout')).toBeVisible()
})

test('A new pal can replay a first mixed day, keep the chosen gesture and go back to its workout', async ({
  page: p,
}) => {
  await click(p, 'Profile and account')
  await click(p, 'Create account or sign in')
  await p.getByLabel('Username').fill('story' + Date.now().toString().slice(-7))
  await p.getByLabel(/Password/).fill('example pass for testing')
  await p.locator('form button').click()
  await p.getByLabel('Pal name').fill('River')
  await click(p, 'Meet River')
  await click(p, 'Training replay')
  await expect(p.locator('.story')).toContainText('Your story starts here')
  await click(p.locator('dialog'), 'Log workout')
  await p.getByLabel('Describe your workout').fill('5 pull ups + 20 pushups + 3km run')
  await click(p, 'Review workout')
  await click(p, 'Save workout')
  const reward = p.locator('dialog .storyLink')
  await expect(reward).toContainText('Your first training day')
  await reward.click()
  const day = p.getByRole('slider', { name: 'Replay day' })
  await expect(day).toHaveValue('1')
  const canvas = p.locator('.filmStage [data-rig=street] canvas')
  await p.locator('.storyMoves button').filter({ hasText: 'Quick feet' }).click()
  await expect(canvas).toHaveAttribute('data-pose', 'run')
  await expect(p.locator('.filmCaption h3')).toHaveText('Quick feet learned')
  await click(p, 'Repeat this pose')
  await expect(canvas).toHaveAttribute('data-pose', 'run')
  await click(p, 'Make card')
  const frame = p.getByLabel('Photo frame')
  const peak = await frame.inputValue()
  await frame.press('Home')
  await expect(frame).toHaveValue('0')
  await click(p, 'Reset pose')
  await expect(frame).toHaveValue(peak)
  await expect(canvas).toHaveAttribute('data-pose', 'run')
  await click(p, 'Back to replay')
  await day.press('Home')
  await expect(day).toHaveValue('0')
  await expect(p.locator('.filmStage .petModel')).toHaveAttribute(
    'data-growth',
    '0.0000000,0.0000000,0.0000000',
  )
  await day.press('End')
  await expect(p.locator('.storyLegend b')).toHaveText(['1d', '1d', '0d'])
  await p.getByRole('button', { name: /See workouts on/ }).click()
  await expect(p.locator('dialog')).toContainText('Push-ups')
  await click(p, 'Close')
  await p.reload()
  await click(p, 'Play and care')
  await click(p, 'Watch First pull-up')
  await expect(p.locator('dialog .petModel canvas')).toHaveAttribute('data-pose', 'pull')
  await click(p, 'Close')
  await click(p, 'Training replay')
  await expect(p.locator('.storyMoves button')).toHaveCount(3)
})

test('Replay compares the same movement across builds and saves a local card with reduced motion', async ({
  page: p,
}) => {
  const balance = await p.locator('.pepBar .currency').innerText()
  const original = await p.locator('.showroom .petModel').getAttribute('data-growth')
  await click(p, 'Play and care')
  await click(p, 'Double flex')
  await p.locator('dialog .storyLink').click()
  const stage = p.locator('.filmStage .petModel')
  await expect(stage.locator('canvas')).toHaveAttribute('data-pose', 'rally')
  const tabs = p.locator('.practiceCompare button')
  await expect(tabs).toContainText(['12 strength days', '24 strength days'])
  await expect(stage).toHaveAttribute('data-growth', original)
  await tabs.first().click()
  await expect(stage).not.toHaveAttribute('data-growth', original)
  await expect(p.locator('.storyLegend b').first()).toHaveText('12d')
  await click(p, 'Show training build')
  await tabs.last().click()
  await expect(stage).toHaveAttribute('data-growth', original)
  await expect(stage.locator('canvas')).toHaveAttribute('data-pose', 'rally')
  await click(p, 'Show outfit')
  await click(p, 'Make card')
  await expect(button(p, 'Make clip')).toHaveCount(0)
  await click(p, 'Photo')
  const card = p.locator('.cardMaker img')
  await expect(card).toBeVisible()
  expect(
    await card.evaluate(async (img) => {
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    }),
  ).toEqual([1080, 1350])
  const file = p.getByRole('link', { name: 'Save card' })
  await expect(file).toHaveAttribute('href', /^blob:/)
  await expect(file).toHaveAttribute('download', 'Pepstep-Day-54.png')
  await click(p, 'Retake')
  await click(p, 'Back to replay')
  await p.locator('.personalBest').click()
  await expect(stage.locator('canvas')).toHaveAttribute('data-pose', 'record')
  await expect(p.locator('.filmCaption h3')).toContainText('record')
  await expect(p.locator('.filmCaption p')).toContainText('→')
  await click(p, 'Close')
  await expect(p.locator('.pepBar .currency')).toHaveText(balance)
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-growth', original)
})

test('A previous report opens only its own replay window and returns to the same dates', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 568 })
  const log = await button(p, 'Log workout').boundingBox()
  const nav = await p.locator('.pepNav').boundingBox()
  expect(log.y + log.height).toBeLessThan(nav.y)
  await click(p, 'Training replay')
  await expect(button(p, 'Play highlights')).toBeInViewport({ ratio: 1 })
  await click(p, 'Start')
  await click(p, 'Next highlight')
  await expect(p.getByLabel('Replay day')).toHaveValue('1')
  await click(p, 'Close')
  await click(p, 'Training report')
  await click(p, 'Previous window')
  const label = button(p, 'Return to latest window')
  const window = await label.textContent()
  await p.locator('dialog .storyLink').click()
  await expect(p.getByLabel('Replay period')).toHaveValue('0')
  await expect(p.locator('.storyTimeline')).toContainText('4 days trained')
  const slider = p.getByLabel('Replay day')
  const end = Number(await slider.getAttribute('max'))
  expect(end).toBeLessThan(54)
  await click(p, 'Start')
  await expect(slider).toHaveValue(String(end - 4))
  await expect(p.locator('.storyLegend b')).toHaveText(['0d', '0d', '0d'])
  await click(p.locator('dialog'), 'Training report')
  await expect(label).toHaveText(window)
})

test('A new jacket and a return visit prompt different greetings without changing the saved favorite', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  const canvas = p.locator('.showroom [data-rig=street] canvas')
  await expect(canvas).toBeVisible()
  await click(p, 'Customize')
  await click(p, 'Colors')
  await click(p, 'Pine')
  await click(p, 'Pal')
  await click(p, 'Double flex')
  await click(p, 'Wear look')
  await expect(canvas).toHaveAttribute('data-pose', 'strut')
  const balance = await p.locator('.pepBar .currency').innerText()
  await click(p, 'Play and care')
  await p.evaluate(() => {
    const key = Object.keys(localStorage).find((k) => k.startsWith('pepstep:visit:'))
    localStorage.setItem(key, String(Date.now() - 24 * 3600000))
  })
  await click(p, 'Close')
  await expect(canvas).toHaveAttribute('data-pose', 'hello')
  await expect(p.getByText('Riff is happy to see you again!')).toBeVisible()
  await p.reload()
  await expect(p.locator('.pepBar .currency')).toHaveText(balance)
  await click(p, 'Customize')
  await click(p, 'Pal')
  await expect(button(p, 'Double flex')).toHaveAttribute('aria-pressed', 'true')
})

test('Playback can be interrupted, scrubbed and exported without losing the exact selected move', async ({
  page: p,
}) => {
  test.slow()
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await click(p, 'Training replay')
  const slider = p.getByLabel('Replay day')
  await click(p, 'Play highlights')
  await expect(slider).toHaveValue('0')
  await expect(slider).toHaveValue('1')
  await click(p, 'Stop replay')
  await expect(button(p, 'Play highlights')).toBeVisible()
  await p.locator('.storyMoves button').filter({ hasText: 'Finish line' }).click()
  const selected = await slider.inputValue()
  await expect(p.locator('.filmStage canvas')).toHaveAttribute('data-pose', 'stride')
  await click(p, 'Make card')
  if (await button(p, 'Make clip').count()) {
    await click(p, 'Make clip')
    const clip = p.locator('.cardMaker video')
    await expect(clip.or(p.locator('.cardMaker [role=alert]'))).toBeVisible({ timeout: 60000 })
    const capable = await p.evaluate(
      async () =>
        (
          await VideoEncoder.isConfigSupported({
            codec: 'avc1.42001f',
            width: 720,
            height: 900,
            framerate: 30,
            bitrate: 3500000,
          })
        ).supported,
    )
    if (capable || (await clip.count())) {
      await expect(clip).toBeVisible()
      await expect.poll(() => clip.evaluate((el) => el.videoWidth)).toBe(720)
      const [h, d] = await clip.evaluate((el) => [el.videoHeight, el.duration])
      expect(h).toBe(900)
      expect(d).toBeCloseTo(3.2, 1)
      await expect(p.getByRole('link', { name: 'Save clip' })).toHaveAttribute(
        'download',
        'Pepstep-Day-' + selected + '.mp4',
      )
      await click(p, 'Retake')
    } else await expect(p.locator('.cardMaker [role=alert]')).toContainText('photos only')
  }
  await click(p, 'Back to replay')
  await expect(slider).toHaveValue(selected)
  await click(p, 'Repeat this pose')
  await expect(p.locator('.filmStage canvas')).toHaveAttribute('data-pose', 'stride')
})
