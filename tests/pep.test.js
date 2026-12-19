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
  assert.ok(!full.includes('plaza') && !full.includes('skate'))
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
  assert.deepEqual(free.pal, {
    name: 'Riff',
    kind: 'raccoon',
    gear: starter,
    finish: 'pixel',
    body: { form: 'balanced', amount: 1 },
  })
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
  assert.deepEqual(state(friend).contacts[0].pal, {
    kind: 'shark',
    finish: 'ink',
    name: 'Fin',
    gear,
    body: { form: 'power', amount: 1 },
  })
  assert.equal(state(friend).contacts[0].closet, undefined)
  act({ action: 'delete', id: 'workout-0' })
  assert.ok(!state().pal.gear.includes('wings'))
  assert.ok(!state(friend).contacts[0].pal.gear.includes('wings'))
  assert.throws(() => style(gear))
  log(8, 0)
  assert.deepEqual(state().pal.gear, gear)
})

test('Build follows recent distinct training days, supports a manual choice and ignores forged progress', (t) => {
  const { style, state, log, act } = setup(t)
  assert.throws(() => style(starter, 0, { build: 'invented' }))
  const first = log(0, 10)
  assert.equal(first.pal.body.form, 'power')
  for (let n = 1; n < 7; n++) log(n, 10 + n)
  assert.ok(first.pal.body.amount < state().pal.body.amount)
  assert.equal(state().pal.body.amount, 1)
  for (let n = 0; n < 8; n++)
    act({
      action: 'log',
      name: 'Morning run',
      items: [entry('Run')],
      id: 'morning-' + n,
      date: shift(day(), -n),
    })
  assert.equal(state().pal.body.form, 'slim')
  assert.equal(
    style(starter, 0, { build: 'balanced', body: { form: 'agile' } }).pal.body.form,
    'balanced',
  )
  log(9, 8)
  assert.equal(state().pal.body.form, 'balanced')
  assert.equal(style(starter, 0, { build: 'auto' }).pal.body.form, 'slim')
})
