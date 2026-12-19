import * as T from 'three'
const down = new T.Vector3(0, -1, 0)
const V = T.Vector3
// The ankle is placed on the deck first. Solve the knee in the hip-to-ankle
// plane so the soles remain on the riding surface as the rider shifts weight.
export function skaterLeg({ pivot, shoe, ball, group, line, hoop, s, power, lean }) {
  const width = 1 + power * 0.22 - lean * 0.14
  function segment(radius) {
    const limb = group(pivot)
    ball(limb, 0, -0.485, 0, radius, 0.717, radius * 1.07, '#172334')
    line(
      limb,
      [
        [s * radius * 0.64, -0.077, 0.106],
        [s * radius * 0.836, -0.47, 0.145],
        [s * radius * 0.681, -0.978, 0.084],
      ],
      0.048,
      '#ffdea5',
    )
    return limb
  }
  const thigh = segment(0.242 * width)
  const shin = segment(0.212 * width)
  hoop(shin, 0, -0.794, 0, 0.159 * width, 0.03, '#ffdea5')
  const joint = ball(pivot, 0, 0, 0, 0.198 * width, 0.211, 0.207 * width, '#162030')
  function place(part, start, end) {
    part.position.copy(start)
    const v = end.clone().sub(start)
    part.scale.y = v.length()
    part.quaternion.setFromUnitVectors(down, v.normalize())
  }
  shoe.rotation.order = 'ZXY'
  shoe.scale.set(0.887, 0.949, 0.894)
  return function solve({ hips, stand, ride, deck, air, swing, run, nap, agile }) {
    const right = s > 0
    const x = s * (0.534 + agile * 0.153) + (right ? 0.332 : -0.237) * stand
    const angle = right ? deck.rotation.z * 0.082 : 0
    const footOffset = right ? x - deck.position.x : 0
    const raised = ride
      ? deck.position.y +
        footOffset * Math.tan(angle) +
        0.477 * stand +
        (0.064 * deck.scale.y + 0.223) / Math.cos(angle)
      : 0.231 + air
    const z = 0.015 + (right ? 0.188 : -0.08) * stand + 0.59 * swing * s + nap * 0.852
    const onSurface = ride && !right ? T.MathUtils.lerp(raised, -0.023, stand) : raised
    const ankle = new V(x, onSurface + run * 0.033 + Math.max(0, swing * s) * 0.281 + nap * 0.103, z)
    const hip = new V(s * 0.201, -0.033, 0).applyQuaternion(hips.quaternion).add(hips.position)
    const axis = ankle.clone().sub(hip)
    const bend = Math.sqrt(Math.max(0.003, 0.71 ** 2 - axis.lengthSq() * 0.25))
    axis.normalize()
    const dir = new V(s * 0.354 + 0.21 * stand, right ? stand * 1.76 : 0, 1 - 0.473 * stand)
    dir.addScaledVector(axis, -dir.dot(axis)).normalize()
    const knee = hip.clone().lerp(ankle, 0.5).addScaledVector(dir, bend)
    place(thigh, hip, knee)
    place(shin, knee, ankle)
    joint.position.copy(knee)
    shoe.position.copy(ankle)
    shoe.rotation.set(
      -nap * 0.916 - s * swing * 0.41,
      s * (0.433 + (s === 1 ? 0.481 : 0.13) * stand),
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
  hoop,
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
  function segment(radius, top) {
    const limb = group(pivot)
    const r = radius * width
    const color = jacket ? '#046245' : top && shirt ? shirt : fur
    ball(limb, 0, -0.466, 0, r, 0.818, r, color)
    if (jacket) {
      line(
        limb,
        [
          [s * r * 0.59, 0.06, r * 0.59],
          [s * r * 0.831, -0.38, r * 0.587],
          [s * r * 0.586, -1, r * 0.537],
        ],
        0.052,
        '#fff2d6',
      )
      if (!top) {
        hoop(limb, 0, -0.87, 0, r * 0.91, 0.035, '#1c2432')
        hoop(limb, 0, -0.818, 0, r * 0.93, 0.019, '#ffdea5')
      }
    }
    return limb
  }
  const upper = segment(0.228, true),
    lower = segment(0.195, false)
  ball(wrist, 0, -0.044, 0.01, 0.147, 0.171, 0.16, tip)
  for (let i = -1; i < 2; i++) ball(wrist, i * 0.071, -0.131, 0.127, 0.034, 0.09, 0.048, '#9b6960')
  ball(wrist, -s * 0.098, 0.026, 0.097, 0.068, 0.106, 0.064, tip)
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
    const hand = new V(side * 0.029, -0.532, 0.404)
    if (s > 0) hand.lerp(new V(0.168, -0.329 + 0.026 * breath, 0.69), stand)
    const offset = new V(side * 0.221, -0.534, 0.211)
    if (run) offset.set(s * 0.096, -0.298 - 0.238 * s * swing, 0.226 - 0.552 * s * swing)
    if (hello && s > 0)
      offset.set(0.618 + 0.169 * Math.sin(sec * 11), 0.397 + 0.089 * Math.cos(sec * 11), 0.259)
    if (hello && s < 0) offset.copy(hand)
    if (eat) offset.set(-side * 0.215, 0.014 + 0.263 * bite, 0.667)
    if (flex) offset.set(s * (0.226 + 0.145 * lift), -0.481 + 0.829 * lift, 0.506)
    if (jump) offset.set(s * (0.426 + rise * 1.04), -0.486 + rise * 2.347, 0.029)
    if (stretch) offset.set(s * 0.773, 0.072 + 0.182 * Math.sin(sec * 3.1), -0.018)
    if (nap) offset.set(s * 0.114, -0.632, 0.417)
    hand.lerp(offset, ease).add(shoulder)
    const axis = hand.clone().sub(shoulder)
    const reach = Math.sqrt(Math.max(0.003, 0.434 ** 2 - axis.lengthSq() * 0.25))
    axis.normalize()
    const pole = new V(s * 1.5, s > 0 ? 0.94 : -0.13, -0.628)
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const elbow = shoulder.clone().lerp(hand, 0.52).addScaledVector(pole, reach)
    orient(upper, shoulder, elbow)
    orient(lower, elbow, hand)
    wrist.position.copy(hand)
    wrist.rotation.z = s * (-0.172 + lift * 0.338 + hello * 0.504)
  }
  return { wrist, solve }
}
