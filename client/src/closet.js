import { colorOf, designOf, newColors } from './palette.js'
import { buildFor, trainingFocus } from './physique.js'
import { rooms } from './places.js'
import { earnedSkills, runway } from './identity.js'
import { fashionPieces, collectionsByLabel } from './fashion.js'

import { hasStreetRig } from './characters.js'
export { species, hasStreetRig } from './characters.js'
export const isSkater = hasStreetRig
export const starter = ['plaza', 'lime', 'flip', 'skate', 'deck']
export const streetLook = ['loft', 'apex', 'loose', 'peak', 'runner']
export const signatures = [
  { key: 'Nod', label: 'Salute' },
  { key: 'Scout', label: 'Lookout' },
  { key: 'Sidebeat', label: 'Sidebeat' },
]
export const flourishes = [
  { key: 'oath', label: 'Royal bow', top: 'knight', reaction: 'At your service.' },
  { key: 'bound', label: 'Moon spin', top: 'spacesuit', reaction: 'One small step!' },
  { key: 'tie', label: 'Sharp finish', top: 'dinner', reaction: 'Ready for the spotlight.' },
]
export const specialties = [
  {
    key: 'rally',
    label: 'Double flex',
    reaction: 'Both sides are my good side.',
    detail: 'A deeper turn on the second flex',
  },
  {
    key: 'stride',
    label: 'Finish line',
    reaction: 'Saved a kick for the finish!',
    detail: 'A higher leap through the finish',
  },
  {
    key: 'shuffle',
    label: 'Shuffle',
    reaction: 'Two steps, then we switch.',
    detail: 'A bigger arm swing on the beat',
  },
].map((s, track) => ({ ...s, track, days: 12 }))
export const masterMoves = [
  {
    key: 'press',
    label: 'Sky press',
    reaction: 'Straight up to the clouds.',
    detail: 'A stronger second press',
  },
  {
    key: 'relay',
    label: 'Relay drive',
    reaction: 'Your turn to take the lead!',
    detail: 'A higher final knee drive',
  },
  {
    key: 'crane',
    label: 'Crane balance',
    reaction: 'The trick is in the tail.',
    detail: 'A wider sweep on one leg',
  },
].map((s, track) => ({ ...s, track, days: 30 }))
export const evolvingMoves = [...specialties, ...masterMoves]
export function nextReward(track, days) {
  const gate = gates.findIndex((n) => n > days)
  const extra = evolvingMoves.find((m) => m.track === track && m.days > days)
  if (extra && (gate < 0 || extra.days < gates[gate])) return extra
  return gate < 0 ? null : { days: gates[gate], label: lines[track][gate] }
}
export const moves = [
  ...signatures.map((s, track) => ({ ...s, track, days: 3 })),
  ...flourishes.map((s, track) => ({ ...s, track, days: 7 })),
  ...evolvingMoves,
]
export function learned(attrs, workouts) {
  return moves
    .filter((s) => attrs[s.track] >= s.days)
    .concat(earnedSkills(workouts))
    .map((s) => s.key)
}
export const outfitMove = (gear) =>
  [...moves, ...runway].find((s) => s.top && gear.some((id) => designOf(id) === s.top))
