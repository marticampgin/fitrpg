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
  const pal = p.locator('dialog .petModel')
  const trained = await pal.getAttribute('data-growth')
  expect(trained.split(',').map(Number)).toEqual([expect.any(Number), expect.any(Number), 0])
  expect(
    trained
      .split(',')
      .slice(0, 2)
      .every((value) => Number(value) > 0),
  ).toBe(true)
  await click(p, 'Before workout')
  await expect(pal).toHaveAttribute('data-growth', '0.0000000,0.0000000,0.0000000')
  await click(p, 'After workout')
  await expect(pal).toHaveAttribute('data-growth', trained)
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
  await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', 'fox')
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
  await tile(p, 'Taper jeans').click()
  await click(p, 'Shoes')
  await click(p, 'Colors for Summit 90')
  await click(p, 'Gum')
  await click(p, 'Outfits')
  await click(p, 'Tops')
  await tile(p, 'Sun hoodie').click()
  await click(p, 'Pal')
  for (const [name, kind] of [
    ['Tuxedo cat', 'cat'],
    ['Raccoon', 'raccoon'],
    ['Tuxedo cat', 'cat'],
  ]) {
    await tile(p, name).click()
    await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', kind)
    await click(p, 'Test jump')
  }
  await click(p, 'Wear look')
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-kind', 'cat')
  await p.reload()
  await click(p, 'Pal growth')
  const model = p.locator('dialog .petModel')
  const initial = await model.getAttribute('data-build')
  const latest = await model.getAttribute('data-growth')
  await click(p, 'Starting build')
  await expect(model).toHaveAttribute('data-growth', '0.0000000,0.0000000,0.0000000')
  await click(p, 'Today')
  await expect(model).toHaveAttribute('data-growth', latest)
  await click(p, 'Training preview')
  await click(p, '+14 days')
  for (const [track, form, top] of [
    ['Strength', 'power', 'Apex shell · Ignition'],
    ['Endurance', 'slim', 'Apex shell · Relay'],
    ['Agility', 'agile', 'Apex shell · Prism'],
  ]) {
    await click(p, track)
    await expect(model).toHaveAttribute('data-build', form)
    await expect(p.locator('.projection')).toContainText(top)
  }
  await click(p, 'Try kit')
  await click(p, 'Show build')
  await click(p, 'My outfit')
  await expect(button(p, 'Try kit')).toHaveAttribute('aria-pressed', 'false')
  await click(p, 'Try kit')
  await click(p, 'Show my gear')
  const near = await model.getAttribute('data-growth')
  await click(p, '+365 days')
  await expect(model).not.toHaveAttribute('data-growth', near)
  await click(p, 'Show build')
  await expect(button(p, 'My outfit')).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Now')
  await expect(model).toHaveAttribute('data-build', initial)
  await click(p, 'Close')
  await click(p, 'Customize')
  for (const name of ['Sun hoodie', 'Taper jeans', 'Summit 90 · Gum'])
    await expect(button(p, 'Remove ' + name)).toBeAttached()
  await expect(p.locator('dialog .petModel')).toHaveAttribute('data-kind', 'cat')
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
  await click(p, 'Colors')
  await click(p, 'Pine')
  await click(p, 'Pal')
  await click(p, 'Sidebeat')
  await expect(p.locator('.tryOn canvas')).toHaveAttribute('data-pose', 'Sidebeat')
  await click(p, 'Wear look')
  await p.reload()
  await expect(rig).toHaveAttribute('data-rig', 'street')
  await click(p, 'Customize')
  await click(p, 'Colors')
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
  await expect(p.locator('.tiles.pals button')).toHaveCount(8)
  await expect(tile(p, 'Arctic wolf')).toHaveCount(0)
  await click(p, 'Sets')
  await expect(tile(p, 'Full court')).toHaveCount(1)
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

