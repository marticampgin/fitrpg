// One credit per discipline per local training day, from progression(). Two
// smooth curves show an early response and leave room for years of change.
// Neither date gaps nor the eight-day personality window enter this model.
function growth(days) {
  return (0.44 * days) / (days + 11) + (0.56 * days) / (days + 143)
}

export const focusRegions = ['arms', 'shoulders', 'chest', 'back', 'core', 'legs']

// Use the primary region recorded with the workout. A catalog change should
// never change old days. The two lower-body groups share the same outfit fit.
export function focusFor(item) {
  const region = typeof item?.primary === 'string' ? item.primary.toLowerCase() : null
  return region === 'glutes' ? 'legs' : focusRegions.includes(region) ? region : null
}

export function trainingFocus(workouts = []) {
  const dates = Object.fromEntries(focusRegions.map((region) => [region, new Set()]))
  for (const { date, items } of workouts) {
    for (const item of items) {
      const region = focusFor(item)
      if (region) dates[region].add(date)
    }
  }
  return Object.fromEntries(focusRegions.map((region) => [region, dates[region].size]))
}

export function projectFocus(focus, item, days) {
  const region = focusFor(item)
  if (!region || !days) return focus
  return { ...focus, [region]: (focus[region] || 0) + days }
}

// Only cosmetic controls go on the pal. Never attach the log, dates or
// regional day totals. Combine overlapping silhouettes without normalizing
// by total training time, so adding a new focus never erases earlier gains.
function contours(focus) {
  const [arms, shoulders, chest, back, core, legs] = focusRegions.map((k) => growth(focus[k] || 0))
  const blend = (main, a, b) => 1 - (1 - main) * (1 - a) * (1 - b)
  return {
    arms: blend(arms, 0.39 * chest, 0.43 * back),
    shoulders: blend(shoulders, 0.28 * arms, 0.3 * back),
    chest: blend(chest, 0.19 * arms, 0.26 * shoulders),
    back: blend(back, 0.27 * shoulders, 0.21 * core),
    core: blend(core, 0.24 * legs, 0.18 * chest),
    legs: blend(legs, 0.16 * core, 0.09 * back),
  }
}

export function buildFor(build, attributes = [0, 0, 0], focus) {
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
    ...(high && focusRegions.some((k) => focus?.[k] > 0) ? { contour: contours(focus) } : {}),
  }
}

// Fixed fitting-room presets and pre-existing studio poses share the same rig.
export function bodyChannels(body) {
  const preset = (form) => (body?.form === form ? body.amount : 0)
  const build = {
    power: body?.power ?? preset('power'),
    lean: body?.lean ?? preset('slim'),
    agile: body?.agile ?? preset('agile'),
    endurance: body?.endurance ?? 0,
  }
  if (!body?.contour) return build
  // Keep the discipline credits intact on the profile. The rig uses a
  // blended shoulder span for the hand targets as well as the clothing.
  const { arms, shoulders, chest, back, core, legs } = body.contour
  const p = build.power
  const frame = 1 - (1 - shoulders) * (1 - 0.89 * back) * (1 - 0.58 * chest) * (1 - 0.22 * arms)
  return {
    ...build,
    power: 0.28 * p + (0.25 + 0.47 * p) * frame,
    arms: 0.14 * p + 0.86 * arms,
    shoulders: 0.12 * p + 0.88 * shoulders,
    chest: 0.14 * p + 0.86 * chest,
    back: 0.1 * p + 0.9 * back,
    core,
    legs: 0.16 * p + (0.27 + 0.57 * p) * legs,
  }
}
