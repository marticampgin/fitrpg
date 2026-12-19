import * as T from 'three'
const down = new T.Vector3(0, -1, 0)
const V = T.Vector3
// The ankle is placed on the deck first. Solve the knee in the hip-to-ankle
// plane so the soles remain on the riding surface as the rider shifts weight.
export function skaterLeg({ pivot, shoe, ball, group, line, shell, s, power, lean }) {
  const width = 1 + power * 0.22 - lean * 0.112
  const jogger = '#362939',
    piping = '#ffe4ad',
    ink = '#200f28'
  function segment(rows, top) {
    const limb = group(pivot)
    shell(
      limb,
      rows.map(([y, w]) => [y, w * width, w * width * 1.03]),
      jogger,
    )
    // Carry the sideseam over the folds and through the knee.
    const path = rows.slice(1, -1).map(([y, r]) => [s * r * width * 0.744, y, r * width * 0.641])
    line(
      limb,
      path.map(([x, y, z]) => [x * 0.95, y, z * 0.927]),
      0.082,
      ink,
    )
    line(
      limb,
      path.map(([x, y, z]) => [x * 1.065, y, z * 1.103]),
      0.057,
      piping,
    )
    if (top) {
      line(
        limb,
        [
          [s * 0.127, -0.185, 0.334 * width],
          [s * 0.077, -0.349, 0.365 * width],
          [-s * 0.03, -0.623, 0.347 * width],
          [-s * 0.086, -0.856, 0.281 * width],
        ],
        0.026,
        ink,
      )
    } else {
      shell(
        limb,
        [
          [-0.952, 0.153, 0.153],
          [-0.274, 0.184, 0.184],
        ],
        piping,
      )
      for (const y of [-0.627, -0.504])
        shell(
          limb,
          [
            [y, 0.183, 0.183],
            [y + 0.044, 0.188, 0.188],
          ],
          ink,
        )
      shell(
        limb,
        [
          [-0.391, 0.205, 0.205],
          [-0.346, 0.281, 0.281],
          [-0.271, 0.252, 0.252],
        ],
        ink,
      )
    }
    return limb
  }
  const thigh = segment(
    [
      [-1.16, 0.145],
      [-1.013, 0.274],
      [-0.78, 0.311],
      [-0.556, 0.337],
      [-0.187, 0.355],
      [0.047, 0.344],
      [0.193, 0.162],
    ],
    true,
  )
  const shin = segment(
    [
      [-0.344, 0.222],
      [-0.287, 0.268],
      [-0.212, 0.301],
      [-0.158, 0.285],
      [-0.109, 0.31],
      [0.034, 0.292],
      [0.137, 0.203],
    ],
    false,
  )
  const joint = ball(pivot, 0, 0, 0, 0.289 * width, 0.264, 0.296 * width, jogger)
  function place(part, start, end) {
    part.position.copy(start)
    const v = end.clone().sub(start)
    part.scale.y = v.length()
    part.quaternion.setFromUnitVectors(down, v.normalize())
  }
  shoe.rotation.order = 'ZXY'
  shoe.scale.set(0.848, 1.038, 0.988)
  return function solve({ hips, stand, ride, deck, air, swing, run, nap, agile }) {
    const right = s > 0
    const x = s * (0.534 + agile * 0.153 * (1 - stand)) + (right ? 0.139 : -0.342) * stand
    const angle = right ? deck.rotation.z * 0.158 : 0
    const footOffset = right ? x - deck.position.x : 0
    const raised = ride
      ? deck.position.y +
        footOffset * Math.tan(angle) +
        0.401 * stand +
        (0.064 * deck.scale.y + 0.254) / Math.cos(angle)
      : 0.231 + air
    const z = 0.015 + (right ? 0.14 : -0.056) * stand + 0.59 * swing * s + nap * 0.852
    const onSurface = ride && !right ? T.MathUtils.lerp(raised, -0.023, stand) : raised
    const ankle = new V(x, onSurface + run * 0.033 + Math.max(0, swing * s) * 0.281 + nap * 0.103, z)
    const hip = new V(s * 0.165 + 0.116 * stand, -0.033 - 0.176 * stand, 0)
      .applyQuaternion(hips.quaternion)
      .add(hips.position)
    const axis = ankle.clone().sub(hip)
    const bend = Math.sqrt(
      Math.max(0.003, (0.836 + (right ? 0.034 : -0.023) * stand) ** 2 - axis.lengthSq() * 0.25),
    )
    axis.normalize()
    const dir = new V(
      s * 0.327 + (right ? 0.235 : -0.125) * stand,
      right ? stand * 2.13 : 0,
      1 - (right ? 0.048 : 0.254) * stand,
    )
    dir.addScaledVector(axis, -dir.dot(axis)).normalize()
    const knee = hip
      .clone()
      .lerp(ankle, 0.5 - (right ? 0.103 : 0.082) * stand)
      .addScaledVector(dir, bend)
    place(thigh, hip, knee)
    place(shin, knee, ankle)
    joint.position.copy(knee)
    shoe.position.copy(ankle)
    shoe.rotation.set(
      -nap * 0.916 - s * swing * 0.41 - (right ? 0.094 * stand : 0),
      s * (0.433 + (s === 1 ? 0.192 : 0.208) * stand),
      angle,
    )
  }
}

