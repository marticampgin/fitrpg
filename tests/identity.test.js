import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createStore } from '../store.mjs'
import { day, shift, entry, parseWorkout } from '../client/src/game.js'
import { personality, mastery, runway } from '../client/src/identity.js'
import { species, compatible, good, learned, outfitMove, streetLook } from '../client/src/closet.js'
import { collectionsByLabel, fashion } from '../client/src/fashion.js'
import { colorsFor } from '../client/src/palette.js'
import { rooms } from '../client/src/places.js'
import { durations, sampleMotion, stillTime } from '../client/src/pal-motion.js'

test('Boxing and shadowboxing count with push-ups, one day at a time', () => {
  const workouts = [
    '10 minutes of boxing',
    '3 min shadowboxing',
    '5 minutes shadow boxing',
    '2 pushups',
  ].map((raw, i) => ({ date: '2026-03-0' + (i + 1), items: parseWorkout(raw) }))
  assert.deepEqual(
    workouts.map((w) => w.items[0].name),
    ['Boxing', 'Boxing', 'Boxing', 'Push-ups'],
  )
  assert.deepEqual(
    workouts.slice(0, 3).map((w) => w.items[0].minutes),
    [10, 3, 5],
  )
  workouts.push({ ...workouts[0], items: parseWorkout('4 push ups') })
  const combo = mastery(workouts).find((skill) => skill.key === 'box')
  assert.equal(combo.days, 4)
  assert.ok(combo.earned)
})

function setup(t) {
  const db = createStore(':memory:')
  t.after(() => db.db.close())
  const a = db.create('daisy', null, 'UTC')
  const b = db.create('leo', null, 'UTC')
  const state = (user) => db.state(db.get(user.id))
  const act = (user, action, options = {}) =>
    db.transaction(() =>
      db.action(db.get(user.id), { action, revision: state(user).revision, ...options }),
    )
  let serial = 0
  const log = (user, movement, date = day('UTC')) =>
    act(user, 'log', {
      name: 'Private practice',
      items: [entry(movement)],
      id: 'practice-' + ++serial,
      date,
      repeat: true,
    })
  const connect = () => {
    act(a, 'request', { handle: b.handle })
    act(b, 'friend', { uid: a.id })
  }
  return { a, b, act, state, log, connect, db }
}

test('Animal faces persist independently and only the active appearance travels with the pal', (t) => {
  const { a, b, act, state, connect } = setup(t)
  const face = { coat: 'tide', eyes: 'leaf', pattern: 'band', mark: 'freckles' }
  const style = (kind, faces) =>
    act(a, 'style', { kind, name: 'River', gear: streetLook, price: 0, faces })
  const coins = state(a).progress.coins
  style('cat', { cat: face })
  const second = style('wolf', { wolf: { ...face, mark: 'flash' } })
  assert.equal(second.pal.features.mark, 'flash')
  assert.deepEqual(second.faces.cat, face)
  assert.deepEqual(style('cat').pal.features, face)
  assert.equal(state(a).progress.coins, coins)
  assert.throws(() => style('wolf', { wolf: { ...face, eyes: 'constructor' } }))
  assert.throws(() => style('wolf', { cat: { ...face, extra: true } }))
  assert.throws(() => style('wolf', { fake: face }))
  connect()
  assert.deepEqual(state(b).contacts[0].pal.features, face)
  assert.ok(!JSON.stringify(state(b)).includes('flash'))
  assert.deepEqual(state(b).faces, {})
})

test('Keepsakes are private, idempotent and independent of a pal favorite', (t) => {
  const { a, b, act, state, log, connect } = setup(t)
  connect()
  const id = log(a, 'Squats').workouts[0].id
  const pin = (keep) => act(a, 'keepsake', { id, keep })
  assert.throws(() => act(b, 'keepsake', { id, keep: true }))
  assert.throws(() => pin('yes'))
  const rev = state(a).revision
  act(a, 'favorite', { id })
  assert.throws(() => act(a, 'keepsake', { id, keep: true, revision: rev }))
  assert.deepEqual(pin(true).keepsakes, [id])
  assert.deepEqual(pin(true).keepsakes, [id])
  assert.ok(!JSON.stringify(state(b)).includes(id))
  assert.deepEqual(pin(false).keepsakes, [])
  assert.equal(state(a).dragon.favorite, id)
  pin(true)
  assert.deepEqual(act(a, 'delete', { id }).keepsakes, [])
})

