import { buildFor, goods, mix, trainingKits } from './closet.js'
import { temperament } from './evolution.js'
import { shift, entry } from './game.js'

// A projection only. Run the same eight-day memory as the saved profile, and
// count lifetime rewards separately. Simulated dates never enter the log.
export function forecast(u, track, days, wearKit) {
  const item = entry(['Squats', 'Run', 'Yoga'][track])
  const future = Array.from({ length: days }, (_, i) => ({
    date: shift(u.today, i + 1),
    items: [item],
  }))
  const mood = temperament([...u.workouts, ...future])
  const total = u.progress.attributes[track] + days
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
        body: buildFor(u.build, mood),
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