export const tricks = ['flex', 'run', 'stretch']
export const trainingKits = [
  ['Heavy hitter', ['plaza', 'flip', 'deck', 'blaze', 'pit', 'ignition']],
  ['Slipstream', ['park', 'cap', 'aqua', 'pace', 'relay']],
  ['Afterglow', ['city', 'deck', 'flower', 'iris', 'orbit', 'prism']],
]
// These patterns fit the shared Blender armature. They are available
// immediately and do not change any existing workout or coin rewards.
export const featuredLooks = [
  ['Full court', ['loft', 'jersey', 'shorts', 'courts', 'bands']],
  ['Trail mix', ['loft', 'gilet', 'loose', 'hikers', 'bucket', 'pack']],
  ['Campus', ['loft', 'varsity', 'wide', 'sneaks', 'readers']],
]
export const costumeLooks = [
  ['Black Tie', ['loft', 'dinner', 'pleats', 'oxford']],
  ['Round Table', ['loft', 'knight', 'guards', 'sabatons', 'crown']],
  ['Orbit', ['loft', 'spacesuit', 'moonpants', 'moonboots', 'jetpack']],
]
const costumePieces = [
  ['dinner', 'Dinner jacket', 'shirt'],
  ['pleats', 'Pleated trousers', 'pants'],
  ['oxford', 'Oxfords', 'feet'],
  ['knight', 'Plate armor', 'shirt'],
  ['guards', 'Greaves', 'pants'],
  ['sabatons', 'Sabatons', 'feet'],
  ['crown', 'Circlet', 'hat'],
  ['spacesuit', 'Flight suit', 'shirt'],
  ['moonpants', 'Flight pants', 'pants'],
  ['moonboots', 'Moon boots', 'feet'],
  ['jetpack', 'Jetpack', 'back'],
  ['regalia', 'Regalia', 'shirt', 0, 0, 21],
  ['nebula', 'Nebula', 'shirt', 0, 1, 21],
  ['bordeaux', 'Bordeaux', 'shirt', 0, 2, 21],
]
const streetPieces = [
  ['jersey', 'No. 07 jersey', 'shirt'],
  ['gilet', 'Summit vest', 'shirt'],
  ['varsity', 'Letter jacket', 'shirt'],
  ['shorts', 'Hoop shorts', 'pants'],
  ['wide', 'Wide jeans', 'pants'],
  ['courts', 'Court highs', 'feet'],
  ['hikers', 'Trail boots', 'feet'],
  ['bands', 'Wristbands', 'wrists'],
  ['bucket', 'Bucket hat', 'hat'],
  ['pack', 'Daypack', 'back'],
  ['readers', 'Round frames', 'eyes'],
]
export const collections = [
  ['Kickflip', starter],
  ['Track team', ['park', 'turq', 'band', 'sneaks']],
  ['Beach break', ['beach', 'shades', 'berry', 'jam', 'bubbles']],
  ['Night run', ['snow', 'track', 'phones', 'sneaks', 'glitter', 'dusk']],
  ['Rodeo', ['court', 'west', 'lilac', 'jam', 'sunrays', 'hearts']],
  ['Off duty', ['plaza', 'deck', 'flip', 'hood', 'denim', 'gum']],
  ...trainingKits,
  ['Switchback', streetLook],
  ['Evergreen', ['loft', 'hood', 'peak', 'loose', 'runner', 'alpine']],
  ['Night shift', ['city', 'turq', 'denim', 'sneaks', 'phones', 'orchid']],
  ...featuredLooks,
  ...costumeLooks,
  ...collectionsByLabel,
]
export const sections = ['Sets', 'Outfits', 'Extras', 'Places', 'Effects']
export const goods = [
  ['loft', 'Photo studio', 'place'],
  ...Object.entries(rooms).map(([id, room]) => [id, room.name, 'place']),
  ...streetPieces,
  ...costumePieces,
  ...fashionPieces,
  ['apex', 'Apex shell', 'shirt'],
  ['loose', 'Stack cargos', 'pants'],
  ['runner', 'Summit 90', 'feet'],
  ['peak', 'Ridge cap', 'hat'],
  ['alpine', 'Pine', 'dye'],
  ['orchid', 'Orchid', 'dye'],
  ['cobalt', 'Cobalt', 'dye'],
  ['lime', 'Speed zip', 'shirt'],
  ['flip', 'Snapback', 'hat'],
  ['skate', 'High tops', 'feet'],
  ['deck', 'Skateboard', 'ride'],
  ['city', 'Skate park', 'place'],
  ['plaza', 'Arcade plaza', 'place'],
  ['turq', 'Bolt tee', 'shirt'],
  ['berry', 'Berry tee', 'shirt', 20],
  ['track', 'Race jersey', 'shirt', 45],
  ['lilac', 'Lilac tee', 'shirt', 20],
  ['sneaks', 'Cloud kicks', 'feet'],
  ['jam', 'Jam kicks', 'feet', 20],
  ['hood', 'Sun hoodie', 'shirt'],
  ['denim', 'Taper jeans', 'pants'],
  ['gum', 'Gum soles', 'feet'],
  ['cargo', 'Trail cargos', 'pants', 35],
  ['knit', 'Beanie', 'hat', 25],
  ['blaze', 'Blaze boots', 'feet', 0, 0, 5],
  ['aqua', 'Aqua runners', 'feet', 0, 1, 5],
  ['iris', 'Iris kicks', 'feet', 0, 2, 5],
  ['pit', 'Pit cargos', 'pants', 0, 0, 10],
  ['pace', 'Pace tights', 'pants', 0, 1, 10],
  ['orbit', 'Orbit pants', 'pants', 0, 2, 10],
  ['ignition', 'Moto jacket', 'shirt', 0, 0, 14],
  ['relay', 'Relay zip', 'shirt', 0, 1, 14],
  ['prism', 'Prism puffer', 'shirt', 0, 2, 14],
  ['band', 'Sun band', 'hat'],
  ['west', 'Ranch hat', 'hat', 45],
  ['cap', 'Club visor', 'hat', 0, 1, 7],
  ['flower', 'Bloom crown', 'hat', 0, 2, 7],
  ['phones', 'Headphones', 'ears', 40],
  ['shades', 'Sunnies', 'eyes', 25],
  ['wings', 'Rocket wings', 'back', 0, 0, 7],
  ['halo', 'Halo', 'halo', 60],
  ['park', 'Run club', 'place'],
  ['beach', 'Boardwalk', 'place', 40],
  ['court', 'Sunset court', 'place', 60],
  ['snow', 'Snow day', 'place', 80],
  ['sunrays', 'Golden hour', 'sky', 15],
  ['dusk', 'Blue hour', 'sky', 20],
  ['hearts', 'Love notes', 'fx', 15],
  ['bubbles', 'Bubbles', 'fx', 20],
  ['glitter', 'Fireflies', 'fx', 30],
  ['stars', 'Victory stars', 'fx', 0, 0, 3],
  ['flurry', 'Snow flurry', 'fx', 0, 1, 3],
  ['petals', 'Pink petals', 'fx', 0, 2, 3],
].map(([id, name, slot, price = 0, track, need]) => ({
  id,
  name,
  slot,
  price,
  track,
  need,
  section:
    slot === 'dye'
      ? 6
      : ['shirt', 'pants', 'feet'].includes(slot)
        ? 1
        : slot === 'fx'
          ? 4
          : ['place', 'sky'].includes(slot)
            ? 3
            : 2,
}))
const byId = new Map(goods.map((g) => [g.id, g]))
for (const item of goods) {
  const c = colorOf(item.id)
  if (c && c.base !== item.id) item.name = byId.get(c.base).name + ' · ' + c.label
}
// A training milestone grants the design with its included color choices once.
export const rewards = goods.filter((g) => g.need)
for (const variant of newColors) {
  const parent = byId.get(variant.base)
  const item = {
    ...parent,
    id: variant.id,
    name: parent.name + ' · ' + variant.label,
    price: variant.price,
  }
  goods.push(item)
  byId.set(item.id, item)
}
// One tile per physical cut. Variant IDs remain valid for old looks, prices
// and training unlocks and appear under the parent in the color picker.
export const designs = goods.filter((g) => g.id === designOf(g.id) && g.slot !== 'dye')
export const good = (id) => byId.get(id)
export const itemLabel = (id) => good(id).name
// The shop, workout recap and growth timeline use the same unlock schedule.
export const gates = [1, ...new Set(rewards.map((g) => g.need))].sort((a, b) => a - b)
export const lines = ['Power pose', 'Quick feet', 'Stretch'].map((move, track) =>
  gates.map((day) =>
    day === 1 ? move : rewards.find((g) => g.track === track && g.need === day).name,
  ),
)
export function owned(g, closet, attrs) {
  return g.need ? attrs[g.track] >= g.need : !g.price || closet.includes(g.id)
}
export const cost = (gear, closet) =>
  goods.reduce((n, g) => n + (gear.includes(g.id) && !closet.includes(g.id) ? g.price : 0), 0)
