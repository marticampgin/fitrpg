// Each piece has a separate paint binding. Shared swatch names make it
// possible to match a kit without linking later edits to another slot.
const lacquer = [
  ['Nightfall', '#333056', '#ff3c67', '#19172f'],
  ['Koi', '#f0d7b4', '#e13542', '#422431'],
  ['Jade', '#106058', '#97ffac', '#102845', 25],
]
const signal = [
  ['Voltage', '#513881', '#c4ff46', '#1d1834'],
  ['Ultraviolet', '#262d58', '#67ffed', '#0d192e'],
  ['Heatwave', '#c02e6d', '#ffce6b', '#4b163b', 25],
]
const podium = [
  ['Rosso', '#dc3440', '#ffe8c5', '#282840'],
  ['Seaside', '#468caa', '#ffba5e', '#142d4b'],
  ['Fern', '#155448', '#f4e1b4', '#102934', 20],
]
const corona = [
  ['Eclipse', '#18687b', '#ffbe3e', '#102941'],
  ['Starlight', '#5a4694', '#9dfff9', '#271f4e'],
  ['Dawn', '#e6553b', '#ffe9b1', '#523353', 25],
]
const mantle = [
  ['Eclipse', '#ef6336', '#ffbe3e', '#af2f40'],
  ['Starlight', '#3e70b0', '#9dfff9', '#322357'],
  ['Dawn', '#633c75', '#ffe9b1', '#391f48', 25],
]

function piece(name, slot, mesh, group, colors) {
  const top = slot === 'shirt'
  return {
    name,
    slot,
    meshes: top ? [mesh, mesh + 'Arms'] : [mesh],
    materials: ['Cloth', 'Trim', 'Dark'].map((suffix) => group + suffix),
    colors,
    ...(top && { sleeves: true, pockets: false }),
  }
}

export const pieces = {
  ronin: piece('Ronin wrap', 'shirt', 'Ronin', 'Ronin', lacquer),
  hakama: piece('Hakama', 'pants', 'Hakama', 'Ronin', lacquer),
  kasa: piece('Kasa', 'hat', 'Kasa', 'Ronin', lacquer),
  cyber: piece('Signal jacket', 'shirt', 'Cyber', 'Cyber', signal),
  circuits: piece('Circuit pants', 'pants', 'Circuits', 'Cyber', signal),
  optics: piece('Scan lens', 'eyes', 'Optics', 'Cyber', signal),
  racer: piece('Podium jacket', 'shirt', 'Racer', 'Racer', podium),
  racelegs: piece('Pit leathers', 'pants', 'RaceLegs', 'Racer', podium),
  pitlid: piece('Track helmet', 'hat', 'PitLid', 'Racer', podium),
  helios: piece('Helios suit', 'shirt', 'Helios', 'Helios', corona),
  solarlegs: piece('Solar tights', 'pants', 'SolarLegs', 'Helios', corona),
  flareboots: piece('Flare boots', 'feet', 'FlareBoots', 'Helios', corona),
  sunveil: piece('Sunveil cape', 'back', 'Sunveil', 'Sunveil', mantle),
}

export const looks = [
  ['Neon Ronin', ['loft', 'ronin', 'hakama', 'oxford', 'kasa']],
  ['Cyberpunk', ['loft', 'cyber', 'circuits', 'sneaks', 'optics']],
  ['Retro Racer', ['loft', 'racer', 'racelegs', 'courts', 'pitlid']],
  ['Superhero', ['loft', 'helios', 'solarlegs', 'flareboots', 'sunveil']],
]
