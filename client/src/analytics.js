import { monday, shift, distinct, categories, groups } from './game.js'

export const periods = ['Week', 'Month', 'Year']
export const pretty = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const stamp = (date, opts = { month: 'short', day: 'numeric' }) =>
  new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
export const shortTime = (n) => {
  const seconds = Math.round(n * 60),
    h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60)
  return (
    [h && h + 'h', m && m + 'm', seconds % 60 && (seconds % 60) + 's'].filter(Boolean).join(' ') || '0m'
  )
}
export function pace(ratio) {
  const seconds = Math.round(ratio * 60)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + ' /km'
}
const diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
const iso = (year, month) => new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10)
export function rangeFor(today, period, offset) {
  const [year, month] = today.split('-').map(Number)
  function start(n) {
    return period === 0
      ? shift(monday(today), n * 7)
      : period === 1
        ? iso(year, month - 1 + n)
        : iso(year + n, 0)
  }
  const from = start(offset),
    before = start(offset - 1),
    to = start(offset + 1)
  const until = to <= today ? to : shift(today, 1)
  // A partial month compares equal numbers of days. For a year keep months aligned.
  let priorEnd = from
  if (until < to) {
    if (period === 2) {
      const last = shift(until, -1),
        monthIndex = +last.slice(5, 7) - 1
      priorEnd = [
        iso(year + offset - 1, monthIndex + 1),
        shift(iso(year + offset - 1, monthIndex), +last.slice(8)),
      ].sort()[0]
    } else priorEnd = [from, shift(before, diff(from, until))].sort()[0]
  }
  const length = period === 2 ? 12 : Math.max(diff(from, to), diff(before, from))
  function bucket(base, i) {
    return period === 2 ? iso(+base.slice(0, 4), i) : shift(base, i)
  }
  const buckets = Array.from({ length }, (_, i) => {
    const a = bucket(from, i),
      b = bucket(before, i)
    return {
      a,
      b,
      end: [bucket(from, i + 1), until].sort()[0],
      prevEnd: [bucket(before, i + 1), priorEnd].sort()[0],
      label:
        period === 0
          ? stamp(a, { weekday: 'short' })
          : period === 1
            ? String(i + 1)
            : stamp(a, { month: 'short' }),
    }
  })
  return { from, until, to, before, priorEnd, buckets }
}
const sum = (list, f) => list.reduce((v, x) => v + f(x), 0)
const reps = (a) => sum(a.reps, (n) => n)
const load = (a) => reps(a) * a.kg
export const measures = [
  { label: 'Workouts', key: 'count', unit: 'sessions', format: pretty },
  { label: 'Active time', key: 'time', unit: 'min', format: shortTime },
  { label: 'Distance', key: 'distance', unit: 'km', format: (n) => pretty(n) + ' km' },
  { label: 'Repetitions', key: 'reps', unit: 'reps', format: pretty },
  { label: 'Weight lifted', key: 'load', unit: 'kg', format: (n) => pretty(n) + ' kg' },
  { label: 'Sets', key: 'sets', unit: 'sets', format: pretty },
]
export function aggregate(list) {
  const entries = list.flatMap((w) => w.items)
  return {
    count: list.length,
    time: sum(list, (w) => w.minutes),
    days: distinct(list.map((w) => w.date)).length,
    distance: sum(entries, (a) => a.km),
    reps: sum(entries, reps),
    load: sum(entries, load),
    sets: sum(entries, (a) => a.reps.length),
    untimed: list.filter((w) => !w.minutes).length,
  }
}
export const between = (list, from, until) => list.filter((w) => w.date >= from && w.date < until)
export function digest(workouts, range) {
  const { from, until, before, priorEnd, buckets } = range
  const current = between(workouts, from, until),
    prior = between(workouts, before, priorEnd)
  const points = buckets.map((b) => {
    const rows = between(current, b.a, b.end),
      old = between(prior, b.b, b.prevEnd)
    return {
      ...b,
      rows,
      old,
      current: b.a < b.end ? aggregate(rows) : null,
      prior: b.b < b.prevEnd ? aggregate(old) : null,
    }
  })
  return { current, prior, now: aggregate(current), previous: aggregate(prior), points }
}
export const palette = ['#3ce9cc', '#b98aff', '#57b7ff', '#ffce60', '#ff8575', '#858ca8']
export function mix(list) {
  const timed = list.some((w) => w.minutes > 0),
    breakdown = new Map()
  for (const w of list) {
    const kinds = distinct(w.items.map((a) => a.category)),
      known = sum(w.items, (a) => a.minutes)
    function add(k, n) {
      if (n > 0) breakdown.set(k, (breakdown.get(k) || 0) + n)
    }
    if (!timed) {
      for (const a of w.items) add(a.category, 1)
    } else if (kinds.length === 1) add(kinds[0], w.minutes)
    else if (known <= w.minutes) {
      for (const a of w.items) add(a.category, a.minutes)
      add('Unassigned', w.minutes - known)
    } else add('Unassigned', w.minutes)
  }
  const total = sum([...breakdown.values()], (n) => n)
  return {
    total,
    timed,
    parts: [...breakdown.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([category, value]) => ({
        category,
        value,
        ratio: value / total,
        color: palette[[...categories, 'Unassigned'].indexOf(category)],
      })),
  }
}
export function exposure(list) {
  return groups
    .map((name) => {
      const matches = list
        .flatMap((w) => [...new Map(w.items.map((a) => [a.name, a])).values()])
        .filter((a) => name === a.primary || name === a.secondary)
      const primary = matches.filter((a) => a.primary === name).length
      const secondary = matches.length - primary
      return {
        name,
        primary,
        secondary,
        score: primary + 0.5 * secondary,
        moves: distinct(matches.map((a) => a.name)),
      }
    })
    .sort((a, b) => b.score - a.score)
}
// Each record point is a workout. Two entries for the same exercise in
// one session count towards that session's reps, sets and volume.
export function performance(list, name) {
  const sessions = list
    .flatMap((w) => {
      const rows = w.items.filter((a) => a.name === name)
      if (!rows.length) return []
      const minutes = sum(rows, (a) => a.minutes) || (w.items.length === 1 ? w.minutes : 0)
      const distance = sum(rows, (a) => a.km)
      const canPair =
        rows.every((a) => a.km > 0 && a.minutes > 0) ||
        (w.items.length === 1 && distance > 0 && minutes > 0)
      return [
        {
          w,
          date: w.date,
          best: Math.max(0, ...rows.flatMap((a) => a.reps)),
          weight: Math.max(...rows.map((a) => a.kg)),
          distance,
          time: minutes,
          load: sum(rows, load),
          reps: sum(rows, reps),
          sets: sum(rows, (a) => a.reps.length),
          pace: canPair ? minutes / distance : 0,
        },
      ]
    })
    .reverse()
    .sort((a, b) => a.date.localeCompare(b.date))
  return [
    { label: 'Best set', key: 'best', format: (n) => pretty(n) + ' reps', unit: 'reps' },
    { label: 'Heaviest weight', key: 'weight', unit: 'kg', format: (n) => pretty(n) + ' kg' },
    { label: 'Pace', key: 'pace', format: pace, unit: 'min/km', lower: true },
    ...measures.slice(2),
    measures[1],
  ]
    .map((m) => {
      const points = sessions
        .filter((a) => a[m.key] > 0)
        .map((a) => ({ w: a.w, date: a.date, value: a[m.key] }))
      const best = points.reduce(
        (best, p) => (!best || (m.lower ? p.value < best.value : p.value > best.value) ? p : best),
        null,
      )
      return { ...m, points, best }
    })
    .filter((m) => m.best)
}
export function delta(current, previous) {
  if (!previous) return current ? 'New' : '—'
  const change = ((current - previous) / previous) * 100
  if (Math.abs(change) < 0.05) return 'Even'
  return (change > 0 ? '+' : '−') + pretty(Math.round(Math.abs(change) * 10) / 10) + '%'
}
export function axis(max, whole = false) {
  const raw = Math.max(0.01, max) / 4,
    base = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((i) => i * base >= raw) || 10) * base
  return whole ? Math.max(1, Math.ceil(step)) : Math.max(0.01, step)
}

