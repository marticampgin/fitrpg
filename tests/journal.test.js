import { test } from 'node:test'
import assert from 'node:assert/strict'
import { entry, shift } from '../client/src/game.js'
import { seriesFor, observation, exerciseSeries, regionDetails } from '../client/src/journal.js'
import { specialization, spiritFor, signatureFor, story, chapter } from '../client/src/pal-story.js'
import { nextReward, learned, masterMoves } from '../client/src/closet.js'
import { express, sampleMotion, stillTime, durations } from '../client/src/pal-motion.js'
const at = (date, ...names) => ({ date, items: names.map((name) => entry(name)), minutes: 0 })
test('Repeated movements count once per session, while glutes and legs grow together once per date', () => {
  const list = [
    at('2026-03-26', 'Squats', 'Squats', 'Lunges'),
    at('2026-03-26', 'Squats'),
    at('2026-03-27', 'Deadlift'),
  ]
  const regions = regionDetails(list)
  const find = (name) => regions.find((row) => row.name === name)
  const legs = find('Legs')
  assert.equal(legs.primary, 2)
  assert.equal(legs.secondary, 1)
  assert.equal(legs.days, 1)
  assert.equal(legs.credits, 2)
  assert.equal(find('Glutes').days, 2)
  assert.equal(find('Glutes').score, 3)
  assert.equal(find('Back').credits, 0)
  assert.equal(find('Back').score, 0.5)
  assert.deepEqual(legs.exercises, [
    { name: 'Squats', primary: 2, secondary: 0 },
    { name: 'Lunges', primary: 0, secondary: 1 },
  ])
  assert.deepEqual(chapter(story(list)).regions, [{ key: 'legs', days: 2 }])
})
test('Comparison periods end at the same elapsed day. Full bars, missing data and zeros stay distinct', () => {
  const list = [
    at('2024-01-19', 'Squats'),
    at('2024-02-01', 'Run'),
    at('2024-02-29', 'Run'),
    { ...at('2024-03-10', 'Yoga'), effort: 8, minutes: 20 },
    { ...at('2024-03-10', 'Yoga'), effort: 6 },
  ]
  const { points, previous, range } = seriesFor(list, '2024-03-20', 1, 0)
  assert.equal(points.length, 8)
  assert.equal(points[0].data, null)
  assert.equal(points.at(-2).data.days, 2)
  assert.equal(range.priorEnd, '2024-02-21')
  assert.equal(previous.days, 1)
  assert.equal(observation(previous, 'time'), null)
  assert.equal(observation(previous, 'load'), null)
  const current = points.at(-1)
  assert.ok(current.partial)
  assert.equal(current.data.days, 1)
  assert.equal(current.data.count, 2)
  assert.equal(current.data.rated, 1)
  assert.equal(observation(current.data, 'intensity'), 7)
  assert.equal(observation(current.data, 'effort'), 160)
  const gap = seriesFor(list, '2024-06-02', 1, -1).points.at(-1)
  assert.equal(gap.data.days, 0)
  assert.equal(gap.data.intensity, null)
  assert.equal(gap.partial, false)
  assert.equal(seriesFor(list, '2024-03-20', 2, 0).previous, null)
})
test('Pace beats earlier measured attempts only. Ignore future results, missing pairs and invisible rounding differences', () => {
  const list = [30, 25, 24.999, 20, 0]
    .map((minutes, i) => ({
      date: shift('2026-03-01', i),
      items: [{ ...entry('Run'), minutes, km: 5 }],
      minutes,
    }))
    .reverse()
  const pace = (from, until) =>
    exerciseSeries(list, 'Run', { from, until }).find((m) => m.key === 'pace')
  const score = pace('2026-03-02', '2026-03-03')
  assert.ok(score.improved)
  assert.equal(score.record.value, 5)
  assert.equal(score.previous.value, 6)
  assert.equal(score.best.value, 5)
  assert.equal(pace('2026-03-03', '2026-03-04').improved, false)
  assert.equal(pace('2026-03-05', '2026-03-06'), undefined)
  assert.equal(pace('2026-03-01', '2026-03-02').improved, false)
})
test('Long-term identity and day 30 moves follow the complete log and reverse on a corrected date', () => {
  assert.equal(specialization([11, 0, 0]), null)
  assert.equal(specialization([16, 17, 1]).primary, 3)
  assert.equal(specialization([32, 19, 10]).primary, 0)
  const idle = sampleMotion('idle', 0)
  const mood = { days: 8, high: 8, index: 2 }
  const a = express(idle, spiritFor([32, 0, 8], mood), 0)
  const b = express(idle, spiritFor([0, 32, 8], mood), 0)
  assert.notDeepEqual(a, b)
  for (const { track, key } of masterMoves) {
    const name = ['Squats', 'Run', 'Yoga'][track]
    const log = Array.from({ length: 30 }, (_, i) => at(shift('2026-01-01', -i), name))
    const day = story(log).at(-1)
    assert.ok(day.earned.some((m) => m.key === key))
    assert.ok(learned(day.attributes, log).includes(key))
    assert.equal(signatureFor(track, 29) === key, false)
    assert.equal(signatureFor(track, 30), key)
    assert.equal(nextReward(track, 21).key, key)
    assert.equal(nextReward(track, 30), null)
    assert.equal(nextReward(track, 10).days, 12)
    const pose = (n) => sampleMotion(key, stillTime(key), durations[key], 0, n)
    assert.notDeepEqual(pose(0), pose(1))
    log[0].date = log[1].date
    assert.ok(!learned(story(log).at(-1).attributes, log).includes(key))
  }
})
