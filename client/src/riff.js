import * as T from 'three'
import { instantiate } from './skins.js'
import { furPainter } from './face-paint.js'
import { bindContours } from './contours.js'
import { characters, extensions } from './characters.js'
import { selectedDesigns } from './fashion.js'
import { designOf, paintFor, separateColors } from './palette.js'
export { loadRiff } from './skins.js'

const q = new T.Quaternion(),
  m = new T.Matrix4(),
  v = new T.Vector3(),
  axis = new T.Vector3(0, -1, 0)
const identity = new T.Quaternion()
const side = (s) => (s < 0 ? 'L' : 'R')

// Keep display time independent of the sampling rate. Blinks have a
// quick downstroke and a slower release, with an occasional second blink.
const smooth = T.MathUtils.smoothstep
const pulse = (t, a, b, c, d) => smooth(t, a, b) - smooth(t, c, d)
function blinkAt(t) {
  const u = t % 17.6
  return (
    pulse(u, 2.1, 2.175, 2.203, 2.343) +
    pulse(u, 5.19, 5.255, 5.284, 5.426) +
    pulse(u, 9.97, 10.05, 10.11, 10.236) +
    pulse(u, 10.31, 10.383, 10.397, 10.53) * 0.89 +
    pulse(u, 13.43, 13.53, 13.6, 13.8)
  )
}

// A GLB object is split into one primitive per material. Bind the
// indices once and update every panel, including the tongue and lashes.
function shape(object) {
  const bindings = []
  object.traverse((node) => {
    if (node.morphTargetDictionary)
      bindings.push([node.morphTargetDictionary, node.morphTargetInfluences])
  })
  return (key, amount) => {
    for (const [dict, weights] of bindings)
      if (dict[key] !== undefined) weights[dict[key]] = T.MathUtils.clamp(amount, 0, 1)
  }
}