test('Room settings preserve inventory and require permission in both directions', (t) => {
  const { a, b, act, state, connect } = setup(t)
  const before = state(a)
  assert.equal(before.openRoom, false)
  assert.throws(() => act(a, 'room', { home: 'fake', openRoom: true }))
  assert.throws(() => act(a, 'room', { home: 'roof', openRoom: 'yes' }))
  const home = act(a, 'room', { home: 'garden', openRoom: false })
  assert.equal(home.pal.finish, before.pal.finish)
  assert.deepEqual(home.pal.gear, ['garden', ...before.pal.gear.slice(1)])
  assert.equal(home.progress.coins, before.progress.coins)
  assert.deepEqual(home.closet, before.closet)
  connect()
  assert.equal(state(b).contacts[0].home, undefined)
  assert.ok(!state(b).contacts[0].pal.gear.includes('garden'))
  act(a, 'room', { home: 'suite', openRoom: true })
  const member = state(b).contacts[0]
  assert.equal(member.home, 'suite')
  assert.deepEqual(member.medals, [])
  assert.equal(member.workouts, undefined)
  act(a, 'room', { home: 'station', openRoom: false })
  assert.equal(state(b).contacts[0].medals, undefined)
  assert.equal(state(b).contacts[0].home, undefined)
})

test('Challenges need consent, count local dates once, share counts only, and keep the earned badge', (t) => {
  const { a, b, state, act, log, connect, db } = setup(t)
  assert.throws(() => act(a, 'challenge', { uid: b.id }))
  assert.throws(() => act(a, 'cheer', { uid: b.id, move: 'hello' }))
  connect()
  assert.throws(() => act(a, 'pair', { uid: b.id }))
  act(a, 'challenge', { uid: b.id })
  assert.equal(state(a).contacts[0].invited, true)
  assert.throws(() => act(a, 'challenge', { uid: b.id }))
  assert.throws(() => act(b, 'challenge', { uid: a.id }))
  const accepted = act(b, 'pair', { uid: a.id })
  assert.equal(state(a).contacts[0].invited, false)
  assert.equal(accepted.contacts[0].duo.until, shift(day('UTC'), 6))
  assert.throws(() => act(b, 'pair', { uid: a.id }))
  log(a, 'Run', shift(day('UTC'), -1))
  assert.equal(state(b).contacts[0].duo.theirs, 0)
  // Simulate day three by shifting both local starts in this in-memory store.
  for (const user of [a, b]) {
    const record = db.get(user.id)
    const start = shift(day('UTC'), -2)
    record.duos[user === a ? b.id : a.id] = { mine: start, theirs: start }
    db.run('UPDATE users SET body=? WHERE id=?', JSON.stringify(record), user.id)
    for (const n of [-2, -1, -1, 0]) log(user, 'Push-ups', shift(day('UTC'), n))
  }
  for (const user of [a, b]) {
    const contact = state(user).contacts[0]
    assert.equal(contact.duo.complete, true)
    assert.equal(contact.duo.theirs, 3)
    assert.equal(contact.duo.mine, 3)
    assert.deepEqual(contact.shared, [])
    assert.ok(!JSON.stringify(contact).includes('Private practice'))
    assert.ok(state(user).medals.find((badge) => badge.key === 'crew').earned)
  }
  // A completed week can be renewed without losing the permanent trophy.
  for (const user of [a, b]) {
    const record = db.get(user.id)
    const start = shift(day('UTC'), -7)
    record.duos[user === a ? b.id : a.id] = { mine: start, theirs: start }
    db.run('UPDATE users SET body=? WHERE id=?', JSON.stringify(record), user.id)
    log(user, 'Run', shift(day('UTC'), -3))
  }
  assert.equal(state(a).contacts[0].duo.complete, true)
  assert.equal(state(a).contacts[0].duo.expired, true)
  act(b, 'challenge', { uid: a.id })
  act(a, 'pair', { uid: b.id })
  assert.equal(state(a).contacts[0].duo.mine, 1)
  assert.ok(state(b).medals.find((badge) => badge.key === 'crew').earned)
  assert.throws(() => act(b, 'cheer', { uid: a.id, move: 'not allowed' }))
  act(a, 'cheer', { uid: b.id, move: 'record' })
  assert.equal(state(b).inbox[0].move, 'record')
  assert.throws(() => act(a, 'cheer', { uid: b.id, move: 'sway' }))
  act(b, 'removeFriend', { uid: a.id })
  assert.equal(state(b).contacts.length, 0)
  assert.ok(state(a).medals.find((badge) => badge.key === 'crew').earned)
  assert.throws(() => act(a, 'cheer', { uid: b.id, move: 'hello' }))
  assert.equal(
    state(b).inbox.some((n) => n.type === 'cheer'),
    false,
  )
})

