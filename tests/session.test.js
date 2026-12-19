import test from 'node:test'
import assert from 'node:assert/strict'
import {
  begin,
  clock,
  elapsed,
  pause,
  completeSet,
  previousSets,
  validSet,
  collect,
} from '../client/src/session.js'
import { entry } from '../client/src/game.js'
import { aggregate, exposure } from '../client/src/analytics.js'
const plan = { name: 'Upper', items: [entry('Bench press', 3), entry('Run')] }
const start = () => begin(plan, '2026-03-20', 1000, 'abc123456')
test('an absolute clock survives serialized pause, rest and resumption', () => {
  let s = completeSet(start(), 0, 11000)
  assert.equal(clock(s.until - elapsed(s, 21000)), '00:50')
  s = JSON.parse(JSON.stringify(pause(s, 21000)))
  assert.equal(elapsed(s, 521000), 20000)
  assert.equal(completeSet(s, 1, 521000), s)
  s.since = 521000
  assert.equal(clock(s.until - elapsed(s, 551000)), '00:20')
  assert.equal(clock(elapsed(s, 521000 + 3600000)), '01:00:20')
  assert.equal(clock(elapsed(s, 4)), '00:20')
})
test('completed work only, correct variable loads and no duplicated exposure', () => {
  let s = start()
  s.moves[0].sets[0].kg = 35
  s.moves[0].sets[1].kg = 42.5
  s = completeSet(completeSet(s, 0, 12000), 1, 17000)
  const workout = { items: collect(s.moves), date: s.date, minutes: 20 }
  assert.equal(workout.items.length, 2)
  assert.equal(aggregate([workout]).load, 930)
  assert.equal(exposure([workout]).find((m) => m.name === 'Chest').score, 1)
  assert.equal(previousSets([workout], 'Bench press').sets[1].kg, 42.5)
  assert.equal(collect(completeSet(s, 0, 18000).moves).length, 1)
  assert.equal(validSet({ reps: 0, kg: 1 }, false), false)
  assert.equal(validSet({ minutes: 0, km: 0 }, true), false)
  assert.equal(validSet({ minutes: 0, km: 1.5 }, true), true)
})
