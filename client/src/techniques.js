import { appearance } from './evolution.js'
export const scenes = { auto: 'Auto', morning: 'Morning', glade: 'Sunset', moon: 'Night' }
export const lightAt = (scene, hour) =>
  scene === 'auto' ? (hour < 6 || hour >= 21 ? 'moon' : hour >= 16 ? 'glade' : 'morning') : scene
export const techniques = [
  {
    id: 'flare',
    name: 'Sunblade',
    spirit: 'Phoenix',
    icon: 'sword',
    description: 'Raise your blade in a burst of golden sparks.',
  },
  {
    id: 'gale',
    name: 'Sky leap',
    spirit: 'Frost falcon',
    icon: 'boot',
    description: 'Ride a gust above the treetops.',
  },
  {
    id: 'veil',
    name: 'Lotus veil',
    spirit: 'Lotus bloom',
    icon: 'lotus',
    description: 'Rest in a swirl of luminous petals.',
  },
]
export function signature(u, p) {
  if (u.signature != null && p.attributes[u.signature]) return u.signature
  const look = appearance(p, u.look)
  return look.rank ? look.track : p.days ? p.attributes.indexOf(Math.max(...p.attributes)) : null
}
