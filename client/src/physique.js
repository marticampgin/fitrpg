// One credit per discipline per local training day, from progression(). Two
// smooth curves show an early response and leave room for years of change.
// Neither date gaps nor the eight-day personality window enter this model.
function growth(days) {
  return (0.44 * days) / (days + 11) + (0.56 * days) / (days + 143)
}

export function buildFor(build, attributes = [0, 0, 0]) {
  if (build !== 'auto') return { form: build, amount: 1 }
  const [power, endurance, agile] = attributes.map(growth)
  const high = Math.max(...attributes)
  // The familiar label is descriptive only. Changing the lead by a day
  // must never swap the underlying meshes or reset the other two traits.
  const leaders = attributes.filter((days) => days === high).length
  const form = !high
    ? 'slim'
    : leaders > 1
      ? 'balanced'
      : ['power', 'slim', 'agile'][attributes.indexOf(high)]
  return {
    form,
    amount: growth(attributes[0] + attributes[1] + attributes[2]),
    power,
    endurance,
    agile,
    lean: (1 - power) * (0.78 + 0.22 * endurance) * (1 - 0.81 * agile),
  }
}

// Fixed fitting-room presets and pre-existing studio poses share the same rig.
export function bodyChannels(body) {
  const preset = (form) => (body?.form === form ? body.amount : 0)
  return {
    power: body?.power ?? preset('power'),
    lean: body?.lean ?? preset('slim'),
    agile: body?.agile ?? preset('agile'),
    endurance: body?.endurance ?? 0,
  }
}