export function compatible(gear) {
  const slots = gear.map((id) => good(id)?.slot).filter((slot) => slot !== 'fx')
  return (
    !slots.includes(undefined) &&
    slots.includes('place') &&
    new Set(gear).size === gear.length &&
    new Set(slots).size === slots.length
  )
}
export function mix(gear, ids) {
  const slots = ids.map((id) => good(id).slot).filter((slot) => slot !== 'fx')
  return [...gear.filter((id) => !slots.includes(good(id).slot) && !ids.includes(id)), ...ids]
}
export function toggle(gear, id) {
  const g = good(id)
  return gear.includes(id) && g.slot !== 'place' ? gear.filter((i) => i !== id) : mix(gear, [id])
}
export function palProfile(u, p) {
  const pal = u.pal || {}
  return {
    body: buildFor(pal.build || 'auto', p.attributes, trainingFocus(u.workouts)),
    finish: pal.finish || (pal.gear ? 'pixel' : 'lowpoly'),
    ...(learned(p.attributes, u.workouts).includes(pal.idle) ? { idle: pal.idle } : {}),
    name: pal.name || 'Riff',
    ...(pal.faces?.[pal.kind] ? { features: pal.faces[pal.kind] } : {}),
    // Retired species keep their name, purchases and outfit in an editable street rig.
    kind: hasStreetRig(pal.kind) ? pal.kind : 'raccoon',
    gear: (pal.gear || streetLook).filter((id) => owned(good(id), pal.closet || [], p.attributes)),
  }
}
export function snacks(u, p) {
  const dates = Object.keys(p.xpByDay)
  const used = (u.pal?.treats || []).filter((d) => dates.includes(d))
  return { left: dates.length - used.length, shared: used.length }
}

export const builds = {
  auto: 'Training',
  balanced: 'Classic',
  slim: 'Slim',
  power: 'Power',
  agile: 'Agile',
}
export { buildFor }