test('Exercise dates earn moves, survive gear changes, and recalculate after deletion', (t) => {
  const { a, act, state, log } = setup(t)
  const favorite = (idle) =>
    act(a, 'style', { kind: 'dog', name: 'Chip', gear: streetLook, price: 0, idle })
  assert.throws(() => favorite('pull'))
  log(a, 'Pull-ups')
  log(a, 'Pull-ups')
  assert.equal(favorite('pull').pal.idle, 'pull')
  assert.throws(() => favorite('muscle'))
  assert.equal(mastery(state(a).workouts)[0].days, 1)
  for (let n = 1; n < 12; n++) log(a, 'Pull-ups', shift(day('UTC'), -n))
  const s = favorite('muscle')
  assert.ok(learned(s.progress.attributes, s.workouts).includes('muscle'))
  assert.equal(s.pal.idle, 'muscle')
  const result = act(a, 'delete', { id: s.workouts[0].id })
  assert.equal(result.pal.idle, undefined)
  assert.throws(() => favorite('muscle'))
  assert.equal(favorite('pull').pal.idle, 'pull')
})

test('A wardrobe edit preserves a temporarily unavailable favorite without unlocking it', (t) => {
  const { a, b, act, state, log, connect } = setup(t)
  connect()
  const look = { kind: 'cat', name: 'Mo', gear: streetLook, price: 0 }
  const first = log(a, 'Pull-ups')
  act(a, 'style', { ...look, idle: 'pull' })
  act(a, 'delete', { id: first.workouts[0].id })
  const outfit = { ...look, gear: collectionsByLabel[0][1], save: 2 }
  assert.equal(act(a, 'style', outfit).pal.idle, undefined)
  assert.equal(state(b).contacts[0].pal.idle, undefined)
  assert.throws(() => act(a, 'style', { ...outfit, idle: 'pull' }))
  const again = log(a, 'Pull-ups')
  assert.equal(again.pal.idle, 'pull')
  assert.deepEqual(again.outfits[2], outfit.gear)
  act(a, 'style', { ...outfit, idle: 'auto' })
  assert.equal(log(a, 'Pull-ups').pal.idle, undefined)
})

test('A discipline specialty follows distinct dates and returns with the favorite after a correction', (t) => {
  const { a, act, log, state } = setup(t)
  const favorite = () =>
    act(a, 'style', { kind: 'cat', name: 'Mo', gear: streetLook, price: 0, idle: 'rally' })
  for (let n = 1; n < 12; n++) log(a, 'Squats', shift(day('UTC'), -n))
  log(a, 'Dips', shift(day('UTC'), -1))
  assert.throws(favorite)
  const last = log(a, 'Dips')
  assert.equal(favorite().pal.idle, 'rally')
  assert.equal(state(a).progress.coins, last.progress.coins)
  const today = last.workouts.find((w) => w.date === day('UTC'))
  assert.equal(act(a, 'delete', { id: today.id }).pal.idle, undefined)
  assert.throws(favorite)
  assert.equal(log(a, 'Pull-ups').pal.idle, 'rally')
})

test('All eight fashion sets, room actions and unique animal gestures have playable poses', () => {
  const keys = Object.keys(species).map((id) => personality(id).key)
  assert.equal(new Set(keys).size, 8)
  assert.equal(collectionsByLabel.length, 8)
  for (const [, gear] of collectionsByLabel) {
    assert.ok(compatible(gear))
    assert.ok(gear.filter((id) => fashion[id]).length >= 3)
    assert.ok(runway.includes(outfitMove(gear)))
    for (const id of gear) assert.equal(good(id).price, 0, id)
  }
  for (const id of Object.keys(fashion)) assert.ok(colorsFor(id).length >= 2)
  for (const action of [
    ...keys,
    ...Object.values(rooms).map((v) => v.move),
    ...runway.map((v) => v.key),
  ]) {
    assert.ok(durations[action] > 1)
    assert.equal(sampleMotion(action, 0).ease, 0)
    assert.ok(sampleMotion(action, stillTime(action)).ease > 0.8)
    assert.equal(sampleMotion(action, durations[action]).ease, 0)
  }
})
