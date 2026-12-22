import { test, expect } from '@playwright/test'

const button = (p, name) => p.getByRole('button', { name, exact: true }).first()
const click = (p, name) => button(p, name).click()
const closed = (p) => expect(p.locator('dialog')).toHaveCount(0)
const share = (p) => p.getByLabel('Share with friends and club')
test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 675 } })

async function visit(p) {
  p.on('pageerror', (err) => {
    throw err
  })
  await p.goto('/')
  await expect(button(p, 'Log workout')).toBeVisible()
}

test('The rooftop fits a small phone, plays a group move, saves a local photo and remembers its colors', async ({
  page: p,
}) => {
  test.slow()
  await visit(p)
  await click(p, 'Friends')
  const rigs = p.locator('.crewStage [data-rig=street] canvas')
  await expect(rigs).toHaveCount(3, { timeout: 15000 })
  await expect(p.locator('.crewPic .liveFace').first()).toBeVisible()
  await expect(p.locator('.crewTitle')).toContainText('4 members')
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await click(p, 'Play crew move')
  await expect(rigs.first()).toHaveAttribute('data-pose', /^(crowdwave|stepout|record)$/)
  const key = await rigs.first().getAttribute('data-pose')
  await expect(rigs.last()).toHaveAttribute('data-pose', key)
  await click(p, 'Switch lineup')
  await expect(p.locator('.crewStage [data-buddy="guide2"] [data-rig=street]')).toBeVisible()
  await click(p, 'Take club photo')
  const image = p.locator('dialog .teamPhoto')
  await expect(image).toHaveAttribute('src', /^blob:/)
  await expect.poll(() => image.evaluate((el) => el.naturalWidth)).toBe(1440)
  await click(p, 'Close')
  await click(p, 'Club settings')
  await click(p, 'Lagoon')
  await click(p, 'Crown')
  await click(p, 'Save club look')
  await closed(p)
  await p.route('**/pals/club-track.webp', (route) => route.abort())
  await p.reload()
  await click(p, 'Friends')
  await expect(button(p, 'Take club photo')).toBeEnabled({ timeout: 15000 })
  await click(p, 'Club settings')
  for (const choice of ['Lagoon', 'Crown'])
    await expect(button(p, choice)).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Close')
  await p.locator('.relaySummary').click()
  await click(p, 'Rooftop')
  await expect(p.locator('.relayStep').filter({ hasText: 'Golden laurels' })).toHaveAttribute(
    'data-won',
    'true',
  )
  await click(p, 'History')
  await expect(p.locator('dialog')).toContainText('weeks won')
  await click(p, 'This week')
  await p.locator('button.relayStep').filter({ hasText: 'Stadium wave' }).click()
  await closed(p)
  await expect(rigs.last()).toHaveAttribute('data-pose', 'crowdwave')
})

async function register(p, handle, name) {
  await visit(p)
  await click(p, 'Profile and account')
  await click(p, 'Create account or sign in')
  await p.getByLabel('Username').fill(handle)
  await p.getByLabel(/Password/).fill('example pass for testing')
  await p.locator('form button').click()
  await p.getByLabel('Pal name').fill(name)
  await click(p, 'Meet ' + name)
  await expect(p.locator('.palName')).toContainText(name)
  await click(p, 'Friends')
  await p.locator('.joinCrew').click()
}

test('Two members log, react, review a private copy and withdraw sharing without losing relay credit', async ({
  page: p,
  browser,
  baseURL,
}) => {
  test.slow()
  const q = await browser.newPage({
    baseURL,
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
  })
  const suffix = Date.now().toString().slice(-6)
  try {
    await register(p, 'host' + suffix, 'Nova')
    await p.getByLabel('New club name').fill('Track Stars')
    await click(p, 'Create club')
    await closed(p)
    await click(p, 'Invite members')
    const code = await p.locator('dialog .btn.plain').first().innerText()
    await click(p, 'Close')
    await register(q, 'guest' + suffix, 'Pip')
    await q.getByLabel('Invitation code').fill(code)
    await click(q, 'Join club')
    await closed(q)
    await expect(q.locator('.crewTitle')).toContainText('2 members')
    await expect(button(q, 'Club settings')).toHaveCount(0)
    await click(q, 'Membership settings')
    await expect(q.locator('dialog')).not.toContainText(code)
    await click(q, 'Close')
    await click(q, 'Home')
    await click(q, 'Log workout')
    await q.getByLabel('Describe your workout').fill('3 km run in 18 minutes')
    await click(q, 'Review workout')
    await q.getByLabel('Private note').fill('Personal reflection')
    await expect(share(q)).not.toBeChecked()
    await share(q).check()
    await click(q, 'Save workout')
    await expect(q.locator('.relayEarned')).toContainText('+1 relay day')
    await q.locator('.relayEarned').click()
    await expect(q.locator('.crewPost')).toHaveCount(1)
    await p.reload()
    await click(p, 'Friends')
    await expect(p.locator('.relaySummary')).toContainText('1 / 10')
    const post = p.locator('.crewPost')
    await expect(post).toContainText('Pip shared')
    await post.locator('.flameCount').click()
    await expect(post.locator('.flameCount')).toHaveAttribute('aria-pressed', 'true')
    await p.reload()
    await click(p, 'Friends')
    await expect(post.locator('.flameCount')).toHaveAttribute('aria-pressed', 'true')
    await post.locator('.crewDetails').click()
    await expect(post).not.toContainText('Personal reflection')
    await click(p, 'Try this routine')
    await expect(share(p)).not.toBeChecked()
    await expect(p.getByLabel('Private note')).toHaveValue('')
    await click(p, 'Close')
    await q.reload()
    await click(q, 'Friends')
    await expect(q.locator('.flameCount')).toHaveText('1')
    await q.locator('.crewDetails').click()
    await click(q, 'Edit or stop sharing')
    await expect(q.getByLabel('Private note')).toHaveValue('Personal reflection')
    await share(q).uncheck()
    await click(q, 'Save changes')
    await expect(q.locator('.crewPost')).toHaveCount(0)
    await p.reload()
    await click(p, 'Friends')
    await expect(p.locator('.crewFeed')).toContainText('No shared workouts yet')
    await expect(p.locator('.relaySummary')).toContainText('1 / 10')
  } finally {
    await q.close()
  }
})
