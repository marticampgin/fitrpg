// Shared by the wardrobe and the save validator. Defaults keep the colors
// painted into each GLB. The same choice on different species keeps their
// distinctive masks, ear lining, tail tips and eye whites.
export const coats = {
  original: ['Original'],
  cinder: ['Cinder', '#272437', '#443a51', '#72647b', '#aa94a0', '#fff0d7'],
  ginger: ['Ginger', '#402331', '#783833', '#c45c31', '#ec9650', '#ffe2ad'],
  frost: ['Frost', '#293246', '#465470', '#859bb8', '#c0d8e6', '#fff9ec'],
  lilac: ['Lilac', '#392343', '#684076', '#9765a7', '#d395c4', '#ffdfd6'],
  tide: ['Tide', '#132c3b', '#1d4b5a', '#327882', '#72bfb0', '#fff1ce'],
}
export const eyes = {
  original: ['Natural'],
  honey: ['Honey', '#d78029', '#ffce64'],
  pool: ['Ice', '#3c9fce', '#9ce9fb'],
  leaf: ['Jade', '#34aa87', '#a0ebb6'],
  plum: ['Violet', '#9868cf', '#efb3ff'],
  ember: ['Ember', '#cf4642', '#ff9965'],
}
export const patterns = { plain: 'Plain', blaze: 'Blaze', band: 'Bandit', tiger: 'Stripes' }
export const marks = { plain: 'None', freckles: 'Freckles', scar: 'Scar', flash: 'Bolt' }
export const featureOptions = { coat: coats, eyes, pattern: patterns, mark: marks }
export const natural = { coat: 'original', eyes: 'original', pattern: 'plain', mark: 'plain' }
export function validFeatures(value) {
  return (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length === Object.keys(featureOptions).length &&
    Object.entries(featureOptions).every(
      ([key, options]) => typeof value[key] === 'string' && Object.hasOwn(options, value[key]),
    )
  )
}
