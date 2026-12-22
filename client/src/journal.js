import { between, exposure, performance, pretty, rangeFor, stamp } from './analytics.js'
import { shift } from './game.js'
import { measured, reportMetrics, totals } from './report.js'
import { trainingFocus, focusFor } from './physique.js'

export const journalMetrics = [
  { key: 'days', label: 'Training days', format: pretty },
  ...reportMetrics,
  { key: 'intensity', label: 'Average effort', format: (n) => pretty(n) + ' / 10' },
]
export const dateLabel = (d) => stamp(d, { day: 'numeric', month: 'short', year: 'numeric' })
export const spanLabel = (a, b) =>
  a === shift(b, -1) ? dateLabel(a) : stamp(a) + ' – ' + dateLabel(shift(b, -1))

function summary(list) {
  const base = totals(list)
  const ratings = list.filter((w) => w.effort > 0)
  return {
    ...base,
    ratings: ratings.length,
    intensity: ratings.length ? ratings.reduce((sum, w) => sum + w.effort, 0) / ratings.length : null,
  }
}
export function observation(t, key) {
  const value = measured(t, key)
  if (['distance', 'load', 'sets', 'reps'].includes(key) && t.count && !value) return null
  return value
}

// Plot complete calendar periods up to the selected one. The numeric comparison
// uses its own matched window, even when the previous bar is a full month.
export function seriesFor(workouts, today, period, offset) {
  const first = workouts.reduce((date, w) => (date && date < w.date ? date : w.date), null)
  const range = rangeFor(today, period, offset)
  const points = Array.from({ length: 8 }, (_, i) => {
    const index = offset + i - 7
    const { from, until, to } = rangeFor(today, period, index)
    const list = between(workouts, from, until)
    const label =
      period === 2
        ? from.slice(0, 4)
        : period === 1
          ? stamp(from, { month: 'short' })
          : stamp(from, { day: 'numeric', month: 'numeric' })
    return {
      index,
      from,
      until,
      label,
      partial: until < to,
      data: first && first < until ? summary(list) : null,
    }
  })
  return {
    points,
    previous:
      first && first <= range.before ? summary(between(workouts, range.before, range.priorEnd)) : null,
    range,
  }
}

export function regionDetails(list) {
  const focus = trainingFocus(list)
  return exposure(list).map((region) => {
    const { name } = region
    const rows = new Map(),
      dates = new Set()
    for (const w of list) {
      for (const a of new Map(w.items.map((item) => [item.name, item])).values()) {
        const primary = a.primary === name
        if (!primary && a.secondary !== name) continue
        if (primary) dates.add(w.date)
        const row = rows.get(a.name) || { name: a.name, primary: 0, secondary: 0 }
        row[primary ? 'primary' : 'secondary']++
        rows.set(a.name, row)
      }
    }
    const key = focusFor({ primary: name })
    const exercises = Array.from(rows.values()).sort(
      (a, b) => b.primary - a.primary || b.secondary - a.secondary || a.name.localeCompare(b.name),
    )
    return { ...region, days: dates.size, key, credits: focus[key], exercises }
  })
}

// Compare the period with all earlier attempts. No future results leak
// into an old recap. Workout points keep their log IDs for drill-down.
export function exerciseSeries(log, name, { from, until }) {
  return performance(
    log.filter((w) => w.date < until),
    name,
  ).flatMap((metric) => {
    const points = metric.points.filter((p) => p.date >= from)
    if (!points.length) return []
    const prior = metric.points.filter((p) => p.date < from)
    const better = (a, b) => (metric.lower ? a < b : a > b)
    const best = (values) => values.reduce((p, n) => (!p || better(n.value, p.value) ? n : p), null)
    const previous = best(prior),
      record = best(points)
    return [
      {
        ...metric,
        points,
        previous,
        record,
        improved:
          !!previous &&
          better(record.value, previous.value) &&
          metric.format(previous.value) !== metric.format(record.value),
      },
    ]
  })
}