export function skaterArm({
  pivot,
  torso,
  arm,
  group,
  ball,
  line,
  shell,
  has,
  shirt,
  fur,
  tip,
  s,
  power,
  lean,
}) {
  const wrist = group(pivot)
  const jacket = has('lime')
  const width = 1 + power * 0.296 - lean * 0.138
  const ink = '#230f26',
    stripe = '#ffe8b1'
  function segment(top) {
    const limb = group(pivot)
    const fabric = jacket ? '#10503d' : top && shirt ? shirt : fur
    const rolled = s > 0 ? 0.329 : 0.652
    const cuff = -rolled
    const rows = top
      ? [
          [-1.144, 0.193],
          [-1.033, 0.29],
          [-0.768, 0.315],
          [-0.692, 0.286],
          [-0.52, 0.299],
          [-0.194, 0.305],
          [0.119, 0.302],
          [0.292, 0.207],
          [0.34, 0.098],
        ]
      : [
          [cuff - 0.083, 0.186],
          [cuff, 0.241],
          [cuff + 0.095, 0.292],
          [cuff + 0.161, 0.287],
          [-0.055, 0.33],
          [0.137, 0.291],
          [0.244, 0.2],
          [0.285, 0.116],
        ]
    const w = width * (jacket ? 1 : 0.731)
    shell(
      limb,
      rows.map(([y, r]) => [y, r * w, r * w]),
      fabric,
    )
    if (jacket) {
      const onSleeve = rows.slice(1, -1).map(([y, r]) => [s * 0.656 * r * w, y, r * w * 0.728])
      line(
        limb,
        onSleeve.map(([x, y, z]) => [x * 0.96, y, z * 0.933]),
        0.086,
        ink,
      )
      line(
        limb,
        onSleeve.map(([x, y, z]) => [x * 1.033, y, z * 1.096]),
        0.058,
        stripe,
      )
      if (top) {
        for (const y of [-0.482, -0.716]) {
          line(
            limb,
            [
              [-s * 0.194 * w, y + 0.11, 0.214 * w],
              [-s * 0.078 * w, y, 0.307 * w],
              [s * 0.045 * w, y - 0.117, 0.292 * w],
            ],
            0.025,
            ink,
          )
        }
      } else {
        shell(
          limb,
          [
            [cuff - 0.135, 0.212 * w, 0.212 * w],
            [cuff - 0.072, 0.257 * w, 0.257 * w],
            [cuff + 0.081, 0.268 * w, 0.268 * w],
          ],
          ink,
        )
        shell(
          limb,
          [
            [cuff - 0.081, 0.261 * w, 0.261 * w],
            [cuff - 0.015, 0.274 * w, 0.274 * w],
          ],
          stripe,
        )
      }
    }
    if (!top)
      shell(
        limb,
        [
          [-1.07, 0.128, 0.139],
          [-0.872, 0.152, 0.151],
          [cuff, 0.18, 0.179],
        ],
        jacket ? '#d48873' : fur,
      )
    return limb
  }
  const upper = segment(true),
    lower = segment(false)
  shell(
    wrist,
    [
      [-0.167, 0.157, 0.134],
      [-0.093, 0.193, 0.162],
      [0.072, 0.166, 0.152],
      [0.108, 0.147, 0.122],
    ],
    tip,
  )
  const fingers = group(wrist, 0, -0.076, 0.039)
  for (let i = -1; i < 3; i++) {
    const x = (i - 0.5) * 0.081
    const y = -0.176 + Math.abs(x) * 0.24
    ball(fingers, x, y + 0.076, 0.009, 0.045, 0.112, 0.103, ink)
    ball(fingers, x, y + 0.038, 0.051, 0.033, 0.074, 0.074, '#d58d7b')
  }
  ball(wrist, -s * 0.162, -0.056, 0.104, 0.056, 0.106, 0.064, tip)
  function orient(node, start, end) {
    const v = end.clone().sub(start)
    node.position.copy(start)
    node.scale.y = v.length()
    node.quaternion.setFromUnitVectors(down, v.normalize())
  }
  function solve({
    stand,
    ease,
    breath,
    run,
    swing,
    hello,
    sec,
    bite,
    eat,
    flex,
    lift,
    jump,
    rise,
    stretch,
    nap,
  }) {
    const shoulder = pivot.worldToLocal(arm.localToWorld(new V()))
    const side = (s * torso.scale.x) / 0.617
    const hand = new V(side * 0.127, -0.565, 0.466)
    if (s > 0) hand.lerp(new V(0.067, -0.301 + 0.021 * breath, 0.846), stand)
    const offset = new V(side * 0.221, -0.534, 0.211)
    if (run) offset.set(s * 0.096, -0.298 - 0.238 * s * swing, 0.226 - 0.552 * s * swing)
    if (hello && s > 0)
      offset.set(0.797 + 0.125 * Math.sin(sec * 10), 0.48 + 0.075 * Math.cos(sec * 10), 0.41)
    if (hello && s < 0) offset.copy(hand)
    if (eat) offset.set(-side * 0.215, 0.014 + 0.263 * bite, 0.667)
    if (flex) offset.set(s * (0.226 + 0.145 * lift), -0.481 + 0.829 * lift, 0.506)
    if (jump) offset.set(s * (0.534 + rise * 1.67), -0.458 + rise * 2.082, 0.029)
    if (stretch) offset.set(s * 0.773, 0.072 + 0.182 * Math.sin(sec * 3.1), -0.018)
    if (nap) offset.set(s * 0.114, -0.632, 0.417)
    hand.lerp(offset, ease).add(shoulder)
    const axis = hand.clone().sub(shoulder)
    const reach = Math.sqrt(Math.max(0.003, (0.528 + 0.075 * stand) ** 2 - axis.lengthSq() * 0.25))
    axis.normalize()
    const pole = new V(s * 1.5, s > 0 ? 0.91 : 0.37, -0.628)
    // The waving elbow stays below the paw. During a curl it tucks
    // under the weight instead of drifting up in front of the face.
    if (s > 0) pole.y -= hello * 2.7
    pole.y -= flex * 1.84 + jump * 0.68
    pole.z += flex * 0.944
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const elbow = shoulder.clone().lerp(hand, 0.52).addScaledVector(pole, reach)
    orient(upper, shoulder, elbow)
    orient(lower, elbow, hand)
    wrist.position.copy(hand)
    const wave = s > 0 ? hello : 0
    const relaxed = s > 0 ? -0.245 : 0.61
    wrist.rotation.z =
      T.MathUtils.lerp(relaxed, Math.PI - 0.14 - 0.38 * Math.sin(sec * 10 + 0.6), wave) +
      s * (lift * 0.34 + rise * 4.5 + stretch * 1.15)
    fingers.scale.set(1 + 0.077 * wave, 1 + 0.533 * wave - 0.28 * flex, 1)
    fingers.rotation.x = -flex * 0.715
  }
  return { wrist, solve }
}
