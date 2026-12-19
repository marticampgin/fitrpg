import test from 'node:test'
import assert from 'node:assert/strict'
import { entry, shift } from '../client/src/game.js'
import {
  reportRange,
  report,
  measured,
  totals,
  matchSession,
  compareMovements,
} from '../client/src/report.js'

const today = '2024-03-04'
const workout = (id, n, km = 3, minutes = 20, effort = 5) => ({
  id,
  date: shift(today, n),
  name: 'Jog',
  items: [{ ...entry('Run'), km, minutes }],
  minutes,
  effort,
})
test('rolling comparisons cover equal consecutive windows and preserve full totals on leap years', () => {
  const list = [workout('today', 0), workout('old', -30), workout('prior', -31)]
  for (const [i, n] of [30, 90, 365].entries()) {
    const range = reportRange(today, i + 1, 0)
    assert.equal(range.from, shift(today, 1 - n))
    assert.equal(range.before, shift(today, 1 - 2 * n))
    assert.equal(range.priorEnd, range.from)
    const d = report(list, range)
    assert.equal(d.points.at(-1).date, today)
    assert.equal(d.points.at(-1).current.time, d.now.time)
    assert.equal(d.now.count, i === 0 ? 1 : 3)
    assert.equal(d.prior.count, i === 0 ? 2 : 0)
    assert.equal(reportRange(today, i + 1, -1).from, range.before)
  }
})
test('effort excludes unknown ratings, award days stay distinct, empty windows stay inspectable', () => {
  const list = [workout('a', 0), workout('b', 0, 4, 30, null), workout('c', 0, 1, 0, 9)]
  const d = report(list, reportRange(today, 0, 0), { [today]: 140 })
  assert.equal(d.now.effort, 100)
  assert.equal(d.now.rated, 1)
  assert.equal(d.growth[1].days, 1)
  assert.equal(d.xp, 140)
  assert.equal(measured(totals(list.slice(1)), 'effort'), null)
  assert.equal(report([], reportRange(today, 0, 0)).points.length, 1)
})
test('timeline uses earlier baselines, improvement direction and excludes ties', () => {
  const list = [workout('w1', 0, 4, 20), workout('w2', -2, 3, 18), workout('w3', -4, 3, 18)]
  const d = report(list, reportRange(today, 0, 0))
  assert.equal(d.records.length, 1)
  const pace = d.records[0].records.find((r) => r.label === 'Pace')
  assert.equal(pace.old, '6:00 /km')
  assert.equal(pace.value, '5:00 /km')
  const unmatched = { ...workout('w4', -1), items: [entry('Squats')] }
  assert.equal(matchSession(list[0], [list[0], unmatched, ...list.slice(1)]).id, 'w2')
  const comparison = compareMovements(list[0], list[1])[0].metrics.find((m) => m.key === 'pace')
  assert.equal(comparison.a, 5)
  assert.equal(comparison.b, 6)
})
