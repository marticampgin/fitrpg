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
    [320, 568],
    [320, 640],
    [360, 740],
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
    const xp = await p.locator('.palName').boundingBox()
    const model = await p.locator('.showroom .petModel').boundingBox()
    expect(model.y).toBeGreaterThanOrEqual(xp.y + xp.height - 1)
    expect(Math.abs(model.width - model.height)).toBeLessThan(1)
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
  const stage = await p.locator('dialog .tryOn').boundingBox()
  const jump = await p.locator('dialog .petModel').boundingBox()
  expect(jump.y).toBeGreaterThanOrEqual(stage.y)
  await click(p, 'Close')
  await click(p, 'Training')
  await p.locator('.reportLink').click()
  await expect(p.locator('.almanac')).toBeVisible()
})

test('Pepstep keeps style and body after rotation, feeding, a live set and switching between themes', async ({
  page: p,
}) => {
  await start(p)
  await click(p, 'Customize')
  await click(p, 'Pal')
  await click(p, 'Power')
  await click(p, 'Low-poly 3D')
  await click(p, 'Wear look')
  await p.reload()
  const model = p.locator('.showroom .petModel')
  await expect(model).toHaveAttribute('data-build', 'power')
  await expect(model).toHaveAttribute('data-finish', 'lowpoly')
  const canvas = model.locator('canvas')
  if (await canvas.isVisible()) {
    const box = await canvas.boundingBox()
    await p.mouse.move(box.x + box.width * 0.22, box.y + box.height * 0.55)
    await p.mouse.down()
    await p.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.55, { steps: 10 })
    await p.mouse.up()
    await canvas.press('Enter')
    await expect(canvas).toHaveAttribute('data-pose', 'hello')
  }
  await click(p, 'Play and care')
  for (let n = 0; n < 3; n++) await p.getByRole('button', { name: /Share snack ·/ }).click()
  await click(p, '360 spin')
  if (await p.locator('dialog canvas').isVisible())
    await expect(p.locator('dialog canvas')).toHaveAttribute('data-pose', 'spin')
  await click(p, 'Close')
  await click(p, 'Training')
  await click(p, 'Train now')
  await p.locator('dialog .row').filter({ hasText: 'Full Body' }).click()
  await click(p, 'Complete set 1')
  await expect(p.locator('.setProgress')).toContainText('1 /')
  await click(p, 'Minimize')
  await click(p, 'Profile and account')
  await click(p, 'Switch to Waybound Classic')
  await expect(button(p, 'Camp')).toBeVisible()
  await expect(button(p, 'Return to live workout')).toBeVisible()
})

test('Pepstep mixes new clothes, tests a jump, keeps the animal and previews future builds without saving', async ({
  page: p,
}) => {
  await start(p)
  await p.setViewportSize({ width: 390, height: 844 })
  await click(p, 'Customize')
  await click(p, 'Bottoms')
  await tile(p, 'Blue jeans').click()
  await click(p, 'Shoes')
  await tile(p, 'Gum soles').click()
  await click(p, 'Tops')
  await tile(p, 'Sun hoodie').click()
  await click(p, 'Pal')
  for (const [name, kind] of [
    ['Arctic wolf', 'wolf'],
    ['Tuxedo cat', 'cat'],
    ['Tiger', 'tiger'],
  ]) {
    await tile(p, name).click()
    await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', kind)
    await click(p, 'Test jump')
  }
  await click(p, 'Wear look')
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-kind', 'tiger')
  await p.reload()
  await click(p, 'Play and care')
  await click(p, 'Growth')
  const model = p.locator('dialog .petModel')
  const initial = await model.getAttribute('data-build')
  await click(p, '+14 days')
  for (const [track, form, top] of [
    ['Strength', 'power', 'Moto jacket'],
    ['Endurance', 'slim', 'Relay zip'],
    ['Agility', 'agile', 'Prism puffer'],
  ]) {
    await click(p, track)
    await expect(model).toHaveAttribute('data-build', form)
    await expect(p.locator('.projection')).toContainText(top)
  }
  await click(p, 'Show my gear')
  await click(p, 'Now')
  await expect(model).toHaveAttribute('data-build', initial)
  await click(p, 'Close')
  await click(p, 'Customize')
  for (const name of ['Sun hoodie', 'Blue jeans', 'Gum soles'])
    await expect(button(p, 'Remove ' + name)).toBeAttached()
  await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', 'tiger')
  await expect(p.locator('dialog .petModel')).toHaveAttribute('data-build', initial)
  await expect
    .poll(() => p.evaluate(() => document.body.scrollWidth - innerWidth))
    .toBeLessThanOrEqual(1)
})

