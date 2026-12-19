import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { day, shift, entry } from '../client/src/game.js'
import { campExchange, storyAt, nextTrail, travelLog } from '../client/src/trails.js'

test('adventure steps require distinct matching dates, an earned stop and an actual route choice', () => {
  const db = createStore(':memory:')
  const player = db.create('Nori', null, 'UTC')
  const apply = (b) => db.transaction(() => db.action(db.get(player.id), b))
  let s = db.state(player)
  const call = (action, args) => (s = apply({ revision: s.revision, action, ...args }))
  const visit = (step, fork) => call('travel', { track: 2, step, fork })
  const train = (i, name = 'Yoga', date = shift(day(), -i)) =>
    call('log', { id: 'journey-' + i, date, name, items: [entry(name)] })
  assert.throws(() => visit(1))
  train(0, 'Walk')
  assert.throws(() => visit(1))
  train(1)
  train(2, 'Stretching', shift(day(), -1))
  assert.equal(s.routes[2].available, 1)
  assert.throws(() => visit(2, 1))
  visit(1)
  assert.equal(nextTrail(s), 2)
  assert.throws(() => visit(2, 0))
  train(3)
  train(4)
  assert.throws(() => visit(2, 99))
  assert.throws(() => visit(2))
  visit(2, 1)
  assert.equal(s.routes[2].fork, 1)
  assert.throws(() => call('vista', { track: 2 }))
  assert.throws(() => visit(3))
  for (let i = 5; i <= 8; i++) train(i)
  visit(3)
  assert.deepEqual(
    travelLog(s.workouts, 2).map((d) => d.date),
    [8, 6, 1].map((n) => shift(day(), -n)),
  )
  call('vista', { track: 2 })
  assert.equal(s.vista, 2)
  assert.equal(campExchange(s, { index: 2 }, 0)[0], 'Sing our song?')
  assert.throws(() => call('vista', { track: 1 }))
  assert.throws(() => visit(4))
  call('delete', { id: 'journey-6' })
  assert.equal(s.vista, null)
  assert.equal(s.routes[2].step, 2)
  assert.throws(() => call('vista', { track: 2 }))
  call('vista', { track: null })
  train(9)
  assert.equal(s.routes[2].step, 3)
  assert.equal(s.vista, null)
  db.db.close()
})
test('both route endings remember the selected fork and the dragon name', () => {
  for (let track = 0; track < 3; track++) {
    for (let page = 2; page <= 3; page++) {
      const story = storyAt(track, page, 0, 'Nori')
      assert.match(story, /Nori/)
      assert.notEqual(story, storyAt(track, page, 1, 'Nori'))
    }
  }
})
