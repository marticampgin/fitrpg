import { extensions } from './characters.js'
import { fashion, localDyes } from './fashion.js'

// A design selects a mesh. A swatch selects only its local material slots.
// Existing purchase and achievement IDs double as color IDs in old saves.
const pine = ['Pine', '#186763', '#77c1a8', '#163c47']
const orchid = ['Orchid', '#754c97', '#f6a78b', '#412d54']
const cobalt = ['Cobalt', '#3b55a1', '#9cced5', '#212e57']
const cream = ['Oat', '#f4dfbb', '#ffedca', '#b48c68']
const rose = ['Guava', '#e95768', '#ffb28e', '#852645']
const midnight = ['Midnight', '#343450', '#868ca5', '#1d1b32']
const ocean = ['Lagoon', '#198387', '#58d8ba', '#154453']
const poppy = ['Poppy', '#dd3344', '#ffb154', '#7f1c3e']

const swatches = {}
const choices = new Map()
const legacy = { alpine: pine, orchid, cobalt }
function design(base, original, others, tinted = false) {
  const versions = [[base, original], ...others]
  if (tinted)
    for (const [id, palette] of Object.entries(legacy)) versions.push([base + '_' + id, palette])
  for (const [id, [label, primary, accent, shadow], price = 0] of versions) {
    const color = { id, base, label, primary, accent, shadow, price }
    choices.set(id, color)
    ;(swatches[base] ??= []).push(color)
  }
}

design(
  'apex',
  ['Citrus', '#ef7725', '#ffa945', '#b64b1e'],
  [
    ['lime', ['Forest', '#14664f', '#ede0bb', '#0c413b']],
    ['ignition', ['Ignition', '#d7263d', '#232130', '#8f1936']],
    ['relay', ['Relay', '#107f99', '#60dddc', '#124772']],
    ['prism', ['Prism', '#8c57c3', '#ffc1c8', '#563881']],
    ['apex_oat', cream, 20],
  ],
  true,
)
design(
  'turq',
  ['Turquoise', '#0faaa4', '#4addb7', '#096975'],
  [
    ['berry', ['Berry', '#d13d73', '#ec6592', '#972454']],
    ['lilac', ['Lilac', '#a285e5', '#d7c6f3', '#663595']],
    ['track', ['Race blue', '#4345b4', '#d8ccff', '#272487']],
  ],
  true,
)
design('jersey', ['Scarlet', '#db2845', '#ffbc68', '#8e183f'], [['jersey_night', midnight, 15]], true)
design('hood', ['Honey', '#c98b45', '#ffb920', '#976134'], [['hood_rose', rose, 20]], true)
design('varsity', ['Campus', '#534398', '#ffd571', '#271e49'], [['varsity_red', poppy, 25]], true)
design('gilet', ['Amber', '#f09527', '#ffd277', '#903f1e'], [['gilet_oat', cream, 25]], true)
design(
  'loose',
  ['Graphite', '#322d3b', '#4b4250', '#1b1a26'],
  [
    ['cargo', ['Trail olive', '#585737', '#92905c', '#36351e']],
    ['pit', ['Pit crew', '#402238', '#a32843', '#2e1726']],
    ['loose_sand', ['Sand', '#b69266', '#d3ac75', '#694333'], 20],
  ],
)
design(
  'denim',
  ['Indigo', '#345384', '#5381b2', '#233450'],
  [
    ['pace', ['Pace', '#152e4e', '#34bdbb', '#12172d']],
    ['orbit', ['Orbit', '#623977', '#bc6aa6', '#362246']],
    ['denim_night', midnight, 15],
  ],
)
design(
  'wide',
  ['Stonewash', '#47658b', '#8fa6c3', '#233450'],
  [
    ['wide_night', midnight],
    ['wide_pine', pine, 20],
  ],
)
design(
  'shorts',
  ['Scarlet', '#d62945', '#ffeacf', '#781e38'],
  [
    ['shorts_night', midnight],
    ['shorts_ocean', ocean, 15],
    ['shorts_cobalt', cobalt, 15],
  ],
)
design(
  'runner',
  ['Ember', '#f58228', '#53444b', '#1b1a26'],
  [
    ['skate', ['Punch', '#d72c5b', '#ab1348', '#1b1a26']],
    ['gum', ['Gum', '#d37c29', '#decbb5', '#804828']],
    ['sneaks', ['Cloud', '#99cdf0', '#decbb5', '#537291']],
    ['jam', ['Jam', '#ff5973', '#6d3959', '#35182c']],
    ['blaze', ['Blaze', '#ff4139', '#932c36', '#3c1a25']],
    ['aqua', ['Aqua', '#19c0ba', '#303c55', '#162433']],
    ['iris', ['Iris', '#a95af1', '#5e3a9d', '#2d2149']],
  ],
  true,
)
design(
  'courts',
  ['Scarlet', '#d62945', '#f8e4bf', '#781e38'],
  [
    ['courts_cobalt', cobalt],
    ['courts_ocean', ocean, 20],
    ['courts_night', midnight, 20],
  ],
)
design(
  'hikers',
  ['Wheat', '#c39b67', '#ef942c', '#90502d'],
  [
    ['hikers_pine', pine],
    ['hikers_rose', rose, 25],
    ['hikers_night', midnight, 25],
  ],
)
design(
  'peak',
  ['Asphalt', '#272638', '#ed7020', '#191725'],
  [
    ['peak_oat', cream, 15],
    ['peak_red', poppy, 15],
  ],
  true,
)
design(
  'flip',
  ['Lemon', '#ffd329', '#ffc028', '#614120'],
  [
    ['flip_rose', rose],
    ['flip_night', midnight, 15],
  ],
)
design(
  'bucket',
  ['Moss', '#58643e', '#c39b67', '#293e35'],
  [
    ['bucket_rose', rose],
    ['bucket_night', midnight, 15],
  ],
)
design(
  'bands',
  ['Scarlet', '#d62945', '#f8e4bf', '#272638'],
  [
    ['bands_ocean', ocean],
    ['bands_cobalt', cobalt, 10],
  ],
)
design(
  'pack',
  ['Lagoon', '#176d7a', '#36afad', '#293e35'],
  [
    ['pack_red', poppy, 25],
    ['pack_orchid', orchid, 25],
  ],
)
design(
  'readers',
  ['Gold', '#ffc058', '#90502d', '#573637'],
  [
    ['readers_silver', ['Silver', '#bbbcd5', '#49587c', '#293448']],
    ['readers_onyx', ['Onyx', '#302435', '#b68b65', '#231922'], 15],
  ],
)

