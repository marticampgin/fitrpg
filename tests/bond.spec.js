import { test, expect } from '@playwright/test'
const click = (p, name) => p.getByRole('button', { name, exact: true }).click()
test('bond memories, tricks, custom scales and private reflections persist', async ({ page: p }) => {
  await p.goto('/?theme=classic')
  await click(p, 'Visit Pip')
  const sheet = p.locator('dialog')
  await click(sheet, 'Fly')
  await expect(sheet.locator('.playDrake .soar')).toBeVisible()
  await click(sheet, 'Look')
  await p.getByLabel('Companion name').fill('Drizzle')
  await click(sheet, 'Orchid')
  await click(sheet, 'Save companion')
  await expect(sheet.locator('.denName')).toContainText('Drizzle')
  await click(sheet, 'Memories')
  await click(sheet, 'Choose')
  await p.locator('.memoryPicker button').first().click()
  const name = await p.locator('.pinned strong').innerText()
  await p.locator('.pinned').click()
  // Clicking the current score clears it. Exercise an actual edit even on a rated demo log.
  const effort =
    (await sheet.getByRole('button', { name: 'Effort 6 of 10' }).getAttribute('aria-pressed')) ===
    'true'
      ? 7
      : 6
  await click(sheet, 'Effort ' + effort + ' of 10')
  await p.getByLabel('Private note').fill('Blue sky above the hills')
  await click(sheet, 'Save changes')
  await expect(sheet.locator('.history').first()).toBeVisible()
  await p.reload()
  await expect(p.locator('.campDrake .drake')).toHaveCSS('--hue', '120deg')
  await p.locator('.camp .actor').click()
  await expect(p.locator('.speech')).toContainText('Remember ' + name)
  await click(p, 'Visit Drizzle')
  await click(sheet, 'Memories')
  await expect(p.locator('.pinned')).toContainText('Blue sky above the hills')
  await p.locator('.pinned').click()
  await expect(sheet.getByRole('button', { name: 'Effort ' + effort + ' of 10' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
test('camp scene follows chosen lighting, launches learned moves and respects reduced motion', async ({
  page: p,
}) => {
  await p.goto('/?theme=classic')
  await click(p, 'Camp light and moves')
  const sheet = p.locator('dialog')
  await click(sheet, 'Night')
  await sheet.locator('.movesGrid button').filter({ hasText: 'Lotus veil' }).click()
  await expect(sheet.locator('.casting.veil')).toBeVisible()
  await click(sheet, 'Save & equip')
  await expect(p.locator('.camp.moon')).toBeVisible()
  await p.reload()
  await click(p, 'Perform Lotus veil')
  await expect(p.locator('.casting.veil')).toBeVisible()
  await expect(p.locator('.campDrake .sleep')).toBeVisible()
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await click(p, 'Camp light and moves')
  await click(sheet, 'Morning')
  await sheet.locator('.movesGrid button').filter({ hasText: 'Sky leap' }).click()
  await click(sheet, 'Save & equip')
  await expect(p.locator('.camp.morning')).toBeVisible()
  await expect(p.locator('.camp .heart')).toBeVisible()
  await click(p, 'Perform Sky leap')
  await expect(p.locator('.camp .casting.gale .ripple')).toHaveCSS('animation-name', 'none')
})