test('The live shop loads only worn skins, previews each move and persists a mixed look', async ({
  page: p,
}) => {
  const requests = []
  p.on('request', (req) => {
    if (req.url().endsWith('.glb')) requests.push(req.url().split('/').at(-1))
  })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await start(p)
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-rig', 'street')
  expect(requests).toEqual(['riff.glb'])
  await click(p, 'Shop')
  const pal = p.locator('.tryOn .petModel')
  for (const [set, move] of [
    ['Orbit', 'bound'],
    ['Round Table', 'oath'],
    ['Black Tie', 'tie'],
  ]) {
    await tile(p, set).click()
    await expect(pal).toHaveAttribute('data-rig', 'street')
    await expect(pal.locator('canvas')).toHaveAttribute('data-pose', move)
  }
  await click(p, 'Test jump')
  await expect(pal.locator('canvas')).toHaveAttribute('data-pose', 'jump')
  await tile(p, 'Black Tie').click()
  await expect(pal.locator('canvas')).toHaveAttribute('data-pose', 'tie')
  await click(p, 'Colors')
  await click(p, 'Ivory')
  await click(p, 'Pal')
  for (const kind of ['dog', 'shark', 'turtle', 'monkey', 'wolf', 'fox']) {
    await tile(p, kind[0].toUpperCase() + kind.slice(1)).click()
    await expect(pal).toHaveAttribute('data-kind', kind)
    await expect(pal).toHaveAttribute('data-rig', 'street')
    await expect(pal.locator('canvas')).toHaveAttribute('data-pose', 'hello')
  }
  await click(p, 'Outfits')
  await click(p, 'Bottoms')
  await tile(p, 'Greaves').click()
  await click(p, 'Shoes')
  await tile(p, 'Moon boots').click()
  await click(p, 'Preview Sharp finish')
  await expect(pal.locator('canvas')).toHaveAttribute('data-pose', 'tie')
  expect(new Set(requests).size).toBe(10)
  expect(requests).toHaveLength(10)
  await p.setViewportSize({ width: 320, height: 568 })
  const checkout = p.locator('.shopPage .checkout')
  await expect(checkout).toBeInViewport({ ratio: 1 })
  const bottom = await checkout.boundingBox()
  expect(bottom.y + bottom.height).toBeLessThanOrEqual((await p.locator('.pepNav').boundingBox()).y + 1)
  await click(p, 'Wear look')
  await p.reload()
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-kind', 'fox')
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-rig', 'street')
  await click(p, 'Customize')
  for (const piece of ['Dinner jacket · Ivory', 'Greaves', 'Moon boots'])
    await expect(button(p, 'Remove ' + piece)).toBeAttached()
})

test('Stale and failed requests never dress the wrong pal', async ({ page: p }) => {
  let unblock
  const blocked = new Promise((resolve) => {
    unblock = resolve
  })
  await p.route('**/wolf.glb', async (route) => {
    await blocked
    await route.continue()
  })
  await start(p)
  await click(p, 'Customize')
  await click(p, 'Pal')
  const pal = p.locator('dialog .petModel')
  const wait = p.waitForRequest('**/wolf.glb')
  await tile(p, 'Wolf').click()
  await wait
  await expect(pal).toHaveAttribute('data-rig', 'loading')
  await tile(p, 'Fox').click()
  await expect(pal).toHaveAttribute('data-rig', 'street')
  const loaded = p.waitForResponse('**/wolf.glb')
  unblock()
  await loaded
  await expect(pal).toHaveAttribute('data-kind', 'fox')
  await p.route('**/dog.glb', (r) => r.abort(), { times: 1 })
  await tile(p, 'Dog').click()
  await expect(pal).toHaveAttribute('data-rig', 'portrait')
  await click(p, 'Retry 3D')
  await expect(pal).toHaveAttribute('data-rig', 'street')
  await expect(pal).toHaveAttribute('data-kind', 'dog')
})

test('Per-piece colors keep their price, transfer to the cat and remain in saved looks', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 844 })
  await start(p)
  const coins = async () =>
    Number((await p.locator('.pepBar .currency').innerText()).replaceAll(',', ''))
  const startCoins = await coins()
  await click(p, 'Customize')
  await click(p, 'Shoes')
  await expect(p.locator('.designTile')).toHaveCount(10)
  await click(p, 'Colors for Summit 90')
  await click(p, 'Jam')
  await expect(button(p, 'Buy & wear · 20 coins')).toBeEnabled()
  await click(p, 'Top')
  await click(p, 'Oat')
  await click(p, 'Bottoms')
  await click(p, 'Trail olive')
  await expect(button(p, 'Buy & wear · 75 coins')).toBeEnabled()
  await click(p, 'Top')
  await click(p, 'Pine')
  await click(p, 'Pal')
  await tile(p, 'Tuxedo cat').click()
  await p.getByLabel('Save combination').selectOption('0')
  await click(p, 'Buy & wear · 55 coins')
  await p.reload()
  await expect(p.locator('.showroom .petModel')).toHaveAttribute('data-kind', 'cat')
  expect(await coins()).toBe(startCoins - 55)
  await click(p, 'Shop')
  await tile(p, 'Trail mix').click()
  await click(p, 'Wear 1')
  for (const item of ['Summit 90 · Jam', 'Stack cargos · Trail olive', 'Apex shell · Pine'])
    await expect(button(p, 'Remove ' + item)).toBeAttached()
  await click(p, 'Colors')
  await click(p, 'Shoes')
  await expect(button(p, 'Jam')).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Wear look')
  expect(await coins()).toBe(startCoins - 55)
})

test('The smallest phone can reach the last swatch, preview the price and inspect the chosen shoe', async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 568 })
  await start(p)
  await click(p, 'Customize')
  await click(p, 'Colors for Summit 90')
  await click(p, 'Cobalt')
  await expect(button(p, 'Cobalt')).toHaveAttribute('aria-pressed', 'true')
  await click(p, 'Jam')
  await expect(button(p, 'Buy & wear · 20 coins')).toBeEnabled()
  await click(p, 'Outfits')
  await click(p, 'Shoes')
  await expect(tile(p, 'Summit 90').locator('img')).toHaveAttribute('src', '/pals/jam.webp')
  await expect(p.locator('dialog .rack')).toBeInViewport({ ratio: 1 })
  await expect(p.locator('dialog .checkout')).toBeInViewport({ ratio: 1 })
  await click(p, 'Close')
})
