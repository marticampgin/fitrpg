import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { entry, day, shift } from '../client/src/game.js'
import { compatible, cost, mix, starter, toggle } from '../client/src/closet.js'

function setup(t) {
  const s = createStore(':memory:')
  t.after(() => s.db.close())
  const a = s.create('athlete', null, 'UTC')
  const state = (user = a) => s.state(s.get(user.id))
  const act = (body, user = a) =>
    s.transaction(() => s.action(s.get(user.id), { revision: state(user).revision, ...body }))
  const log = (n, ago = n) =>
    act({
      action: 'log',
      name: 'Morning routine',
      id: 'workout-' + n,
      date: shift(day(), -ago),
      items: [entry('Push-ups')],
    })
  const style = (gear, price = 0, props = {}) =>
    act({ action: 'style', kind: 'shark', finish: 'ink', name: 'Fin', gear, price, ...props })
  return { state, act, style, log, s, a }
}
test('Compose multiple effects with clothes, one place and a sky', () => {
  const full = mix(starter, [
    'court',
    'sunrays',
    'stars',
    'hearts',
    'jam',
    'bubbles',
    'glitter',
    'flurry',
    'petals',
  ])
  assert.ok(compatible(full))
  assert.ok(!full.includes('city') && !full.includes('skate'))
  assert.deepEqual(
    toggle(full, 'stars'),
    full.filter((id) => id !== 'stars'),
  )
  for (const other of ['park', 'dusk', 'sneaks', 'stars', 'missing', 'deck'])
    assert.ok(!compatible([...full, other]))
  assert.equal(cost(['court', 'stars', 'bubbles', 'hearts'], ['court']), 35)
})
test('Charge only for new items, persist looks and reject stale, invalid and unearned outfits atomically', (t) => {
  const { style, state, log } = setup(t)
  const free = state()
  assert.deepEqual(free.pal, { name: 'Riff', kind: 'raccoon', gear: starter, finish: 'lowpoly' })
  assert.throws(() => style(['city', 'beach'], 40))
  assert.throws(() => style(['city', 'wings']))
  assert.throws(() => style(['city', 'hearts'], 15))
  assert.throws(() => style(['city', 'bogus']))
  assert.throws(() => style(['city', 'dusk'], 0))
  assert.throws(() => style(['city'], 0, { kind: 'other' }))
  assert.throws(() => style(['city'], 0, { finish: 'other' }))
  assert.deepEqual(state().pal, free.pal)
  for (let i = 0; i < 4; i++) log(i)
  const start = state().progress.coins
  const gear = ['city', 'dusk', 'hearts', 'bubbles', 'stars', 'lime', 'skate']
  const first = style(gear, 55, { save: 2 })
  assert.equal(first.progress.coins, start - 55)
  assert.throws(() => style(gear, 0, { revision: 0 }))
  assert.throws(() => style(gear, 0, { save: 4 }))
  assert.ok(!style(starter).pal.gear.includes('hearts'))
  const next = style(state().outfits[2])
  assert.deepEqual(next.pal.gear, gear)
  assert.deepEqual(next.outfits, [null, null, gear])
  assert.deepEqual(next.closet, ['dusk', 'hearts', 'bubbles'])
  assert.equal(next.progress.coins, first.progress.coins)
})
test('One snack per date, including backfills, edited and deleted logs', (t) => {
  const { state, act, log } = setup(t)
  const eat = () => act({ action: 'snack' })
  assert.throws(eat)
  log(0)
  act({ action: 'log', name: 'Another', id: 'workout-a', date: day(), items: [entry('Walk')] })
  assert.deepEqual(eat().snacks, { left: 0, shared: 1 })
  assert.throws(eat)
  act({ action: 'delete', id: 'workout-a' })
  act({ action: 'delete', id: 'workout-0' })
  assert.deepEqual(state().snacks, { left: 0, shared: 0 })
  log(1, 0)
  assert.throws(eat)
  log(2, 7)
  assert.deepEqual(eat().snacks, { left: 0, shared: 2 })
})
test('Friends see their pal without private inventory and edited training recalculates wing unlocks', (t) => {
  const { s, a, act, log, style, state } = setup(t)
  const friend = s.create('friend', null, 'UTC')
  act({ action: 'request', handle: 'friend' })
  act({ action: 'friend', uid: a.id }, friend)
  for (let i = 0; i < 7; i++) log(i)
  const gear = ['beach', 'wings', 'hearts', 'stars', 'phones']
  style(gear, 95, { save: 0 })
  assert.deepEqual(state(friend).contacts[0].pal, { kind: 'shark', finish: 'ink', name: 'Fin', gear })
  assert.equal(state(friend).contacts[0].closet, undefined)
  act({ action: 'delete', id: 'workout-0' })
  assert.ok(!state().pal.gear.includes('wings'))
  assert.ok(!state(friend).contacts[0].pal.gear.includes('wings'))
  assert.throws(() => style(gear))
  log(8, 0)
  assert.deepEqual(state().pal.gear, gear)
})
