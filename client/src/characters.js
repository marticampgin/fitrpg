import { fashionLayers } from './fashion.js'

// The base GLB carries the two original heads. Additional species use one
// small skin file each. Every mesh keeps its own face and tail topology.
export const characters = {
  raccoon: { label: 'Raccoon', builtIn: true, head: 'Head', mouth: 'Smile', lids: 'Lids' },
  cat: {
    label: 'Tuxedo cat',
    builtIn: true,
    head: 'Tux',
    mouth: 'Grin',
    lids: 'FelineLids',
    fur: ['#242235', '#f2dcc2', '#d8bbaf', '#ffebd4'],
    foot: ['#e1ba9e', '#bb7368'],
  },
  fox: {
    label: 'Fox',
    head: 'Fox',
    attention: 8.7,
    wag: 2.57,
    fur: ['#9c3821', '#37232e', '#251e2a', '#ffe6c4'],
    rise: 0.082,
    zoom: 0.984,
  },
  wolf: {
    label: 'Wolf',
    head: 'Wolf',
    attention: 11.2,
    wag: 1.75,
    fur: ['#727f92', '#424a62', '#293046', '#fff0d6'],
    rise: 0.072,
    zoom: 0.975,
  },
  dog: {
    label: 'Dog',
    head: 'Dog',
    wag: 6.14,
    sway: 0.85,
    fur: ['#ca7835', '#edaa58', '#f4be72', '#fff0c8'],
    rise: 0.04,
  },
  shark: {
    label: 'Shark',
    head: 'Shark',
    wag: 2.73,
    sway: 0.82,
    fur: ['#426b93', '#365474', '#253853', '#e2efef'],
    rise: 0.06,
    zoom: 0.95,
  },
  turtle: {
    label: 'Turtle',
    head: 'Turtle',
    attention: 13.6,
    wag: 1.28,
    fur: ['#518160', '#35715c', '#284947', '#f2cf85'],
  },
  monkey: {
    label: 'Monkey',
    head: 'Monkey',
    attention: 8.1,
    wag: 2.91,
    fur: ['#613634', '#e59869', '#af5e42', '#ffd8a1'],
    rise: 0.04,
  },
}
export const species = Object.fromEntries(Object.entries(characters).map(([id, c]) => [id, c.label]))
export const hasStreetRig = (kind) => Object.hasOwn(characters, kind)

// Items in an outfit can come from different files. The visibility table is
// independent of the order in which the user picked or recolored the pieces.
export const extensions = {
  ...fashionLayers,
  dinner: { dinner: ['Dinner', 'DinnerArms'], pleats: ['Pleats'], oxford: ['Oxford'] },
  knight: {
    knight: ['Knight', 'KnightArms'],
    guards: ['KnightLegs'],
    sabatons: ['KnightBoots'],
    crown: ['KnightCrown'],
  },
  orbit: {
    spacesuit: ['Orbit', 'OrbitArms'],
    moonpants: ['OrbitLegs'],
    moonboots: ['OrbitBoots'],
    jetpack: ['OrbitPack'],
  },
}
export const skinByDesign = new Map(
  Object.entries(extensions).flatMap(([file, map]) => Object.keys(map).map((id) => [id, file])),
)
export function skinsFor(kind, designs) {
  const result = new Set()
  if (hasStreetRig(kind) && !characters[kind].builtIn) result.add(kind)
  for (const id of designs) {
    const skin = skinByDesign.get(id)
    if (skin) result.add(skin)
  }
  return [...result].sort()
}
