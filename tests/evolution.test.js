import test from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { day, shift, entry } from '../client/src/game.js'
import {
  stories,
  suggestions,
  trained,
  temperament,
  fireside,
  appearance,
  rankFor,
  formFor,
} from '../client/src/evolution.js'

function history() {
  const store = createStore(':memory:')
  const player = store.create('Juniper', null, 'UTC')
  const apply = (b) => store.transaction(() => store.action(store.get(player.id), b))
  const train = (i, name = 'Push-ups', extra = {}) =>
    apply({
      action: 'log',
      id: 'workout-' + i,
      date: shift(day(), -i),
      name,
      items: [entry(name)],
      ...extra,
    })
  return { apply, train }
}

test('earned path gear and dragon forms reflect distinct dates, including backfills and deletion', () => {
  const { train, apply } = history()
  const look = { action: 'look', track: 0, rank: 4 }
  const dragon = { action: 'companion', form: 2, hue: 0, name: 'Jade' }
  assert.throws(() => apply(look))
  assert.throws(() => apply(dragon))
  let state
  for (let i = 0; i < 30; i++) {
    state = train(i)
    assert.equal(state.look.rank, rankFor(i + 1))
    assert.equal(state.dragon.form, formFor(i + 1))
  }
  assert.deepEqual(state.look, { track: 0, rank: 4, follow: true })
  state = train(31, 'Run', { date: day() })
  assert.equal(state.progress.days, 30)
  assert.deepEqual(state.progress.attributes, [30, 1, 0])
  assert.throws(() => apply({ ...look, track: 1 }))
  const sky = apply({ ...look, track: 1, rank: 1 })
  assert.equal(sky.look.track, 1)
  assert.equal(sky.focus, 'Pathfinder')
  assert.equal(sky.signature, 1)
  assert.equal(sky.autoMove, true)
  const manual = apply({ action: 'camp', scene: 'auto', signature: 0 })
  assert.equal(manual.signature, 0)
  assert.equal(manual.autoMove, false)
  assert.equal(apply(look).look.follow, false)
  state = apply(dragon)
  state = apply({ action: 'delete', id: 'workout-1', revision: state.revision })
  assert.equal(state.dragon.form, 1)
  assert.equal(state.look.rank, 3)
  assert.equal(apply({ action: 'look', follow: true }).look.follow, true)
  assert.equal(apply({ ...look, rank: 0 }).look.rank, 0)
  assert.throws(() => apply({ ...look, rank: 2.5 }))
  assert.throws(() => apply({ ...dragon, form: -1 }))
})

test('old milestones endure while recent practice changes demeanor', () => {
  const { train } = history()
  for (let n = 23; n >= 8; n--) train(n)
  let s
  for (let n = 7; n >= 0; n--) s = train(n, 'Yoga')
  const v = fireside(s)
  assert.equal(v.index, 2)
  assert.equal(v.high, 8)
  assert.equal(v.pose, 'settle')
  assert.equal(v.memory, 'Yoga · 3m')
  assert.equal(s.look.track, 0)
  assert.equal(s.look.rank, 3)
  const sameDay = [...s.workouts, ...Array(12).fill({ ...s.workouts[0], items: [entry('Run')] })]
  assert.equal(temperament(sameDay).index, 2)
  assert.equal(temperament([]).name, 'Curious')
  assert.equal(temperament([{ date: day(), items: [entry('Run'), entry('Yoga')] }]).name, 'Versatile')
  assert.equal(appearance({ attributes: [0, 1, 0] }, { rank: 1, track: 0 }).track, 1)
})

test('all stage boundaries are inclusive', () => {
  assert.deepEqual([0, 1, 4, 5, 14, 15, 29, 30, 90].map(rankFor), [0, 1, 1, 2, 2, 3, 3, 4, 4])
  assert.deepEqual([0, 9, 10, 29, 30].map(formFor), [0, 0, 1, 1, 2])
})

test('fireside memories use the right measurement and only the linked workout', () => {
  const { train } = history()
  train(1, 'Run', { items: [entry('Yoga'), { ...entry('Run'), km: 3 }], note: 'not for speech' })
  const u = train(0, 'Run', {
    items: [entry('Yoga'), { ...entry('Run'), km: 4, minutes: 3 }],
    effort: 9,
  })
  const v = fireside(u),
    deck = stories(u, v)
  assert.match(v.story, /tough/)
  assert.equal(deck[1].date, u.today)
  assert.equal(deck[1].memory, 'Run · 4 km')
  assert.doesNotMatch(JSON.stringify(deck), /not for speech/)
  assert.equal(trained(u.workouts, u.today, 0), false)
  assert.equal(trained(u.workouts, u.today, 1), true)
  assert.equal(trained(u.workouts, u.today, 2), true)
  const options = suggestions(u.workouts, 1)
  assert.equal(options.length, 3)
  assert.deepEqual(options[0].items, [u.workouts[0].items[1]])
  assert.equal(options[0].date, u.today)
})
