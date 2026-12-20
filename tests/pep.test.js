import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { entry, day, shift } from '../client/src/game.js'
import { forecast } from '../client/src/forecast.js'
import {
  buildFor,
  compatible,
  cost,
  mix,
  starter,
  streetLook,
  toggle,
  goods,
  rewards,
  collections,
  trainingKits,
  costumeLooks,
  outfitMove,
  species,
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
    act({ action: 'style', kind: 'cat', finish: 'ink', name: 'Fin', gear, price, ...props })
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
    body: buildFor('auto', [0, 0, 0]),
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
    kind: 'cat',
    finish: 'ink',
    name: 'Fin',
    gear,
    body: buildFor('auto', [7, 0, 0], { chest: 7 }),
  })
  assert.equal(state(friend).contacts[0].closet, undefined)
  act({ action: 'delete', id: 'workout-0' })
  assert.ok(!state().pal.gear.includes('wings'))
  assert.ok(!state(friend).contacts[0].pal.gear.includes('wings'))
  assert.throws(() => style(gear))
  log(8, 0)
  assert.deepEqual(state().pal.gear, gear)
})

test('Build follows lifetime training dates, supports a manual choice and ignores forged progress', (t) => {
  const { style, state, log, act } = setup(t)
  assert.throws(() => style(starter, 0, { build: 'invented' }))
  const first = log(0, 10)
  assert.equal(first.pal.body.form, 'power')
  for (let n = 1; n < 7; n++) log(n, 10 + n)
  assert.ok(first.pal.body.amount < state().pal.body.amount)
  const strength = state().pal.body.power
  assert.ok(strength > first.pal.body.power && strength < 1)
  for (let n = 0; n < 8; n++)
    act({
      action: 'log',
      name: 'Morning run',
      items: [entry('Run')],
      id: 'morning-' + n,
      date: shift(day(), -n),
    })
  assert.equal(state().pal.body.form, 'slim')
  assert.equal(state().pal.body.power, strength)
  assert.ok(state().pal.body.endurance > 0)
  assert.equal(
    style(starter, 0, { build: 'balanced', body: { form: 'agile' } }).pal.body.form,
    'balanced',
  )
  log(9, 8)
  assert.equal(state().pal.body.form, 'balanced')
  assert.deepEqual(
    style(starter, 0, { build: 'auto' }).pal.body,
    buildFor('auto', [8, 8, 0], { chest: 8, legs: 8 }),
  )
  const revised = act({ action: 'delete', id: 'workout-0' })
  assert.deepEqual(revised.pal.body, buildFor('auto', [7, 8, 0], { chest: 7, legs: 8 }))
})

test('The catalog has wearable sets, one reward per track milestone and independent bottom slots', () => {
  for (const [, gear] of collections) assert.ok(compatible(gear))
  assert.equal(new Set(goods.map((g) => g.id)).size, goods.length)
  assert.deepEqual(gates, [1, 3, 5, 7, 10, 14, 21])
  for (const [i, names] of lines.entries())
    for (const [j, day] of gates.entries()) {
      if (day > 1)
        assert.deepEqual(
          rewards.filter((g) => g.track === i && g.need === day).map((g) => g.name),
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
    const item = entry(['Squats', 'Run', 'Yoga'][track])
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

test('All street pals share owned colors, favorite moves and mixed costume saves', (t) => {
  const { style, state, log } = setup(t)
  const gear = ['loft', 'dinner_ivory', 'guards_obsidian', 'moonboots', 'jetpack_probe', 'crown']
  for (let n = 1; n <= 7; n++) log(n)
  assert.ok(compatible(gear))
  const balance = state().progress.coins
  for (const kind of Object.keys(species)) {
    const { pal, outfits } = style(gear, 0, { kind, idle: 'oath', save: 2 })
    assert.equal(pal.kind, kind)
    assert.equal(pal.idle, 'oath')
    assert.deepEqual(outfits[2], gear)
    assert.deepEqual(pal.gear, gear)
    assert.equal(state().progress.coins, balance)
  }
})

for (const [, gear] of costumeLooks) {
  const { track, key, label } = outfitMove(gear)
  test(label + ' unlocks on day 7, with a matching costume finish on day 21', (t) => {
    const { state, style, act } = setup(t)
    const color = ['regalia', 'nebula', 'bordeaux'][track]
    const entryForTrack = entry(['Push-ups', 'Run', 'Stretching'][track])
    const finished = mix(gear, [color])
    assert.equal(cost(gear, []), 0)
    assert.equal(cost(finished, []), 0)
    assert.equal(style(gear).pal.idle, undefined)
    for (let n = 1; n <= 21; n++) {
      if (n <= 7) assert.throws(() => style(gear, 0, { idle: key }))
      assert.throws(() => style(finished))
      act({
        action: 'log',
        name: 'Morning',
        date: shift(day(), n - 27),
        items: [entryForTrack],
        id: 'morning' + n,
      })
      if (n === 7) assert.equal(style(gear, 0, { idle: key }).pal.idle, key)
    }
    const before = state().progress.coins
    assert.deepEqual(style(finished).pal.gear, finished)
    assert.equal(state().progress.coins, before)
    const after = act({ action: 'delete', id: 'morning21' })
    assert.equal(after.pal.idle, key)
    assert.ok(!after.pal.gear.includes(color))
    assert.throws(() => style(finished))
  })
}

test('Loading a retired pal keeps owned colors, outfit slots, nickname and manual build', (t) => {
  const { style, state, s, a } = setup(t)
  const retired = s.get(a.id)
  const gear = ['city', 'hood', 'peak', 'runner', 'cargo', 'orchid']
  retired.pal = {
    kind: 'frog',
    name: 'Ray',
    gear,
    finish: 'ink',
    closet: ['cargo', 'knit'],
    outfits: [null, gear, null],
    build: 'agile',
  }
  s.run('UPDATE users SET body=? WHERE id=?', JSON.stringify(retired), a.id)
  const restored = state()
  assert.equal(restored.pal.kind, 'raccoon')
  assert.equal(restored.pal.name, 'Ray')
  assert.deepEqual(restored.pal.gear, gear)
  assert.deepEqual(restored.pal.body, buildFor('agile'))
  assert.deepEqual(restored.closet, ['cargo', 'knit'])
  assert.deepEqual(restored.outfits[1], gear)
  assert.throws(() => style(gear, 0, { kind: 'frog' }))
  const worn = style(['city', 'hood_orchid', 'peak_orchid', 'runner_orchid', 'cargo'])
  assert.equal(worn.progress.coins, restored.progress.coins)
  assert.deepEqual(worn.outfits, restored.outfits)
})
test('Recoloring charges once, cannot bypass training locks, and leaves other slots intact', (t) => {
  const { style, log, state } = setup(t)
  log(0)
  log(1)
  log(2)
  const coins = state().progress.coins
  const gear = ['loft', 'hood_rose', 'courts_ocean', 'wide']
  assert.throws(() => style(gear, 20))
  assert.throws(() => style([...gear, 'courts_night'], 60))
  assert.throws(() => style([...gear, 'wings_orchid'], 40))
  assert.throws(() => style([...gear, 'cap_pine'], 40))
  assert.equal(state().progress.coins, coins)
  assert.equal(style(gear, 40, { save: 0 }).progress.coins, coins - 40)
  style(streetLook)
  assert.equal(style(state().outfits[0]).progress.coins, coins - 40)
  assert.deepEqual(state().pal.gear, gear)
})