function expressionRig(nodes, profile) {
  const mouth = shape(nodes[profile.mouth || profile.head + 'Smile'])
  const face = shape(nodes[profile.head])
  const lids = [-1, 1].map((s) => shape(nodes[(profile.lids || profile.head + 'Lids') + side(s)]))
  return (t, motion, interest) => {
    const {
      hello,
      run,
      nap,
      bite,
      eat,
      lift,
      nuzzle,
      purr,
      Scout,
      Nod,
      Sidebeat,
      beat,
      jump,
      spring,
      push,
      wave,
      bend,
      swing,
    } = motion
    const settle = 1 - motion.ease
    const glance = t % (profile.attention || 10.8)
    const scan = pulse(glance, 5.08, 5.24, 6.42, 6.64) * settle
    // One sustained eye smile within a wave, independent of the wrist oscillation.
    const waveSmile = hello ? hello * pulse(motion.helloTime / hello, 0.36, 0.61, 0.97, 1.31) : 0
    const wink = Nod
      ? (1 - motion.oath) * Nod * pulse(motion.NodTime / Nod, 0.287, 0.36, 0.445, 0.555)
      : 0
    const joy = Math.max(
      motion.smile,
      0.94 * hello,
      nuzzle,
      0.79 * Sidebeat + 0.13 * beat,
      0.58 * jump + 0.41 * spring,
    )
    const chew = 0.5 * eat - 0.5 * eat * Math.cos(12 * t)
    const effort = 0.43 * lift + 0.38 * push + 0.11 * run + 0.17 * Math.abs(bend)
    const curious = 0.85 * Scout + 0.56 * interest * settle
    const smirk =
      0.28 * settle * (1 - nuzzle) +
      0.41 * Nod +
      0.32 * wink +
      0.22 * curious +
      0.58 * joy +
      0.17 * lift +
      0.082 * settle * Math.sin(1.31 * t)
    const open =
      motion.grin +
      0.78 * smooth(joy, 0.09, 1) +
      0.09 * wave +
      0.082 * purr +
      0.074 * beat +
      0.16 * curious +
      0.42 * bite +
      0.093 * chew +
      0.125 * run +
      0.058 * swing +
      0.09 * effort
    mouth('Open', open)
    mouth('Smirk', smirk)
    mouth('Purse', 0.35 * eat + 0.38 * chew + 0.37 * effort + 0.19 * nap)
    face('Cheek', 0.69 * joy + 0.21 * smirk + 0.12 * bite)
    face('Chin', open)
    nodes.Jaw.rotation.x = 0.021 * open
    for (const s of [-1, 1]) {
      const k = side(s)
      const close = Math.max(
        // Keep a spontaneous blink from closing the other eye mid-wink.
        motion.photo ? 0 : blinkAt(t + s * 0.004) * (1 - smooth(Nod, 0, 0.68)),
        motion.close,
        s < 0 ? wink : 0,
        smooth(nap, 0.22, 0.93),
        0.94 * smooth(bite, 0.3, 0.95),
        smooth(nuzzle, 0.19, 0.85),
        0.21 * jump + 0.52 * push,
        0.13 * hello + 0.89 * waveSmile,
        0.15 * Sidebeat + 0.87 * smooth(beat, 0.26, 0.88) * smooth(motion.SidebeatTime, 0.18, 0.51),
        effort * 0.58,
      )
      const lid = lids[s < 0 ? 0 : 1]
      lid('Blink', close)
      lid('Joy', joy * (0.22 + 0.78 * close) + (s < 0 ? 0.85 * wink : 0))
      lid('Widen', (1 - close) * (0.89 * curious + 0.42 * spring + 0.36 * hello + 0.14 * settle))
      const gaze = nodes['Gaze' + k]
      // Short fixations start before the skull turns. Keep both pupils on
      // the tangent plane of the mask while looking down at a snack.
      const peek = pulse(glance, 1.08, 1.2, 1.67, 1.87) - pulse(glance, 8.35, 8.47, 9.1, 9.27)
      const x =
        -s * 0.005 -
        (0.032 * scan + 0.014 * peek * settle + 0.025 * eat + 0.011 * run + 0.018 * Scout) +
        0.027 * Nod
      const y = 0.004 * Math.sin(1.86 * t) + 0.014 * Nod + 0.009 * curious - 0.019 * eat - 0.005 * run
      // Rest offset of the gaze joint from Lid is (-.005*s, -.002, .02).
      gaze.position.set(x, -0.002 + y, 0.02 - 0.447 * (s * x + 0.005) - 0.324 * y)
      const brow = nodes['Brow' + k]
      const raise =
        0.017 * s * settle +
        0.019 * s * wink +
        (0.037 + 0.022 * s) * curious +
        0.027 * joy -
        0.046 * effort -
        0.017 * nap -
        0.021 * run -
        0.012 * close +
        0.006 * Math.sin(1.58 * t + s * 0.18)
      brow.position.y = 0.222 + raise
      brow.position.z = 0.51 - 0.28 * raise
      brow.rotation.z = s * (0.084 * effort - 0.07 * curious - 0.057 * joy + 0.029 * Nod)
    }
  }
}

