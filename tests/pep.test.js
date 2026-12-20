import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { entry, day, shift } from '../client/src/game.js'
import { forecast } from '../client/src/forecast.js'
import {
  compatible,
  cost,
  mix,
  starter,
  streetLook,
  toggle,
  goods,
  collections,
  trainingKits,
  good,
  gates,
  lines,
} from '../client/src/closet.js'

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
    gear: streetLook,
    finish: 'lowpoly',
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

test('The catalog has wearable sets, one reward per track milestone and independent bottom slots', () => {
  for (const [, gear] of collections) assert.ok(compatible(gear))
  assert.equal(new Set(goods.map((g) => g.id)).size, goods.length)
  assert.deepEqual(gates, [1, 3, 5, 7, 10, 14])
  for (const [i, names] of lines.entries())
    for (const [j, day] of gates.entries()) {
      if (day > 1)
        assert.deepEqual(
          goods.filter((g) => g.track === i && g.need === day).map((g) => g.name),
          [names[j]],
        )
    }
  assert.equal(compatible([...starter, 'cargo', 'pit']), false)
  assert.deepEqual(mix([...starter, 'cargo'], ['denim']), [...starter, 'denim'])
})
for (const [track, [set, gear]] of trainingKits.entries()) {
  test(set + ' projections match actual logs, unlocks, saves and edits', (t) => {
    const { act, style, state } = setup(t)
    const start = state()
    const item = entry(['Push-ups', 'Run', 'Stretching'][track])
    for (let n = 1; n <= 14; n++) {
      const view = forecast(start, track, n, true)
      const date = shift(day(), n - 14)
      const log = (id) =>
        act({
          action: 'log',
          name: 'Training',
          id: 'training-' + id,
          items: [item],
          date,
          repeat: id === 15,
        })
      const result = log(n)
      assert.equal(result.progress.attributes[track], view.total)
      assert.deepEqual(result.pal.body, view.pal.body)
      if (n === 5) assert.equal(log(15).progress.attributes[track], 5)
      const apparel = gear
        .map(good)
        .filter((g) => ['shirt', 'feet', 'pants'].includes(g.slot) && g.need <= n)
      assert.deepEqual(view.apparel, apparel)
      assert.deepEqual(forecast(start, track, n, false).pal.gear, streetLook)
      assert.deepEqual(style(view.pal.gear).pal.gear, view.pal.gear)
      if (n < 14) assert.throws(() => style(gear))
    }
    assert.deepEqual(start.pal.gear, streetLook)
    assert.equal(start.workouts.length, 0)
    const after = style(gear, 0, { save: 1 })
    assert.deepEqual(after.outfits[1], gear)
    const removed = act({ action: 'delete', id: 'training-14' })
    assert.deepEqual(
      removed.pal.gear,
      gear.filter((id) => good(id).need !== 14),
    )
    assert.equal(removed.progress.attributes[track], 13)
    const fixed = style(starter, 0, { build: 'balanced' })
    assert.deepEqual(forecast(fixed, track, 5, true).pal.body, fixed.pal.body)
  })
}

test('Riff learns on distinct training days and keeps a chosen move and color through rest', (t) => {
  const { style, state, log, act } = setup(t)
  const outfit = [...streetLook, 'orchid']
  const save = () => style(outfit, 0, { idle: 'Nod', kind: 'raccoon', finish: 'lowpoly', save: 1 })
  assert.throws(save)
  log(1, 42)
  log(2, 41)
  assert.throws(save)
  log(3, 40)
  assert.equal(save().pal.idle, 'Nod')
  assert.deepEqual(state().outfits[1], outfit)
  assert.throws(() => style(outfit, 0, { idle: 'Scout' }))
  assert.throws(() => style([...outfit, 'alpine']))
  const edited = act({ action: 'delete', id: 'workout-3' })
  assert.equal(edited.pal.idle, undefined)
  assert.deepEqual(edited.pal.gear, outfit)
  log(4, 39)
  assert.equal(state().pal.idle, 'Nod')
})
