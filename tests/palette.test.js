import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { colorsFor, designOf, separateColors, paintFor } from '../client/src/palette.js'
import { designs, good, compatible, mix, streetLook } from '../client/src/closet.js'
import { entry, progression } from '../client/src/game.js'
import { buildHistory } from '../client/src/build-history.js'
test('Every cut has distinct, rendered swatches in the same slot and no duplicate shop tiles', async () => {
  for (const design of designs.filter((item) => item.section <= 2)) {
    const swatches = colorsFor(design.id)
    assert.ok(swatches.length >= 2, design.id)
    const images = new Set()
    for (const { id } of swatches) {
      assert.equal(designOf(id), design.id)
      assert.equal(good(id).slot, design.slot)
      assert.equal(designs.includes(good(id)), id === design.id)
      assert.ok(compatible(mix(streetLook, [id])))
      images.add(await readFile('client/public/pals/' + id + '.webp', 'base64'))
    }
    assert.equal(images.size, swatches.length, design.id)
  }
})
test('Outfit dyes split into independent pieces and shared fabric names do not couple colors', () => {
  const look = separateColors([...streetLook, 'alpine'])
  assert.deepEqual(look, ['loft', 'apex_alpine', 'loose', 'peak_alpine', 'runner_alpine'])
  assert.deepEqual(separateColors(['loft', 'alpine', 'jam', 'hood']), ['loft', 'jam', 'hood_alpine'])
  const first = paintFor(look),
    next = paintFor(mix(look, ['prism']))
  assert.notDeepEqual(first.Windbreaker, next.Windbreaker)
  for (const key of ['Runners', 'Cargos', 'Peak']) assert.deepEqual(first[key], next[key])
})
test('Build timeline replays edited and removed logs with a single credit per discipline per date', () => {
  const workouts = [
    { date: '2026-03-03', items: [entry('Yoga'), entry('Run')] },
    { date: '2025-01-02', items: [entry('Run'), entry('Push-ups')] },
    { date: '2025-01-02', items: [entry('Run')] },
  ]
  const check = (attributes) => {
    const history = buildHistory(workouts)
    assert.deepEqual(
      history.map((s) => s.attributes),
      attributes,
    )
    assert.deepEqual(history.at(-1).attributes, progression({ workouts, purchased: [] }).attributes)
  }
  check([
    [0, 0, 0],
    [1, 1, 0],
    [1, 2, 1],
  ])
  workouts[1].items = [entry('Yoga')]
  check([
    [0, 0, 0],
    [0, 1, 1],
    [0, 2, 2],
  ])
  workouts.shift()
  check([
    [0, 0, 0],
    [0, 1, 1],
  ])
})
