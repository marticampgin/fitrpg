import test from 'node:test'
import assert from 'node:assert/strict'
import { entry, progression, shift } from '../client/src/game.js'
import {
  newRecords,
  rangeFor,
  aggregate,
  digest,
  consistency,
  mix,
  performance,
  pace,
  delta,
  exposure,
  axis,
} from '../client/src/analytics.js'
const session = (date, items = [entry('Push-ups')], minutes = 30) => ({ date, items, minutes })
test('compares elapsed weekdays across New Year, excluding future days', () => {
  const r = rangeFor('2025-01-01', 0, 0)
  const d = digest(
    ['2024-12-25', '2024-12-26', '2024-12-30', '2025-01-01', '2025-01-02'].map((date) => session(date)),
    r,
  )
  assert.equal(d.now.count, 2)
  assert.equal(d.previous.count, 1)
  assert.equal(d.points[1].current.count, 0)
  assert.equal(d.points[3].current, null)
  assert.equal(d.points[3].prior, null)
  assert.equal(delta(2, 1), '+100%')
  assert.equal(delta(2, 0), 'New')
})
test('leap day and shorter months preserve calendar boundaries and gaps', () => {
  const feb = rangeFor('2024-02-29', 1, 0)
  assert.equal(feb.priorEnd, '2024-02-01')
  assert.equal(feb.until, '2024-03-01')
  const march = rangeFor('2024-03-30', 1, 0)
  assert.equal(march.priorEnd, '2024-03-01')
  assert.equal(digest([], march).points[29].prior, null)
  const year = rangeFor('2024-02-29', 2, 0)
  assert.equal(year.priorEnd, '2023-03-01')
  assert.equal(year.buckets[1].end, '2024-03-01')
  assert.equal(rangeFor('2025-02-28', 2, 0).priorEnd, '2024-02-29')
  assert.equal(rangeFor('2025-02-28', 2, -1).until, '2025-01-01')
})
test('a session can have several loads and one training day', () => {
  const lift = { ...entry('Bench press'), kg: 20, reps: [8, 5] }
  const rows = [
    session('2026-03-10', [lift, { ...lift, kg: 25, reps: [4] }]),
    session('2026-03-10', [entry('Squats')], 0),
  ]
  assert.deepEqual(aggregate(rows), {
    days: 1,
    count: 2,
    time: 30,
    load: 360,
    reps: 21,
    sets: 4,
    untimed: 1,
    distance: 0,
  })
  const metrics = performance(rows, 'Bench press')
  assert.equal(metrics.find((m) => m.key === 'load').best.value, 360)
  assert.equal(metrics.find((m) => m.key === 'weight').best.value, 25)
  assert.equal(metrics.find((m) => m.key === 'best').best.value, 8)
  // Splitting the bench press at a weight change still trains one secondary group once.
  assert.equal(exposure(rows).find((m) => m.name === 'Arms').score, 0.5)
  assert.equal(exposure([...rows, rows[0]]).find((m) => m.name === 'Arms').score, 1)
  assert.equal(axis(0.05) < 1, true)
})
test('pace uses only paired data and faster is better', () => {
  const run = { ...entry('Run'), km: 4, minutes: 24 }
  const list = [
    session('2026-01-02', [run], 24),
    session('2026-01-01', [{ ...run, minutes: 0 }], 20),
    session('2026-01-03', [{ ...run, minutes: 0 }, entry('Yoga')], 10),
  ]
  const p = performance(list, 'Run').find((m) => m.key === 'pace')
  assert.equal(p.points.length, 2)
  assert.equal(p.best.date, '2026-01-01')
  assert.equal(pace(p.best.value), '5:00 /km')
  assert.equal(pace(4.999), '5:00 /km')
})
test('reward highlights improvements once per movement and ignores ties', () => {
  const first = session('2025-01-01')
  const recent = session('2025-01-02', [{ ...entry('Push-ups'), reps: [12, 12] }])
  assert.deepEqual(newRecords([first], recent), [
    { name: 'Push-ups', label: 'Best set', old: '4 reps', value: '12 reps' },
  ])
  assert.deepEqual(newRecords([], first), [])
  assert.deepEqual(newRecords([recent], recent), [])
})
test('mixed sessions retain unknown time and untimed training counts exercise entries', () => {
  const w = session('2026-01-01', [entry('Squats'), { ...entry('Run'), minutes: 20 }])
  assert.deepEqual(
    mix([w]).parts.map((p) => [p.category, p.value]),
    [
      ['Cardio', 20],
      ['Unassigned', 10],
    ],
  )
  assert.equal(mix([{ ...w, minutes: 15 }]).parts[0].category, 'Unassigned')
  assert.equal(mix([{ ...w, minutes: 0 }]).total, 2)
  assert.equal(mix([]).total, 0)
})
test('goal rate skips incomplete weeks and recalculates perks when workouts change', () => {
  const rows = [0, 1, 1, 2, 7].map((n) => session(shift('2026-01-05', n)))
  const stats = consistency(rows, '2026-01-12', 3)
  assert.equal(stats.met, 1)
  assert.equal(stats.complete, 11)
  assert.equal(stats.total, 4)
  assert.equal(stats.weeks.at(-1).days[1].future, true)
  const perks = (workouts) => progression({ workouts, purchased: [] }).perks
  assert.deepEqual(perks(rows.slice(0, 4)), ['ember'])
  assert.deepEqual(perks(rows.slice(0, 3)), [])
})
