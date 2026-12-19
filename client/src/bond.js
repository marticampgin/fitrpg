import { formFor } from './evolution.js'
export const bonds = [
  { days: 0, name: 'Hatchling', story: 'A turquoise shell cracked beside the fire.' },
  { days: 1, name: 'First flight', story: 'Two tiny wings caught the wind for the first time.' },
  { days: 4, name: 'Firestarter', story: 'A sneeze lit the campfire. No flint required.' },
  { days: 10, name: 'Star chaser', story: 'A trail of starlight followed us home.' },
  { days: 20, name: 'Sky keeper', story: 'We found a golden scale on the mountain pass.' },
  {
    days: 50,
    name: 'Kindred spirit',
    story: 'Even on a moonless night, we can always find each other.',
  },
]
export const scales = [
  { name: 'Jade', hue: 0, track: null, need: 0 },
  { name: 'Ember', hue: 193, track: 0, need: 3 },
  { name: 'Mist', hue: 45, track: 1, need: 3 },
  { name: 'Orchid', hue: 120, track: 2, need: 3 },
  { name: 'Honey', hue: 252, track: null, need: 20 },
]
export const canWear = (p, scale) =>
  (scale.track === null ? p.days : p.attributes[scale.track]) >= scale.need
export function companion(u, p) {
  const dateList = Object.keys(p.xpByDay).sort()
  const scale = scales.find((s) => s.hue === u.dragon?.hue)
  return {
    name: u.dragon?.name || 'Pip',
    form: Math.min(u.dragon?.form ?? formFor(p.days), formFor(p.days)),
    automatic: u.dragon?.form == null || u.dragon.form > formFor(p.days),
    hue: scale && canWear(p, scale) ? scale.hue : 0,
    favorite: u.workouts.find((w) => w.id === u.favorite)?.id || null,
    since: dateList[0],
    tier: bonds.findLastIndex((b) => b.days <= p.days),
  }
}