design(
  'knit',
  ['Scarlet', '#d62945', '#f8e4bf', '#781e38'],
  [
    ['knit_oat', cream, 25],
    ['knit_pine', pine, 25],
  ],
)
design(
  'west',
  ['Rawhide', '#c39b67', '#ef942c', '#90502d'],
  [
    ['west_night', midnight, 45],
    ['west_rose', rose, 45],
  ],
)
design(
  'cap',
  ['Royal', '#3469cb', '#fff1d2', '#233450'],
  [
    ['cap_rose', rose],
    ['cap_pine', pine],
  ],
)
design(
  'band',
  ['Saffron', '#ef942c', '#fff1d2', '#ffbc59'],
  [
    ['band_ocean', ocean],
    ['band_rose', rose, 10],
  ],
)
design(
  'flower',
  ['Apricot', '#ef9478', '#fff1d2', '#ef942c'],
  [
    ['flower_orchid', orchid],
    ['flower_rose', rose],
  ],
)
design(
  'shades',
  ['Smoke', '#343040', '#8fa6c3', '#191725'],
  [
    ['shades_oat', cream, 25],
    ['shades_ocean', ocean, 25],
  ],
)
design(
  'phones',
  ['Citrus', '#177a80', '#ed7020', '#191725'],
  [
    ['phones_orchid', orchid, 40],
    ['phones_oat', cream, 40],
  ],
)
design(
  'wings',
  ['Ivory', '#fff1d2', '#ed7020', '#413949'],
  [
    ['wings_cobalt', cobalt],
    ['wings_orchid', orchid],
  ],
)
design(
  'halo',
  ['Sunlight', '#ffd353', '#ffef91', '#e07828'],
  [
    ['halo_ice', ['Glacier', '#7bfcff', '#bcffff', '#386ba6'], 60],
    ['halo_pink', ['Candy', '#ff80c6', '#ffc6de', '#fa6296'], 60],
  ],
)
design(
  'deck',
  ['Voltage', '#ff2a66', '#ffc711', '#231526'],
  [
    ['deck_ocean', ocean, 20],
    ['deck_orchid', orchid, 20],
  ],
)

