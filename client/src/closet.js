export const species = {
  raccoon: 'Raccoon',
  tiger: 'Tiger',
  wolf: 'Arctic wolf',
  cat: 'Tuxedo cat',
  bones: 'Skelly',
  shark: 'Shark',
  frog: 'Frog',
  panda: 'Red panda',
  bunny: 'Bunny',
  pup: 'Puppy',
  ghost: 'Spook',
}
export const hasStreetRig = (kind) => kind === 'raccoon' || kind === 'cat'
export const isSkater = (kind) => ['raccoon', 'tiger', 'wolf', 'cat'].includes(kind)
export const starter = ['plaza', 'lime', 'flip', 'skate', 'deck']
export const streetLook = ['loft', 'apex', 'loose', 'peak', 'runner']
export const signatures = [
  { key: 'Nod', label: 'Salute' },
  { key: 'Scout', label: 'Lookout' },
  { key: 'Sidebeat', label: 'Sidebeat' },
]
export function learned(attrs) {
  return signatures.filter((_, i) => attrs[i] >= 3).map((s) => s.key)
}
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
  ['readers', 'Gold frames', 'eyes'],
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
]
export const sections = ['Sets', 'Outfits', 'Extras', 'Places', 'Effects']
export const goods = [
  ['loft', 'Photo studio', 'place'],
  ...streetPieces,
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
  ['denim', 'Blue jeans', 'pants'],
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
  ['cap', 'Club cap', 'hat', 0, 1, 7],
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
  streetOnly: streetPieces.some(([item]) => id === item),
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
// The shop, workout recap and growth timeline use the same unlock schedule.
export const gates = [1, ...new Set(goods.filter((g) => g.need).map((g) => g.need))].sort(
  (a, b) => a - b,
)
export const lines = ['Power pose', 'Quick feet', 'Stretch'].map((move, track) =>
  gates.map((day) => (day === 1 ? move : goods.find((g) => g.track === track && g.need === day).name)),
)
export const good = (id) => goods.find((g) => g.id === id)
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
export function palProfile(u, p, mood) {
  const pal = u.pal || {}
  return {
    body: buildFor(pal.build || 'auto', mood),
    finish: pal.finish || (pal.gear ? 'pixel' : 'lowpoly'),
    ...(learned(p.attributes).includes(pal.idle) ? { idle: pal.idle } : {}),
    name: pal.name || 'Riff',
    kind: pal.kind || 'raccoon',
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
export function buildFor(build, mood) {
  if (build !== 'auto') return { form: build, amount: 1 }
  const form = ['power', 'slim', 'agile'][mood.index] || 'balanced'
  // A single day gives a hint of the new shape. Six days bring out the full silhouette.
  return { form, amount: form === 'balanced' ? 1 : Math.min(1, 0.17 + mood.high * 0.14) }
}
