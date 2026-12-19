import { test, expect } from '@playwright/test'

test('both wings follow the sprite clock through a leap and cancel together on turn', async ({
  page: p,
}) => {
  await p.clock.install({ time: new Date('2026-03-01T10:00:00Z') })
  await p.goto('/?theme=classic')
  const click = (name) => p.getByRole('button', { name, exact: true }).click()
  await click('Character')
  const hero = p.locator('.gallery .character')
  await expect(hero.locator('.plume')).toHaveCount(2)
  await p.clock.pauseAt(new Date('2026-03-01T10:01:00Z'))
  await click('Cheer')
  await expect(p.locator('.identity .heroReply')).toBeVisible()
  await expect(p.locator('.gallery .speech')).toHaveCount(0)
  const read = async (ms, cel) => {
    await p.clock.runFor(ms)
    await expect(hero).toHaveAttribute('data-frame', String(cel))
    const joint = await hero.evaluate((el) =>
      [...el.querySelectorAll('.plume')].map((e) => {
        const css = getComputedStyle(e)
        return [css.animationName, new DOMMatrix(css.transform).b]
      }),
    )
    expect(joint[0][0]).toBe('none')
    expect(joint[1][1]).toBeCloseTo(-joint[0][1], 4)
    return joint[0][1]
  }
  expect(await read(80, 13)).toBeLessThan(0)
  expect(await read(105, 14)).toBeGreaterThan(0)
  expect(await read(145, 14)).toBeLessThan(0)
  await p.locator('.gallery .turn.east').click()
  await read(0, 0)
  await read(3040, 0)
  await expect(hero.locator('.airborne')).toHaveCount(0)
  for (const turn of ['east', 'west']) {
    const arrow = p.locator('.gallery .turn.' + turn)
    await arrow.click()
    await arrow.click()
    const profile = hero.locator('.edgeOn .plume')
    await expect(profile).toHaveCount(2)
    // Both feathers must point behind the character, including mirrored views.
    const horizontal = await profile.evaluateAll((halves) =>
      halves.map((half) => new DOMMatrix(getComputedStyle(half).transform).a),
    )
    expect(horizontal[0]).toBeLessThan(0)
    expect(horizontal[1]).toBeGreaterThan(0)
    const back = p.locator('.gallery .turn.' + (turn === 'east' ? 'west' : 'east'))
    await back.click()
    await back.click()
  }
})