// Each costume breaks into independent wardrobe pieces. Special finishes
// without an underscore have a training requirement in the catalog.
const ivory = ['Ivory', '#f4e4cc', '#b4a694', '#9d8c86']
const claret = ['Bordeaux', '#68213f', '#a45468', '#401627']
design(
  'dinner',
  ['Midnight', '#27263a', '#544c66', '#151424'],
  [
    ['dinner_ivory', ivory],
    ['dinner_pine', ['Pine', '#1e584e', '#4d7b6e', '#113736'], 30],
    ['bordeaux', claret],
  ],
)
design(
  'pleats',
  ['Midnight', '#282735', '#373341', '#171626'],
  [
    ['pleats_ivory', ivory],
    ['pleats_claret', claret, 15],
  ],
)
design(
  'oxford',
  ['Patent', '#201e2b', '#423c49', '#161522'],
  [
    ['oxford_chestnut', ['Chestnut', '#82442d', '#a97256', '#48252a']],
    ['oxford_spats', ['Spats', '#edd4ad', '#fff1cf', '#241e28'], 20],
  ],
)
const silver = ['Steel', '#acbfd5', '#e9a546', '#b42b4a']
const obsidian = ['Obsidian', '#403958', '#a8e8ed', '#376887']
const regalia = ['Regalia', '#e1a553', '#ffe4a3', '#762945']
for (const part of ['knight', 'guards', 'sabatons', 'crown']) {
  design(part, silver, [
    [part + '_obsidian', obsidian],
    [part === 'knight' ? 'regalia' : part + '_royal', regalia, part === 'knight' ? 0 : 25],
  ])
}
const lunar = ['Lunar', '#f0ead4', '#f56834', '#357985']
const probe = ['Probe', '#e56024', '#ffe5ae', '#344267']
const nebula = ['Nebula', '#633f9f', '#fd7fa6', '#20b0be']
for (const part of ['spacesuit', 'moonpants', 'moonboots', 'jetpack']) {
  design(part, lunar, [
    [part + '_probe', probe],
    [part === 'spacesuit' ? 'nebula' : part + '_violet', nebula, part === 'spacesuit' ? 0 : 20],
  ])
}

for (const [id, piece] of Object.entries(fashion)) {
  design(
    id,
    piece.colors[0],
    piece.colors.slice(1).map((swatch, i) => [id + '_v' + (i + 1), swatch, swatch[4] || 0]),
  )
}

export const colorOf = (id) => choices.get(id)
export const designOf = (id) => colorOf(id)?.base ?? id
export const colorsFor = (id) => swatches[designOf(id)] || []
// Keep these choices out of the design grid. Each one occupies its parent
// garment's slot, so the existing server validators and look saves still apply.
export const newColors = [...choices.values()].filter((c) => c.id.includes('_'))

// Old full-outfit dyes covered the shell, matching brim and Summit 90.
// Materialize them into independent editable colors without touching storage.
export function separateColors(gear) {
  const dye = gear.find((id) => Object.hasOwn(legacy, id))
  if (!dye) return gear
  return gear
    .filter((id) => id !== dye)
    .map((id) => {
      const key = designOf(id) + '_' + dye
      return choices.has(key) && (designOf(id) !== 'runner' || id === 'runner') ? key : id
    })
}

