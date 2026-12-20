import { buildFor, focusFor, trainingFocus } from './physique.js'
import { trackOf } from './game.js'

// Replay the same calendar-day credits as progression(). Holding the gear
// constant across the timeline makes small shape changes easier to see.
export function buildHistory(workouts) {
  const dates = new Map()
  for (const { date, items } of workouts) {
    if (!dates.has(date)) dates.set(date, { tracks: new Set(), regions: new Set() })
    const { tracks, regions } = dates.get(date)
    for (const item of items) {
      tracks.add(trackOf(item))
      const region = focusFor(item)
      if (region) regions.add(region)
    }
  }
  const history = [{ date: null, attributes: [0, 0, 0], focus: trainingFocus() }]
  for (const date of [...dates.keys()].sort()) {
    const previous = history.at(-1)
    const attributes = previous.attributes.slice()
    const focus = { ...previous.focus }
    const { tracks, regions } = dates.get(date)
    for (const i of tracks) attributes[i]++
    for (const region of regions) focus[region]++
    history.push({ date, attributes, focus })
  }
  return history
}

export function previewBody(pal, attributes, silhouette, focus) {
  return {
    ...pal,
    body: buildFor('auto', attributes, focus),
    gear: silhouette ? ['loft', 'shorts', 'runner'] : pal.gear,
  }
}