// Bone transforms below are in rider coordinates. Recover local matrices
// after IK so a changing torso width never changes the shoe or cap size.
export function streetRig(pivot, look, initialBuild) {
  const { asset, gear } = look
  const model = instantiate(asset)
  const nodes = {}
  model.traverse((o) => {
    nodes[o.name] = o
  })
  const outfit = separateColors(gear)
  const designs = outfit.map(designOf)
  const has = (id) => designs.includes(id)
  const jacket = has('apex')
  const varsity = has('varsity')
  const gilet = has('gilet')
  const sleeves = jacket || has('hood')
  const profile = characters[look.kind] || characters.raccoon
  const cat = look.kind === 'cat'
  const raccoon = profile === characters.raccoon
  const worn = selectedDesigns(designs)
  const longSleeves =
    worn.shirt?.sleeves ||
    sleeves ||
    varsity ||
    gilet ||
    has('dinner') ||
    has('knight') ||
    has('spacesuit')
  const suitPants = worn.pants || has('guards') || has('pleats') || has('moonpants')
  const footwear =
    worn.feet?.meshes[0] ||
    Object.entries({
      courts: 'Courts',
      hikers: 'Hikers',
      runner: 'Runners',
      oxford: 'Oxford',
      sabatons: 'KnightBoots',
      moonboots: 'OrbitBoots',
    }).find(([id]) => has(id))?.[1] ||
    'Paws'
  const headgear =
    worn.hat || ['cap', 'peak', 'flip', 'knit', 'west', 'bucket', 'band', 'flower', 'crown'].some(has)
  const layers = {
    Tux: cat,
    Brush: cat,
    Grin: cat,
    FelineLidsL: cat,
    FelineLidsR: cat,
    LidsL: raccoon,
    LidsR: raccoon,
    Smile: raccoon,
    Head: raccoon,
    Plume: raccoon,
    Forearms: !longSleeves,
    Headset: has('phones'),
    Band:
      has('phones') &&
      !worn.hat &&
      !['cap', 'flip', 'knit', 'west', 'peak', 'bucket', 'crown'].some(has),
    Flight: has('wings'),
    Daypack: has('pack'),
    Bucket: has('bucket'),
    ...(nodes.Knit && {
      Sunband: has('band'),
      Knit: has('knit'),
      Club: has('cap'),
      Ranch: has('west'),
      Bloom: has('flower'),
      Sunwear: has('shades'),
    }),
    Readers: has('readers'),
    Sweatbands: has('bands'),
    Varsity: varsity,
    VarsityArms: varsity,
    Gilet: gilet,
    Thermal: gilet,
    Jersey: has('jersey'),
    Windbreaker: jacket,
    Shirt: has('turq'),
    Hood: has('hood'),
    Sleeves: sleeves,
    Peak: has('peak') || (!nodes.Snap && has('flip')),
    ...(nodes.Snap && { Snap: has('flip') }),
    Pockets: has('loose'),
    Cargos: !suitPants && !has('shorts') && !has('wide') && (!has('denim') || !nodes.Taper),
    ...(nodes.Taper && { Taper: has('denim') }),
    Shorts: has('shorts'),
    Wide: has('wide'),
    Runners: footwear === 'Runners',
    Courts: footwear === 'Courts',
    Hikers: footwear === 'Hikers',
    Paws: footwear === 'Paws',
    Fringe: raccoon && !worn.hat && !['knit', 'west', 'cap', 'band', 'flower', 'crown'].some(has),
  }
  if (!profile.builtIn) {
    const crest = profile.head + 'Crest'
    if (nodes[crest]) layers[crest] = !headgear
    if (nodes.MonkeyEars) layers.MonkeyEars = !has('phones')
    if (nodes.TurtleShell)
      layers.TurtleShell = !worn.back && !has('pack') && !has('jetpack') && !has('wings')
  }
  for (const group of Object.values(extensions))
    for (const [id, parts] of Object.entries(group))
      for (const part of parts) if (nodes[part]) layers[part] = has(id)
  for (const [name, on] of Object.entries(layers)) nodes[name].visible = on
  if (layers.Wide)
    shape(nodes.Wide)(
      'Roll',
      ['Hikers', 'KnightBoots', 'OrbitBoots', 'FlareBoots', 'Stompers'].includes(footwear)
        ? 1
        : footwear === 'Courts'
          ? 0.7
          : 0,
    )
  if (layers.Daypack || layers.OrbitPack)
    shape(layers.Daypack ? nodes.Daypack : nodes.OrbitPack)(
      'Cinched',
      layers.Aloha
        ? 0.22
        : layers.Cable
          ? 0.1
          : gilet
            ? 0
            : jacket || varsity || longSleeves
              ? 0.18
              : layers.Hood
                ? 0.29
                : layers.Jersey || layers.Shirt
                  ? 0.53
                  : 1,
    )
  if (layers.Chronograph) shape(nodes.Chronograph)('Cuffed', gilet ? 0.65 : longSleeves ? 1 : 0)
  if (layers.Sweatbands) shape(nodes.Sweatbands)('Cuffed', gilet ? 0.65 : longSleeves ? 1 : 0)
  if (!nodes.Snap && has('flip')) nodes.Visor.rotation.y = Math.PI
  const emote = expressionRig(nodes, profile)
  const [Cocoa, Espresso, Coal, Sand] = profile.fur || []
  const fur = { Cocoa, Espresso, Coal, Sand }
  const swatches = paintFor(outfit)
  const painter = furPainter(look.kind, profile)
  const paints = new Map()
  const dyes = []
  function applyColors(palette) {
    for (const { part, material, base } of dyes) {
      material.color.set(palette[part]?.[material.name] ?? base)
    }
  }
  // Bind the shape channels once. Scrubbing history should never clone
  // a skeleton or recompile a material on every pointer event.
  const bare = !longSleeves && !layers.Jersey && !layers.Shirt && !worn.shirt
  const contours = [],
    powerShapes = [],
    strideShapes = [],
    flexors = []
  // SkeletonUtils gives every primitive a separate palette. Share one
  // bone texture within this instance when the source uses one skin.
  const palettes = new Map()
  model.traverse((o) => {
    if (!o.isSkinnedMesh) return
    const keys = o.morphTargetDictionary
    if (keys && layers[o.parent.name] !== false && o.visible) {
      const weights = o.morphTargetInfluences
      if (keys.Power != null) {
        powerShapes.push([weights, keys.Power, keys.Flex != null])
        if (
          (bare && o.parent.name === 'Body') ||
          (o === nodes.Forearms && !layers.Shirt && !has('aloha'))
        )
          bindContours(o, contours)
      }
      if (keys.Stride != null) strideShapes.push([weights, keys.Stride])
      if (keys.Sleeved != null) weights[keys.Sleeved] = layers.Shirt || has('aloha') ? 1 : 0
      if (keys.Flex != null) flexors.push([weights, keys.Flex])
    }
    const skeleton = o.skeleton
    const first = skeleton.bones[0]
    const shared = palettes.get(first)
    if (!shared) palettes.set(first, skeleton)
    else if (
      shared.boneInverses === skeleton.boneInverses &&
      shared.bones.length === skeleton.bones.length &&
      shared.bones.every((b, i) => b === skeleton.bones[i])
    )
      o.skeleton = shared
    o.frustumCulled = false
    const source = o.material,
      name = source.name
    const part = swatches[o.name] ? o.name : o.parent.name
    let color
    if (
      profile.fur &&
      (o === nodes.Forearms ||
        ['Body', 'Forearms', 'Paws', 'Jersey', 'Shorts', 'Boardshorts', 'Slides'].includes(
          o.parent.name,
        ))
    )
      color = fur[name]
    if (profile.foot && (o.parent === nodes.Paws || o.parent === nodes.Slides))
      color = { Cocoa: profile.foot[0], Coal: profile.foot[1] }[name] || color
    // A material with a baked Shade layer needs a different shader from
    // its unpainted counterpart (e.g. brass eyelets vs. glasses).
    // A hat and a sleeve can start on the same swatch and later diverge.
    const role = painter.part(o, name)
    const key = [swatches[part] ? part : '', name, color, source.vertexColors, role].join(':')
    if (!paints.has(key)) {
      const material = source.clone()
      material.side = T.DoubleSide
      if (color) material.color.set(color)
      painter.bind(role, material)
      paints.set(key, material)
      if (swatches[part]) dyes.push({ part, material, base: material.color.clone() })
    }
    o.material = paints.get(key)
  })
  applyColors(swatches)
  painter.update(look.features)
  pivot.add(model)

  // Keep only rotation channels authored in Blender. Arm and leg targets
  // are fitted in real time to the current clothes and board.
  const clips = {}
  for (const clip of asset.animations) {
    clips[clip.name] = clip.tracks
      .filter(
        (track) =>
          track.name.endsWith('.quaternion') &&
          track.values.some((x, i) => i % 4 !== 3 && Math.abs(x) > 0.0001),
      )
      .map((track) => [track.name.split('.')[0], track.createInterpolant(), clip.duration])
  }
  const delta = {}
  for (const tracks of Object.values(clips))
    for (const [name] of tracks) delta[name] = new T.Quaternion()
  function sample(motion) {
    for (const rot of Object.values(delta)) rot.identity()
    for (const [name, tracks] of Object.entries(clips)) {
      const weight = motion[name]
      if (!weight) continue
      for (const [bone, interpolant, duration] of tracks) {
        q.fromArray(interpolant.evaluate((motion[name + 'Time'] * duration) / weight)).normalize()
        delta[bone].multiply(q.slerp(identity, 1 - Math.min(1, weight)))
      }
    }
  }
  const frames = {}
  function place(name, p, rotation, x = 1, y = 1, z = 1) {
    const bone = nodes[name]
    const frame = (frames[name] ??= new T.Matrix4())
    frame.compose(p, rotation, v.set(x, y, z))
    const parent = frames[bone.parent.name]
    bone.matrixAutoUpdate = false
    bone.matrix.copy(parent ? m.copy(parent).invert().multiply(frame) : frame)
    bone.matrixWorldNeedsUpdate = true
  }
  // Parallel transport the sleeve along the bend. Independent rotations
  // from the bind axis used to flip the cuff at vertical forearm poses.
  const upper = new T.Vector3(),
    lower = new T.Vector3(),
    startRot = new T.Quaternion(),
    hinge = new T.Quaternion()
  function bend(k, names, start, mid, end, a, b, width, upperWidth = width) {
    upper.subVectors(mid, start)
    lower.subVectors(end, mid)
    const length1 = upper.length() / a,
      length2 = lower.length() / b
    upper.normalize()
    lower.normalize()
    startRot.setFromUnitVectors(axis, upper)
    hinge.setFromUnitVectors(upper, lower)
    place(names[0] + k, start, startRot, upperWidth, length1, upperWidth)
    // The middle loop keeps its cross section even in a deep curl.
    // Avoid stretching the fold when only one segment lengthens.
    q.copy(identity).slerp(hinge, 0.5).multiply(startRot)
    place(names[1] + k, mid, q, width, Math.min(length1, length2), width)
    place(names[2] + k, mid, hinge.multiply(startRot), width, length2, width)
  }
  const arms = ['Arm', 'Elbow', 'Sleeve'],
    legs = ['Thigh', 'Knee', 'Shin']
  const garments = [
    'Windbreaker',
    'Hood',
    'Shirt',
    'Jersey',
    'Gilet',
    'Varsity',
    'Daypack',
    'Dinner',
    'Orbit',
    'OrbitPack',
    'Knight',
    ...(worn.shirt?.meshes || []),
  ]
    .filter((name) => layers[name])
    .map((name) => shape(nodes[name]))
  function garment(key, weight) {
    for (const apply of garments) apply(key, weight)
  }
  const baseTie = nodes.ZipTieR.position.clone()
  const cape = layers.Sunveil && shape(nodes.Sunveil)
  const pocketPanel = worn.shirt?.pockets
    ? worn.shirt.meshes[0]
    : ['Windbreaker', 'Hood', 'Gilet', 'Varsity', 'Dinner'].find((name) => layers[name])
  const pocketCloth = pocketPanel && shape(nodes[pocketPanel])
  const paw = shape(nodes.Body)
  const shoulderRoll = nodes.Forearms.morphTargetDictionary?.RaiseR != null && shape(nodes.Forearms)
  const pocketRotation = new T.Quaternion()
  const waistAtPocket = (0.72 * (2.11 - 1.845)) / 0.59
  // Place the wrist in the same blended frame as the opening. A target
  // relative to the shoulder drifts through the hem during idle turns.
  function pocket(s, wrist, tuck) {
    const key = 'Pocket' + side(s)
    pocketCloth(key, smooth(tuck, 0.41, 0.98))
    paw(key, smooth(tuck, 0.37, 0.91))
    const depth = (gilet ? 0.381 : 0.323) + 0.015 * power - 0.009 * lean
    pin.set(s * (0.33 + 0.235 / torsoWidth), 1.845 - 1.65, depth)
    return wrist
      .copy(pin)
      .applyMatrix4(frames.Chest)
      .lerp(v.copy(pin).applyMatrix4(frames.Pelvis), waistAtPocket)
  }
  const pin = new T.Vector3()
  function cloth(t, motion, torso) {
    const { sit, push, run, bend, swing, step, beat, spring, Sidebeat, turn } = motion
    const gather = 0.95 * sit + 0.65 * push + 0.22 * run
    garment('Gather', gather)
    if (cape) {
      const drift = 0.23 * Math.sin(t * 2.7 - 1) + 0.33 * step + 0.26 * beat
      cape(
        'Lift',
        0.07 +
          0.05 * Math.sin(t * 2.7) +
          0.62 * run +
          0.82 * spring +
          0.58 * motion.gearUp +
          0.23 * motion.hello +
          0.35 * sit,
      )
      cape('DriftL', -drift)
      cape('DriftR', drift)
    }
    // Drive both hems from the pose clock. Phase offsets trail a footfall,
    // a lateral step or a turn, and seeking gives the same result as playback.
    const lag = -0.107 * (swing - 0.62 * step) - 0.133 * beat + 0.041 * Sidebeat * Math.cos(t * 9.425)
    const sway = 0.034 * Math.sin(t * 2.83) + 0.044 * Math.sin(t * 1.12) + 0.73 * torso.rotation.z + lag
    for (const s of [-1, 1]) {
      const k = side(s)
      const cord = nodes['Cord' + k]
      cord.rotation.set(
        -0.053 - 0.046 * Math.sin(t * 2.9 + s * 0.61) - 0.106 * run - 0.32 * spring,
        0,
        sway * 0.7 + 0.042 * s,
      )
      const tie = nodes['ZipTie' + k]
      // Match the root to the same blended chest/waist skinning as
      // the hem. A raised thigh sweeps that side's tie out of its path.
      const waist = (0.72 * (2.11 - 1.62)) / 0.59
      pin.copy(baseTie)
      pin.x *= s
      pin.y += 0.123 * gather
      tie.position
        .copy(pin)
        .applyMatrix4(frames.Chest)
        .lerp(v.copy(pin).applyMatrix4(frames.Pelvis), waist)
        .applyMatrix4(m.copy(frames.Chest).invert())
      const stride = 0.5 * (run + s * swing)
      tie.rotation.set(
        -0.087 -
          0.064 * Math.sin(t * 3.23 + s * 0.52) -
          0.38 * stride -
          0.79 * sit -
          0.27 * spring -
          0.25 * push,
        0,
        sway + 0.145 * bend + 0.29 * Math.sin(Math.PI * turn) - s * (0.22 * sit + 0.09 * stride),
      )
    }
  }

  const pocketClearance = has('loose') ? 0.05 : has('circuits') ? 0.016 : 0
  let power, lean, endurance, agile, armWidth, legWidth, torsoWidth
  let armForm, legForm, thighWidth, chestForm, poise, lift, deltoid, angle, reach, crouch
  function setBuild(build) {
    ;({ power, lean, endurance, agile } = build)
    // Keep each garment on the same form as the underlying limb. The
    // exposed skin has another layer of relief that stops at the seams.
    armForm = build.arms == null ? power : 0.76 * build.arms + 0.24 * build.shoulders
    deltoid = build.shoulders == null ? 0 : 0.77 * build.shoulders + 0.23 * armForm
    legForm = build.legs ?? power
    chestForm = build.chest == null ? power : 0.49 * power + 0.32 * build.chest + 0.19 * build.back
    poise = build.core ?? 0
    lift = build.back == null ? 0 : 0.027 * build.back + 0.061 * build.chest
    angle = build.back == null ? 0 : 0.24 * build.chest - 0.32 * build.back
    // Keep relaxed fingers outside the seams and pocket flaps, including
    // the narrow-shouldered stance after long runs of leg exercises.
    reach =
      build.arms == null
        ? 0
        : Math.max(0.059 * build.arms + 0.036 * build.shoulders, 0.107 * build.legs) +
          0.011 * build.chest +
          0.014 * build.core
    crouch = 0.066 * (build.legs ?? 0)
    armWidth = 1 + 0.253 * armForm + 0.043 * (build.arms ?? 0) - 0.12 * lean
    legWidth = 1 + 0.16 * legForm - 0.106 * lean
    thighWidth = legWidth + 0.135 * (build.legs ?? 0)
    torsoWidth = 1 + 0.2 * power - 0.141 * lean
    const drive = build.legs == null ? 0.39 * power : 0.97 * legForm
    const stride = 1 - (1 - drive) * (1 - endurance) * (1 - 0.72 * agile)
    for (const [weights, key, sleeve] of powerShapes) weights[key] = sleeve ? armForm : chestForm
    for (const [weights, key] of strideShapes) weights[key] = stride
    for (const [weights, key, region] of contours) weights[key] = build[region] ?? 0
  }
  setBuild(initialBuild)
  const sole = []
  nodes[footwear].traverse((node) => {
    if (!node.isMesh) return
    const pos = node.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      // A rocker sole contacts the ground on its tilted rim at rest.
      // Keep the true height of each tread point for both floor and deck.
      if (pos.getY(i) <= 0.04 && pos.getX(i) > 0)
        sole.push(new T.Vector3(pos.getX(i) - 0.285, pos.getY(i) - 0.245, pos.getZ(i)))
    }
  })
  const anchor = new T.Vector3(),
    salute = new T.Vector3()
  const chestRotation = new T.Quaternion()
  function pose({ hips, torso, head, t, motion, stand }) {
    const { nap, bite, hello, sit, nuzzle, purr } = motion
    sample(motion)
    paw(
      'Grip',
      Math.max(motion.grip, motion.oath * motion.saluteReach, smooth(motion.flex, 0.47, 0.94)),
    )
    for (const [weights, key] of flexors)
      weights[key] = (motion.lift + motion.squeeze) * (0.31 + 0.69 * armForm)
    const phase = Math.sin(t * 1.41) + 0.29 * Math.sin(t * 2.7 + 0.3)
    const settle = 1 - motion.ease
    const shift = (0.077 * phase - 0.105) * settle
    hips.position.x += shift + 0.135 * motion.beat + motion.weight
    hips.position.y -= 0.088 * motion.beat ** 2
    hips.position.y -= 0.036 * settle + 0.033 * Math.abs(shift)
    if (!has('deck')) hips.position.y -= (0.046 * agile + crouch) * settle
    torso.rotation.z += motion.tilt
    torso.rotation.x += motion.dip
    head.rotation.x += motion.nod
    head.rotation.z += motion.cock
    head.rotation.y += motion.look
    torso.rotation.z += (0.038 * phase - 0.056) * (1 - 0.59 * poise) * settle
    // The upper body follows the staggered stance in stance.js. Keep
    // hand targets and the face steady as the next action takes over.
    torso.rotation.x += (0.147 * endurance - 0.026 * power - lift) * settle
    head.rotation.x -= (0.109 * endurance - 0.72 * lift) * settle
    torso.rotation.y =
      motion.turnChest -
      (0.11 + 0.242 * endurance) * settle +
      0.062 * Math.sin(0.82 * t) +
      0.31 * motion.swing -
      0.113 * motion.tuck
    // Let a proud chest open out or a broad back show in three-quarter
    // view without steering the gaze away from the player.
    torso.rotation.y += angle * settle
    head.rotation.y -= 0.163 * motion.swing + 0.86 * angle * settle
    const phaseOfNod = motion.Nod ? motion.NodTime / motion.Nod : 0
    const bow = motion.oath * pulse(phaseOfNod, 0.19, 0.355, 0.457, 0.694)
    torso.rotation.x += 0.222 * bow
    head.rotation.x += 0.091 * bow
    torso.rotation.z -= 0.162 * motion.bound * motion.tuck
    torso.quaternion.multiply(delta.Chest)
    head.position.y = 1.453 - 0.088 * motion.Nod + 0.009 * Math.sin(t * 2.93)
    head.rotation.y -= 0.12 * stand
    head.rotation.z += 0.094 * settle
    const glance = t % 10.8
    const interest =
      T.MathUtils.smoothstep(glance, 5.25, 5.87) - T.MathUtils.smoothstep(glance, 6.52, 7.36)
    head.rotation.y -= 0.37 * interest * settle
    head.rotation.z -= 0.072 * interest * settle
    head.rotation.x += 0.056 * interest * settle
    head.rotation.x -= 0.064 * settle + 0.152 * nuzzle + 0.056 * purr
    head.rotation.z += 0.165 * nuzzle + 0.041 * purr
    head.quaternion.multiply(delta.Skull)
    place('Pelvis', hips.position, hips.quaternion, legWidth, 1, legWidth)
    q.copy(hips.quaternion).multiply(torso.quaternion)
    chestRotation.copy(q)
    if (pocketPanel) pocketRotation.copy(q).slerp(hips.quaternion, waistAtPocket)
    place('Chest', hips.position, q, torsoWidth, 1, 1 + 0.126 * chestForm - 0.057 * lean)
    pivot.worldToLocal(head.getWorldPosition(anchor))
    place('Skull', anchor, q.multiply(head.quaternion))
    // Meet the rim as the skull turns. This target follows the cap,
    // including the downward dip and recovery of the authored nod.
    salute
      .set(0.607, 0.323, 0.59)
      .applyMatrix4(frames.Skull)
      .add(v.set(0.134, -0.232, -0.12))
    // The paw follows the chest through both gestures. Tweak the bow tie
    // twice, with a much smaller second tug as the paw starts to withdraw.
    const tip =
      motion.tie *
      (0.95 * pulse(phaseOfNod, 0.23, 0.3, 0.335, 0.425) +
        0.28 * pulse(phaseOfNod, 0.43, 0.479, 0.493, 0.58))
    if (layers.Dinner) garment('Straighten', tip)
    if (motion.tie || motion.oath) {
      const chestReach = motion.tie + motion.oath
      const adjust = motion.tie / chestReach
      v.set(
        (0.295 - 0.003 * adjust) / torsoWidth,
        0.518 + adjust * (0.209 + tip * 0.043),
        0.614 + adjust * (-0.033 + tip * 0.019),
      )
      salute.lerp(v.applyMatrix4(frames.Chest), chestReach / motion.Nod)
    }
    const wag = t * (profile.wag || 2.22)
    const flick = (profile.sway || 1) * (0.19 * Math.sin(wag) + 0.081 * Math.sin(t * 3.687))
    nodes.Tail.rotation.set(
      -0.04,
      -0.085 + flick - 0.33 * sit + motion.tailBeat,
      -0.057 + flick * 0.43 - 0.53 * sit + 0.126 * purr + 0.155 * motion.follow - 0.082 * motion.step,
    )
    nodes.Curl.rotation.set(
      0.025,
      0.12 * Math.sin(wag - 0.7),
      -0.037 + 0.086 * Math.sin(wag - 0.62) - 0.29 * sit + 0.124 * motion.tuck,
    )
    nodes.Curl.quaternion.multiply(delta.Curl)
    nodes.Tip.rotation.set(0.023, 0.16 * Math.sin(wag - 1.42), 0.134 * Math.sin(wag - 1.5))
    nodes.Tip.quaternion.multiply(delta.Tip)
    if (cat) nodes.Tip.rotation.z += 0.24 * Math.sin(t * 2.9 - 0.76)
    if (look.kind === 'monkey') nodes.Tip.rotation.y += 0.25 * Math.sin(2.4 * t - 0.69)
    if (look.kind === 'dog') {
      nodes.Curl.rotation.y += 0.112 * Math.sin(wag - 0.83)
      nodes.Tip.rotation.y += 0.22 * (hello + nuzzle + motion.jump) * Math.sin(wag * 1.26 - 1.8)
    }
    cloth(t, motion, torso)
    emote(t, motion, interest)
    for (const s of [-1, 1]) {
      const k = side(s)
      const ear = nodes['Ear' + k]
      ear.rotation.set(
        0.057 * Math.sin(t * 2.45 + s) + bite * 0.12 + 0.2 * motion.follow + 0.089 * motion.run,
        0,
        s *
          (0.18 * Math.max(0, Math.sin(t * 1.23 + s * 0.52)) ** 36 +
            0.28 * nap -
            0.115 * hello +
            0.241 * nuzzle +
            0.079 * purr),
      )
      ear.rotation.z += s * motion.ear
      if (look.kind === 'dog') ear.rotation.x += 0.22 * motion.follow + 0.092 * motion.step
      if (look.kind === 'fox') ear.rotation.y += s * 0.184 * interest * settle
      if (look.kind === 'wolf')
        ear.rotation.z -= s * 0.16 * motion.Scout * pulse(motion.ScoutTime, 0.17, 0.26, 0.28, 0.395)
      ear.quaternion.multiply(delta['Ear' + k])
    }
  }
  return {
    pose,
    chestRotation,
    setBuild,
    recolor(gear, features) {
      applyColors(paintFor(separateColors(gear)))
      painter.update(features)
    },
    get endurance() {
      return has('deck') ? 0 : endurance
    },
    get palmOffset() {
      return (
        0.891 +
        reach +
        0.069 * Math.max(power, legForm) -
        0.038 * lean +
        0.129 * agile +
        pocketClearance
      )
    },
    get armWidth() {
      return armWidth
    },
    model,
    sole,
    salute,
    pockets: !!pocketPanel,
    pocket,
    pocketRotation,
    wing(s) {
      return nodes['Wing' + side(s)]
    },
    arm(s, shoulder, elbow, hand, wrist) {
      const k = side(s)
      bend(k, arms, shoulder, elbow, hand, 0.459, 0.45, armWidth)
      if (shoulderRoll) {
        const swing = v.copy(upper).applyQuaternion(q.copy(chestRotation).invert())
        shoulderRoll('Raise' + k, deltoid * smooth(s * swing.x, 0.36, 0.775))
      }
      garment('Reach' + k, smooth(upper.y, -0.89, 0.37))
      place('Paw' + k, hand, wrist.quaternion)
    },
    leg(s, hip, knee, shoe) {
      const k = side(s)
      const raised = Math.atan2(knee.z - hip.z, hip.y - knee.y)
      garment('Knee' + k, smooth(raised, 0.35, 1.1))
      bend(k, legs, hip, knee, shoe.position, 0.7, 0.685, legWidth, thighWidth)
      place('Foot' + k, shoe.position, shoe.quaternion)
    },
    dispose() {
      pivot.remove(model)
      const skeletons = new Set()
      model.traverse((o) => {
        if (o.isSkinnedMesh) skeletons.add(o.skeleton)
      })
      for (const skeleton of skeletons) skeleton.dispose()
      for (const material of paints.values()) material.dispose()
    },
  }
}