export function paintFor(gear) {
  const paints = {}
  for (const id of gear) {
    const color = colorOf(id)
    if (!color) continue
    const { base, primary, accent, shadow } = color
    const cloth = { Shell: primary, Sun: accent, Fold: shadow }
    if (fashion[base]) {
      const piece = fashion[base]
      for (const mesh of piece.meshes) paints[mesh] = localDyes(piece, color)
      continue
    }
    switch (base) {
      case 'dinner':
        paints.Dinner = paints.DinnerArms = {
          Barathea: primary,
          Selvedge: accent,
          Noir: shadow,
          ...(id === 'bordeaux' && {
            Lapel: '#17141f',
            Silk: '#453141',
            Cherry: '#ffc561',
            Claret: '#ba7531',
          }),
          ...(id === 'dinner_pine' && {
            Lapel: '#102427',
            Silk: '#244945',
            Claret: '#b99468',
            Cherry: '#f9e3bf',
          }),
          ...(id === 'dinner_ivory' && {
            Lapel: '#211e2b',
            Silk: '#423546',
            Claret: '#9a173a',
            Cherry: '#d3223d',
          }),
        }
        break
      case 'pleats':
        paints.Pleats = { Wool: primary, SeamLight: accent, Stripes: shadow }
        break
      case 'oxford':
        paints.Oxford = { ShoeVamp: primary, Lustre: accent, Patent: shadow }
        break
      case 'knight':
      case 'guards':
      case 'sabatons':
      case 'crown':
        for (const mesh of extensions.knight[base])
          paints[mesh] = {
            KnightSteel: primary,
            KnightGold: accent,
            KnightGarnet: shadow,
            ...(id.endsWith('obsidian') && { KnightGlint: '#e8feff' }),
            ...(id === 'crown_royal' && { KnightGarnet: '#6b2e99', KnightSteel: '#6b2e99' }),
            ...(id !== base && {
              KnightSilver: accent,
              KnightSlate: id.endsWith('obsidian') ? '#272440' : '#8f5030',
            }),
          }
        break
      case 'spacesuit':
      case 'moonpants':
      case 'moonboots':
      case 'jetpack':
        for (const mesh of extensions.orbit[base])
          paints[mesh] = {
            OrbitPorcelain: primary,
            OrbitFlare: accent,
            OrbitMarine: shadow,
            ...(id !== base && { OrbitFog: shadow }),
          }
        break
      case 'apex':
        paints.Windbreaker = cloth
        paints.Sleeves = id === 'relay' ? { ...cloth, Shell: '#21bdc3' } : cloth
        break
      case 'hood':
        paints.Hood = paints.Sleeves = cloth
        break
      case 'turq':
        paints.Shirt = cloth
        break
      case 'jersey':
        paints.Jersey = cloth
        break
      case 'gilet':
        paints.Gilet = cloth
        break
      case 'varsity':
        paints.Varsity = paints.VarsityArms = cloth
        break
      case 'loose':
      case 'denim':
        paints.Cargos =
          paints.Pockets =
          paints.Taper =
            { Twill: primary, Flap: accent, Contrast: shadow }
        break
      case 'wide':
        paints.Wide = { Wash: primary, Seam: accent, Raw: shadow }
        break
      case 'shorts':
        paints.Shorts = { Scarlet: primary, Wine: shadow, Canvas: accent }
        break
      case 'courts':
        paints.Courts = { Scarlet: primary, Wine: shadow }
        break
      case 'runner':
        paints.Runners = { Shoe: primary, Mesh: accent, Contrast: shadow }
        if (id === 'gum' || id === 'sneaks')
          Object.assign(paints.Runners, { Sole: '#fff0cd', Welt: '#ab7253' })
        break
      case 'hikers':
        paints.Hikers = { Khaki: primary, Leather: shadow, Ochre: accent }
        break
      case 'knit':
        paints.Knit = { Scarlet: primary, Canvas: accent, Wine: shadow }
        break
      case 'west':
        paints.Ranch = { Khaki: primary, Ochre: accent, Leather: shadow }
        break
      case 'cap':
        paints.Club = { Wash: primary, Tape: accent, Raw: shadow }
        break
      case 'band':
        paints.Sunband = { Ochre: primary, Tape: accent, Badge: shadow }
        break
      case 'flower':
        paints.Bloom = { Peach: primary, Tape: accent, Ochre: shadow }
        break
      case 'shades':
        paints.Sunwear = { Carbon: primary, Night: primary, Brass: accent, Tar: shadow }
        break
      case 'phones':
        paints.Headset = { Petrol: primary, Shell: accent, Tar: shadow }
        paints.Band = { Petrol: primary, Carbon: shadow }
        break
      case 'wings':
        paints.Flight = {
          Tape: primary,
          Sole: id === 'wings' ? '#f0dbca' : accent,
          Slate: shadow,
          Shell: accent,
        }
        break
      case 'peak':
        paints.Peak = {
          Night: primary,
          Shell: accent,
          Sun: accent,
          Fold: id === 'peak' ? '#b84a19' : shadow,
        }
        break
      case 'flip':
        paints.Snap = { Night: primary, Shell: accent, Fold: shadow }
        break
      case 'bucket':
        paints.Bucket = { Moss: primary, Fir: shadow, Khaki: accent }
        break
      case 'bands':
        paints.Sweatbands = { Scarlet: primary, Night: shadow }
        break
      case 'pack':
        paints.Daypack = { Pond: primary, Lagoon: accent, Fir: shadow }
        break
      case 'readers':
        paints.Readers = { Brass: primary, Leather: accent }
        break
    }
  }
  return paints
}