// End at the selected day. Incomplete weeks are visible but excluded from the goal rate.
export function consistency(workouts, end, goal) {
  const from = shift(monday(end), -77)
  const byDate = new Map()
  for (const w of workouts) {
    if (w.date < from || w.date > end) continue
    if (!byDate.has(w.date)) byDate.set(w.date, [])
    byDate.get(w.date).push(w)
  }
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const start = shift(from, i * 7)
    const days = Array.from({ length: 7 }, (_, d) => {
      const date = shift(start, d)
      return { date, ...aggregate(byDate.get(date) || []), future: date > end }
    })
    const count = days.filter((d) => d.count > 0).length
    return { start, days, count, complete: !days[6].future, met: count >= goal }
  })
  const complete = weeks.filter((w) => w.complete)
  return {
    from,
    weeks,
    total: byDate.size,
    met: complete.filter((w) => w.met).length,
    complete: complete.length,
  }
}
export function newRecords(previous, workout) {
  if (!workout) return []
  return distinct(workout.items.map((a) => a.name)).flatMap((name) => {
    const prior = performance(previous, name)
    const metrics = performance([workout], name)
    for (const m of metrics) {
      const old = prior.find((p) => p.key === m.key)?.best?.value
      const latest = m.best.value
      if (old && (m.lower ? latest < old : latest > old) && m.format(old) !== m.format(latest)) {
        return [{ name, label: m.label, old: m.format(old), value: m.format(latest) }]
      }
    }
    return []
  })
}
