import { buildFor } from './physique.js'
import { trackOf } from './game.js'

// Replay the same calendar-day credits as progression(). Holding the gear
// constant across the timeline makes small shape changes easier to see.
export function buildHistory(workouts) {
  const dates = new Map()
  for (const w of workouts) {
    if (!dates.has(w.date)) dates.set(w.date, new Set())
    for (const item of w.items) dates.get(w.date).add(trackOf(item))
  }
  const history = [{ date: null, attributes: [0, 0, 0] }]
  for (const date of [...dates.keys()].sort()) {
    const attributes = history.at(-1).attributes.slice()
    for (const i of dates.get(date)) attributes[i]++
    history.push({ date, attributes })
  }
  return history
}

export function previewBody(pal, attributes, silhouette) {
  return {
    ...pal,
    body: buildFor('auto', attributes),
    gear: silhouette ? ['loft', 'shorts', 'runner'] : pal.gear,
  }
}
