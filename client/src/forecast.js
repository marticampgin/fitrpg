import { buildFor, goods, mix, trainingKits } from './closet.js'
import { temperament } from './evolution.js'
import { shift, entry } from './game.js'

// A projection only. Run the same eight-day memory as the saved profile, and
// count lifetime rewards separately. Simulated dates never enter the log.
export function forecast(u, track, days, wearKit) {
  const item = entry(['Squats', 'Run', 'Yoga'][track])
  // Temperament only looks back eight training dates, even in a long preview.
  const recent = Math.min(days, 8)
  const future = Array.from({ length: recent }, (_, i) => ({
    date: shift(u.today, days - recent + i + 1),
    items: [item],
  }))
  const mood = temperament([...u.workouts, ...future])
  const attributes = [...u.progress.attributes]
  attributes[track] += days
  const total = attributes[track]
  const apparel = goods.filter(
    (g) =>
      g.track === track &&
      trainingKits[track][1].includes(g.id) &&
      ['pants', 'shirt', 'feet'].includes(g.slot) &&
      g.need <= total,
  )
  const pal = days
    ? {
        ...u.pal,
        body: buildFor(u.build, attributes),
        gear: wearKit
          ? mix(
              u.pal.gear,
              apparel.map((g) => g.id),
            )
          : u.pal.gear,
      }
    : u.pal
  return { pal, mood, total, apparel }
}
