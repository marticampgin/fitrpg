import { buildFor, focusFor, trainingFocus } from './physique.js'
import { trackOf } from './game.js'
import { recentTemperament } from './evolution.js'
import { practices, skills } from './identity.js'

// Replay the same calendar-day credits as progression(). Holding the gear
// constant across the timeline makes small shape changes easier to see.
export function buildHistory(workouts) {
  const dates = new Map()
  for (const { date, items } of workouts) {
    if (!dates.has(date)) dates.set(date, { tracks: new Set(), regions: new Set(), items: [] })
    const batch = dates.get(date)
    const { tracks, regions } = batch
    for (const item of items) {
      batch.items.push(item)
      tracks.add(trackOf(item))
      const region = focusFor(item)
      if (region) regions.add(region)
    }
  }
  const history = [
    {
      date: null,
      attributes: [0, 0, 0],
      focus: trainingFocus(),
      mood: recentTemperament([0, 0, 0], 0),
      exercises: [],
      learned: [],
      trained: [],
      regions: [],
    },
  ]
  const practiceDays = new Map(skills.map((s) => [s.key, 0]))
  for (const date of [...dates.keys()].sort()) {
    const previous = history.at(-1)
    const attributes = previous.attributes.slice()
    const focus = { ...previous.focus }
    const { tracks, regions, items } = dates.get(date)
    for (const i of tracks) attributes[i]++
    for (const region of regions) focus[region]++
    // Compare cumulative totals eight dates apart. A second session on
    // the same date can introduce another discipline but never a second day.
    const window = Math.min(history.length, 8)
    const earlier = history[history.length - window].attributes
    const mood = recentTemperament(
      attributes.map((n, i) => n - earlier[i]),
      window,
      date,
    )
    const learned = []
    for (const skill of skills) {
      if (!items.some((item) => practices(skill, item))) continue
      const count = practiceDays.get(skill.key) + 1
      practiceDays.set(skill.key, count)
      if (count === skill.goal) learned.push(skill)
    }
    history.push({
      date,
      attributes,
      focus,
      mood,
      learned,
      trained: [...tracks].sort(),
      regions: [...regions].sort(),
      exercises: [...new Set(items.map((item) => item.name))].sort(),
    })
  }
  return history
}

// Fractional values only exist for the short on-screen transition. Feed
// them through the same curves used at rest, including the regional fit.
export function betweenBuilds({ from, to }, t) {
  const mix = (a, b) => a + (b - a) * t * t * (3 - 2 * t)
  const attributes = to.attributes.map((b, i) => mix(from.attributes[i], b))
  const focus = Object.fromEntries(
    Object.keys(to.focus).map((k) => [k, mix(from.focus[k], to.focus[k])]),
  )
  return buildFor('auto', attributes, focus)
}

export function previewBody(pal, attributes, silhouette, focus) {
  return {
    ...pal,
    body: buildFor('auto', attributes, focus),
    gear: silhouette ? ['loft', 'shorts', 'runner'] : pal.gear,
  }
}