test('Riff loads the authored rig, wears a colorway and remembers a favorite move', async ({
  page: p,
}) => {
  await start(p)
  const rig = p.locator('.showroom .petModel')
  await expect(rig).toHaveAttribute('data-rig', 'street')
  await click(p, 'Customize')
  await click(p, 'Pine')
  await click(p, 'Pal')
  await click(p, 'Sidebeat')
  await expect(p.locator('.tryOn canvas')).toHaveAttribute('data-pose', 'Sidebeat')
  await click(p, 'Wear look')
  await p.reload()
  await expect(rig).toHaveAttribute('data-rig', 'street')
  await click(p, 'Customize')
  await expect(button(p, 'Pine')).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Pal')
  await expect(button(p, 'Sidebeat')).toHaveAttribute('aria-pressed', 'true')
})

test('Trail gear mixes with the court kit, swaps wings and persists on the cat', async ({
  page: p,
}) => {
  await start(p)
  await p.setViewportSize({ width: 390, height: 844 })
  const balance = await p.locator('.pepBar .currency').innerText()
  await click(p, 'Shop')
  await tile(p, 'Full court').click()
  await click(p, 'Extras')
  await tile(p, 'Bucket hat').click()
  await tile(p, 'Daypack').click()
  await tile(p, 'Rocket wings').click()
  await expect(button(p, 'Remove Daypack')).toHaveCount(0)
  await tile(p, 'Daypack').click()
  await expect(button(p, 'Remove Rocket wings')).toHaveCount(0)
  await click(p, 'Turn around')
  await click(p, 'Test jump')
  await expect(p.locator('.tryOn canvas')).toHaveAttribute('data-pose', 'jump')
  await click(p, 'Outfits')
  await click(p, 'Tops')
  await tile(p, 'Letter jacket').click()
  await click(p, 'Pal')
  await tile(p, 'Arctic wolf').click()
  await expect(p.getByText(/This pal wears a simpler outfit/)).toBeVisible()
  await click(p, 'Sets')
  await expect(tile(p, 'Full court')).toHaveCount(0)
  await click(p, 'Pal')
  await tile(p, 'Tuxedo cat').click()
  await expect(button(p, 'Remove Letter jacket')).toBeAttached()
  await p.getByLabel('Save combination').selectOption('1')
  await click(p, 'Wear look')
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-kind', 'cat')
  await p.reload()
  await click(p, 'Shop')
  await tile(p, 'Trail mix').click()
  await click(p, 'Wear 2')
  for (const item of [
    'Bucket hat',
    'Daypack',
    'Letter jacket',
    'Hoop shorts',
    'Wristbands',
    'Court highs',
  ])
    await expect(button(p, 'Remove ' + item)).toBeAttached()
  await click(p, 'Wear look')
  await expect(p.locator('.pepBar .currency')).toHaveText(balance)
})

test('Riff reacts to a head tap or a shoe tap, and the cat uses the same outfit', async ({
  page: p,
}) => {
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await start(p)
  const rig = p.locator('.showroom .petModel')
  await expect(rig).toHaveAttribute('data-rig', 'street')
  const canvas = rig.locator('canvas')
  const box = await canvas.boundingBox()
  for (const [height, pose] of [
    [0.25, 'nuzzle'],
    [0.87, 'jump'],
    [0.55, 'hello'],
  ]) {
    await canvas.click({ position: { x: box.width * 0.5, y: box.height * height } })
    await expect(canvas).toHaveAttribute('data-pose', pose)
  }
  await click(p, 'Customize')
  await click(p, 'Pal')
  await tile(p, 'Tuxedo cat').click()
  await click(p, 'Wear look')
  await expect(rig).toHaveAttribute('data-kind', 'cat')
  await expect(rig).toHaveAttribute('data-rig', 'street')
  await click(p, 'Customize')
  await expect(button(p, 'Remove Apex shell')).toBeAttached()
})
