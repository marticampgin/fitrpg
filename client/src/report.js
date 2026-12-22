import { shift, distinct, tracks, trackOf } from './game.js'
import {
  aggregate,
  pretty,
  between,
  measures,
  performance,
  stamp,
  rangeFor,
  shortTime,
} from './analytics.js'

export const windows = ['Week', '30 days', '90 days', '365 days']
export const reportWindows = [...windows, 'Month', 'Year']
export const calendarWindow = (period) => (period === 0 ? 0 : windows.length - 1 + period)
export const reportMetrics = [
  measures[1],
  { key: 'effort', unit: 'pts', label: 'Effort load', format: (n) => pretty(n) + ' pts' },
  ...measures.slice(2),
  measures[0],
]
export function reportRange(today, windowIndex, offset) {
  if (!windowIndex) return rangeFor(today, 0, offset)
  if (windowIndex >= windows.length) return rangeFor(today, windowIndex - windows.length + 1, offset)
  const n = [0, 30, 90, 365][windowIndex]
  const until = shift(today, 1 + n * offset),
    from = shift(until, -n)
  return { from, until, before: shift(from, -n), priorEnd: from }
}
export const rated = (w) => w.minutes > 0 && w.effort > 0
const sum = (list, f) => list.reduce((v, w) => v + f(w), 0)
export function totals(list) {
  const base = aggregate(list)
  const paired = list.filter(rated)
  return { ...base, effort: sum(paired, (w) => w.minutes * w.effort), rated: paired.length }
}
export function measured(t, key) {
  if (t.count && ((key === 'effort' && !t.rated) || (key === 'time' && t.count === t.untimed)))
    return null
  return t[key]
}
function summarize(list, range, xp) {
  const current = between(list, range.from, range.until),
    previous = between(list, range.before, range.priorEnd)
  const now = totals(current),
    prior = totals(previous)
  const days = distinct(current.map((w) => w.date))
  const growth = tracks.map((label, i) => ({
    label,
    days: distinct(current.filter((w) => w.items.some((a) => trackOf(a) === i)).map((w) => w.date))
      .length,
  }))
  return { current, previous, now, prior, growth, xp: sum(days, (d) => xp[d] || 0) }
}
// A record is an improvement over an earlier measurable entry. Treat the first
// measurement as a baseline. Group simultaneous bests to keep one row per movement.
export function recordTrail(list, range) {
  const all = list.filter((w) => w.date < range.until)
  const names = distinct(
    between(all, range.from, range.until).flatMap((w) => w.items.map((a) => a.name)),
  )
  const hits = []
  for (const name of names) {
    const bySession = new Map()
    for (const m of performance(all, name)) {
      let best
      for (const point of m.points) {
        if (best == null) {
          best = point.value
          continue
        }
        if (m.lower ? point.value >= best : point.value <= best) continue
        if (point.date >= range.from && m.format(point.value) !== m.format(best)) {
          if (!bySession.has(point.w)) bySession.set(point.w, [])
          bySession
            .get(point.w)
            .push({ label: m.label, old: m.format(best), value: m.format(point.value) })
        }
        best = point.value
      }
    }
    for (const [w, records] of bySession) hits.push({ w, name, records })
  }
  return hits.sort((a, b) => b.w.date.localeCompare(a.w.date))
}
export function report(list, range, xp = {}) {
  const data = summarize(list, range, xp)
  const days = Math.round((Date.parse(range.until) - Date.parse(range.from)) / 86400000)
  const step = days > 100 ? 14 : days > 31 ? 5 : 1
  const points = []
  const lastPrior = shift(range.priorEnd, -1)
  for (let i = 0; i < days; i += step) {
    const n = Math.min(i + step, days)
    const date = shift(range.from, n - 1)
    // Calendar months and leap years can have different lengths. Both
    // cumulative lines must end on their own window's closing total.
    const sameDay = shift(range.before, n - 1)
    const prev = n === days || sameDay > lastPrior ? lastPrior : sameDay
    const slice = between(data.current, range.from, shift(date, 1))
    const old = between(data.previous, range.before, shift(prev, 1))
    points.push({
      date,
      prev,
      label: stamp(date),
      current: totals(slice),
      prior: totals(old),
      rows: between(slice, shift(range.from, i), shift(date, 1)),
      start: shift(range.from, i),
    })
  }
  const first = list.reduce((earliest, w) => (w.date < earliest ? w.date : earliest), '9999-12-31')
  return {
    ...data,
    range,
    points,
    records: recordTrail(list, range),
    partial: first > range.before && first < range.until,
    first,
  }
}
export function insight(data) {
  const { now, prior, current, records } = data
  if (!now.count) return 'No sessions in this window. Try an earlier period or log a workout.'
  const timed = now.count - now.untimed
  const older = prior.count - prior.untimed
  if (timed && older && !data.partial) {
    const diff = now.time - prior.time
    const change = now.time / timed - prior.time / older
    const start =
      diff === 0
        ? 'Same total time'
        : shortTime(Math.abs(diff)) + (diff > 0 ? ' more' : ' less') + ' training'
    const end =
      Math.abs(change) < 1 / 60
        ? 'the same average duration'
        : shortTime(Math.abs(change)) + (change > 0 ? ' longer' : ' shorter') + ' per session'
    return start + (diff * change < 0 ? ', but ' : ', with ') + end + ' across timed workouts.'
  }
  const best = records[0]
  if (best)
    return (
      best.name +
      ' · ' +
      best.records[0].label.toLowerCase() +
      ' improved from ' +
      best.records[0].old +
      ' to ' +
      best.records[0].value +
      '.'
    )
  const names = distinct(current.flatMap((w) => w.items.map((a) => a.name)))
  return (
    now.count +
    ' ' +
    (now.count === 1 ? 'workout' : 'workouts') +
    ' across ' +
    now.days +
    ' active ' +
    (now.days === 1 ? 'day' : 'days') +
    ' and ' +
    names.length +
    ' ' +
    (names.length === 1 ? 'exercise' : 'exercises') +
    '.'
  )
}
export function matchSession(w, list) {
  const names = distinct(w.items.map((a) => a.name))
  let best = null,
    score = -1
  for (const other of list) {
    if (other.id === w.id || other.date > w.date) continue
    const movements = distinct(other.items.map((a) => a.name))
    const common = names.filter((name) => movements.includes(name))
    const similarity = common.length / (names.length + movements.length - common.length)
    if (similarity > score || (similarity === score && other.date > best.date)) {
      score = similarity
      best = other
    }
  }
  return best || list.find((other) => other.id !== w.id)
}
export function compareMovements(a, b) {
  const names = distinct([...a.items, ...b.items].map((i) => i.name))
  return names.map((name) => {
    const metrics = performance([a, b], name)
    return {
      name,
      metrics: metrics.map((m) => ({
        ...m,
        a: m.points.find((p) => p.w === a)?.value,
        b: m.points.find((p) => p.w === b)?.value,
      })),
    }
  })
}
