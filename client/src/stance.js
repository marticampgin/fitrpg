import * as T from 'three'
import { legDetails } from './sportswear.js'
const down = new T.Vector3(0, -1, 0)
const V = T.Vector3
// Take the lower vertices from the equipped shoe once. Using the same
// surface for both bare paws and sneakers leaves gaps at the toe and heel.
function solePoints(shoe) {
  const points = []
  for (const part of shoe.children) {
    if (!part.isMesh) continue
    part.updateMatrix()
    const vertices = part.geometry.attributes.position
    for (let i = 0; i < vertices.count; i++) {
      const point = new V()
        .fromBufferAttribute(vertices, i)
        .applyMatrix4(part.matrix)
        .multiply(shoe.scale)
      if (point.y <= 0.01) points.push(point)
    }
  }
  return points
}

// Project each sole onto the upper face of the tilted, curved deck in
// rider coordinates. The deck rotates together with the rider on a spin.
function contact(points, rotation, x, z, deck) {
  let bottom = 0,
    surface = -Infinity
  const p = new V()
  const yaw = deck.rotation.y,
    tilt = deck.rotation.z
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw),
    slope = Math.tan(tilt)
  const scale = deck.scale.x,
    vertical = scale / Math.cos(tilt)
  const { length, width, thickness, kick, offset } = deck.userData.top
  for (const v of points) {
    p.copy(v).applyQuaternion(rotation)
    bottom = Math.min(bottom, p.y)
    if (scale <= 0.001) continue // Board tucked away for a handstand or pull-up.
    const dx = x + p.x - deck.position.x,
      dz = z + p.z - deck.position.z
    const along = dx * cos - dz * sin
    const u = along / (scale * Math.cos(tilt) * length)
    const across = (dx * sin + dz * cos) / (scale * width)
    const r2 = u * u + across * across
    if (r2 > 1.3) continue
    const height = offset + thickness * (Math.sqrt(Math.max(0, 1 - r2)) + kick * Math.min(1, u ** 8))
    // Let support roll off at the rounded edge instead of losing a whole
    // vertex at once as the sole passes over it.
    const edge = Math.max(0, r2 - 1)
    surface = Math.max(surface, deck.position.y + along * slope + height * vertical - p.y - edge * 0.72)
  }
  return { sole: -bottom, surface }
}

// The two fabric panels rotate independently. Continue their piping
// around the bend using the actual seam ends as anchors. Only change
// the arc of this small tube, leaving both panels rigid and textured.
function seam(pivot, shape, upper, lower, color, thickness) {
  const segments = 10,
    sides = 8
  const tube = new T.TorusGeometry(1, thickness, sides, segments)
  const { position, normal } = tube.attributes
  const trim = shape(pivot, tube, 0, 0, 0, 1, 1, 1, color)
  trim.name = upper.name
  trim.userData.animated = true
  trim.frustumCulled = false
  const x = new V(),
    y = new V(),
    z = new V(),
    basis = new T.Matrix4()
  const rings = Array.from({ length: sides + 1 }, (_, i) => {
    const a = (2 * Math.PI * i) / sides
    return [Math.cos(a), Math.sin(a)]
  })
  return (joint) => {
    upper.updateMatrix()
    lower.updateMatrix()
    x.copy(upper.userData.seam).applyMatrix4(upper.matrix).sub(joint)
    y.copy(lower.userData.seam).applyMatrix4(lower.matrix).sub(joint)
    const start = x.length(),
      end = y.length()
    x.normalize()
    y.normalize()
    z.crossVectors(x, y)
    const arc = Math.atan2(z.length(), x.dot(y))
    trim.visible = arc > 0.04
    if (!trim.visible) return
    y.crossVectors(z.normalize(), x)
    trim.position.copy(joint)
    trim.quaternion.setFromRotationMatrix(basis.makeBasis(x, y, z))
    for (let i = 0; i <= segments; i++) {
      const u = i / segments,
        angle = arc * u
      const cos = Math.cos(angle),
        sin = Math.sin(angle)
      const radius = T.MathUtils.lerp(start, end, u)
      for (let j = 0; j <= sides; j++) {
        const [c, s] = rings[j]
        const index = i + j * (segments + 1)
        const r = radius + thickness * c
        position.setXYZ(index, r * cos, r * sin, thickness * s)
        normal.setXYZ(index, c * cos, c * sin, s)
      }
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}

// The ankle is placed on the deck first. Solve the knee in the hip-to-ankle
// plane so the soles remain on the riding surface as the rider shifts weight.
export function skaterLeg({
  rig,
  pivot,
  shoe,
  ball,
  group,
  line,
  shape,
  shell,
  s,
  power,
  lean,
  pants,
  has,
}) {
  const width = (1 + power * 0.22 - lean * 0.112) * (pants?.fit ?? 1)
  const jogger = pants?.base || '#362939',
    piping = pants?.trim || '#ffe4ad',
    ink = '#200f28'
  function segment(rows, top) {
    const limb = group(pivot)
    limb.name = 'trouser'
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
    const stripe = path.map(([x, y, z]) => [x * 1.065, y, z * 1.103])
    line(limb, stripe, 0.057, piping)
    limb.userData.seam = new V(...(top ? stripe[0] : stripe.at(-1)))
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
  let thigh, shin, joint, bendTrim
  if (!rig) {
    thigh = segment(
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
    if (pants) legDetails({ leg: thigh, s, pants, ball, shell, line, width, has })
    shin = segment(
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
    joint = ball(pivot, 0, 0, 0, 0.289 * width, 0.264, 0.296 * width, jogger)
    joint.name = 'trouser'
    joint.userData.animated = true
    bendTrim = seam(pivot, shape, thigh, shin, piping, 0.057)
  }
  function place(part, start, end) {
    part.position.copy(start)
    const v = end.clone().sub(start)
    part.scale.y = v.length()
    part.quaternion.setFromUnitVectors(down, v.normalize())
  }
  shoe.rotation.order = 'ZXY'
  shoe.scale.set(0.848, 1.038, 0.988)
  shoe.name = s > 0 ? 'right-shoe' : 'left-shoe'
  let points = rig?.sole
  return function solve({ hips, stand, ride, deck, air, motion, agile, endurance }) {
    const { swing, step, run, sit } = motion
    const right = s > 0
    const stride = ride ? (right ? 1 : 0) : s
    const rock = 4 * stand * (1 - stand)
    // Let the sole carry weight while the other foot recovers. The free
    // heel rises before the knee comes through, then the toes level out.
    const stepping = rig && !ride
    const phase = run ? (s * step) / run : 0
    const recovery = stepping ? run * T.MathUtils.smoothstep(phase, -0.353, 0.96) : 0
    const travel = T.MathUtils.smoothstep(phase, -0.35, 0.53)
    const tuck = stepping ? motion.tuck : 0
    const heel = recovery * (run ? 0.5 - (s * swing) / (2 * run) : 0)
    // Keep the planted foot on the deck. The pushing foot follows a loop
    // beside the wheels with its recovery stroke above the ground.
    // Keep a runner's lead foot planted between poses. Narrow the stance
    // in the air or when stepping into a run, never in the deck solver.
    const lead = rig && !ride ? endurance * (1 - run - sit - tuck) : 0
    const spacing =
      (rig ? 0.544 : 0.534) + agile * (stepping ? 0.212 : 0.153) * (1 - stand - run) - 0.111 * lead
    const x =
      s * (spacing - (stepping ? 0.147 * run : 0) - 0.087 * tuck) +
      (right ? 0.139 : -0.342) * stand +
      (ride ? (right ? 0.244 : 0.149) * run : 0)
    const angle = right ? stand * (rig ? 0.18 : 0.062) : 0
    const z =
      0.015 +
      s * 0.267 * lead +
      (right ? 0.14 : -0.056) * stand +
      stride * swing * (ride ? 0.71 : stepping ? 0.423 * travel : 0.528) -
      0.189 * heel +
      (right ? -0.328 : 0.187) * tuck +
      T.MathUtils.smoothstep(sit, rig ? 0.26 : 0, rig ? 0.96 : 0.79) * 1.319 +
      (ride && !right ? 0.168 * run : 0)
    points ??= solePoints(shoe)
    shoe.rotation.set(
      -sit * 0.916 -
        stride * swing * (stepping ? 0.146 * travel : 0.197) -
        (right ? (rig ? 0.343 : 0.094) * stand : 0) +
        0.51 * heel +
        (right ? 0.36 : 0.177) * tuck,
      s * (0.433 + (right ? 0.192 : 0.208) * stand - 0.313 * run - 0.238 * sit),
      angle,
    )
    const { sole, surface } = contact(points, shoe.quaternion, x, z, deck)
    let y =
      sole + air + (rig ? 0.355 * recovery + (right ? 0.173 : 0.306) * tuck : 0.142 * (run + step * s))
    if (ride && deck.scale.x > 0.001) {
      const floor = sole - 0.282
      const flat = deck.position.y + 0.068 * deck.scale.y + sole
      // Hold the heels up until they clear the rim before settling onto the floor.
      const lower = T.MathUtils.smoothstep(sit, rig ? 0.602 : 0.43, 1)
      const offDeck = right ? run : stand
      const height = T.MathUtils.lerp(flat, floor, Math.min(1, offDeck + lower))
      // Plant the lead foot before the pushing foot leaves the deck.
      const recovery = right
        ? 0.226 * (run + step) + 0.27 * rock * run
        : 0.266 * rock * (rig ? 1 - T.MathUtils.smoothstep(run, 0.13, 0.567) : 1)
      // Transfer support before the board disappears for a bar or handstand move.
      const support = T.MathUtils.smoothstep(deck.scale.x, 0.001, 0.66)
      y = Math.max(surface, T.MathUtils.lerp(y, height + recovery, support))
    }
    const ankle = new V(x, y, z)
    if (rig && !ride) {
      const footLift = right ? motion.stepR : motion.stepL
      ankle.y += footLift
      // Only a raised shoe can travel. During the finish-line hop both
      // shoes have clearance, then meet the same marks on landing.
      ankle.x += motion.stepWide * Math.min(1, footLift / 0.24)
      ankle.z += s * motion.leadFoot * Math.min(1, (footLift + motion.popUp) / 0.282)
      shoe.rotation.x += 0.57 * footLift
      ankle.z += 0.694 * motion.seated
      ankle.x += s * (0.105 * motion.kick + 0.16 * motion.inversion)
      ankle.y += 0.14 * motion.kick * (s > 0 ? 1 : 0.27) + 0.325 * motion.leanLeg * (s > 0 ? 1 : 0)
      ankle.z += s * (0.19 * motion.kick + 1.26 * motion.leanLeg)
      shoe.rotation.x += 0.345 * motion.kick + 0.64 * motion.inversion
    }
    const hip = new V(s * (rig ? 0.289 : 0.165) + 0.116 * stand, -0.033 - 0.176 * stand, 0)
      .applyQuaternion(hips.quaternion)
      .add(hips.position)
    const axis = ankle.clone().sub(hip)
    const reach =
      ((rig && !ride ? 0.722 : 0.836) + (right ? 0.034 : -0.023) * stand) ** 2 - axis.lengthSq() * 0.25
    // Smooth the straight-leg limit to keep the knee from snapping on contact.
    const bend = Math.sqrt(0.003 + 0.5 * (reach + Math.hypot(reach, 0.031)))
    axis.normalize()
    const dir = new V(
      s * 0.327 + (right ? 0.235 : -0.125) * stand,
      (right ? stand * 2.13 : 0) + 1.4 * sit,
      1 - (right ? 0.048 : 0.254) * stand,
    )
    dir.addScaledVector(axis, -dir.dot(axis)).normalize()
    const knee = hip
      .clone()
      .lerp(ankle, 0.5 - (right ? 0.103 : 0.082) * stand)
      .addScaledVector(dir, bend)
    shoe.position.copy(ankle)
    if (rig) return rig.leg(s, hip, knee, shoe)
    place(thigh, hip, knee)
    place(shin, knee, ankle)
    joint.position.copy(knee)
    bendTrim(knee)
  }
}

export function skaterArm({
  rig,
  pivot,
  torso,
  arm,
  group,
  ball,
  line,
  shape,
  shell,
  has,
  kind,
  coat,
  shirt,
  fur,
  tip,
  s,
  power,
  lean,
}) {
  const wrist = group(pivot)
  wrist.name = s > 0 ? 'right-wrist' : 'left-wrist'
  const jacket = has('lime') || coat
  const width = 1 + power * 0.296 - lean * 0.138
  const ink = '#230f26',
    stripe = coat?.trim || '#ffe8b1'
  function segment(top) {
    const limb = group(pivot)
    if (jacket || (top && shirt)) limb.name = 'sleeve'
    const fabric = jacket ? coat?.sleeve || '#10503d' : top && shirt ? shirt : fur
    const rolled = coat ? (has('relay') ? 0.38 : 0.692) : s > 0 ? 0.329 : 0.652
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
      const onSleeve = rows
        .slice(1, top ? -1 : -3)
        .map(([y, r]) => [s * 0.656 * r * w, y, r * w * 0.728])
      line(
        limb,
        onSleeve.map(([x, y, z]) => [x * 0.96, y, z * 0.933]),
        0.086,
        ink,
      )
      const trim = onSleeve.map(([x, y, z]) => [x * 1.033, y, z * 1.096])
      line(limb, trim, 0.058, stripe)
      limb.userData.seam = new V(...(top ? trim[0] : trim.at(-1)))
      if (top) {
        if (coat && !has('hood'))
          for (const y of [-0.692, -0.502])
            shell(
              limb,
              [
                [y, 0.319 * w, 0.32 * w],
                [y + 0.1, 0.33 * w, 0.33 * w],
              ],
              y < -0.6 ? coat.trim : coat.base,
            )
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
    if (!top) {
      const forearm = group(limb)
      forearm.name = 'forearm'
      shell(
        forearm,
        [
          [-1.07, 0.128, 0.139],
          [-0.872, 0.152, 0.151],
          [cuff, 0.18, 0.179],
        ],
        jacket && kind === 'raccoon' ? '#d48873' : fur,
      )
    }
    return limb
  }
  let upper, lower, bendTrim, fingers
  if (!rig) {
    upper = segment(true)
    lower = segment(false)
    bendTrim = jacket ? seam(pivot, shape, upper, lower, stripe, 0.058) : null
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
    fingers = group(wrist, 0, -0.076, 0.039)
    for (let i = -1; i < 3; i++) {
      const x = (i - 0.5) * 0.081
      const y = -0.176 + Math.abs(x) * 0.24
      ball(fingers, x, y + 0.076, 0.009, 0.045, 0.112, 0.103, ink)
      ball(
        fingers,
        x,
        y + 0.038,
        0.051,
        0.033,
        0.074,
        0.074,
        kind === 'raccoon' ? '#d58d7b' : kind === 'cat' ? '#fff1c7' : fur,
      )
    }
    ball(wrist, -s * 0.162, -0.056, 0.104, 0.056, 0.106, 0.064, tip)
  }
  function orient(node, start, end) {
    const v = end.clone().sub(start)
    node.position.copy(start)
    node.scale.y = v.length()
    node.quaternion.setFromUnitVectors(down, v.normalize())
  }
  const drive = new V(),
    forearm = new V(),
    chest = new T.Quaternion(),
    guidedElbow = new V()
  const tucked = new T.Quaternion().setFromEuler(new T.Euler(0.555, s * 0.382, -s * 1.533, 'YZX'))
  const opening = new V()
  // Specify both segments of the arm during athletic moves. An elbow
  // pole alone becomes ambiguous as the hand sweeps past the shoulder.
  function swingArm(hand, weight, spread, armAngle, outward, foreAngle) {
    spread = T.MathUtils.clamp(spread, -0.478, 0.478)
    outward = T.MathUtils.clamp(outward, -0.453, 0.453)
    const length = Math.sqrt(0.479 ** 2 - spread ** 2)
    drive
      .set(s * spread, -length * Math.cos(armAngle), length * Math.sin(armAngle))
      .applyQuaternion(rig.chestRotation)
    const reach = Math.sqrt(0.454 ** 2 - outward ** 2)
    forearm
      .set(s * outward, -reach * Math.cos(foreAngle), reach * Math.sin(foreAngle))
      .applyQuaternion(rig.chestRotation)
    hand.addScaledVector(drive, weight).addScaledVector(forearm, weight)
    guidedElbow.addScaledVector(drive, weight)
  }
  function solve({ hips, motion, stand, breath, rise, snackPoint, snackSize }) {
    const { ease, run, swing, hello, eat, flex, lift, jump, stretch, bend, nap, wave, waveHeight } =
      motion
    const shoulder = pivot.worldToLocal(arm.localToWorld(new V()))
    const atRest = 1 - ease + (s < 0 ? hello + motion.Nod : 0) + motion.Scout
    const tuck = rig?.pockets ? atRest * (s > 0 ? 1 - stand : 1) : 0
    const ready = rig && !rig.pockets ? rig.endurance * (1 - ease) : 0
    const hand = new V((s * torso.scale.x * 0.127) / 0.617, -0.565, 0.466)
    if (rig?.pockets) hand.copy(rig.pocket(s, opening, tuck)).sub(shoulder)
    else if (rig) {
      // The hips move laterally under the shoulders. Let an open paw
      // hang outside the thigh and allow for the cargo pocket flaps.
      const x = s * rig.palmOffset + 0.866 * hips.position.x - shoulder.x
      hand.set(x, -0.922 + 0.019 * breath, 0.166)
    }
    if (s > 0) hand.lerp(new V(0.067, -0.301 + 0.021 * breath, 0.846), stand)
    hand.multiplyScalar(rig ? atRest - ready : 1 - ease + (s < 0 ? hello : 0))
    function add(x, y, z) {
      hand.x += x
      hand.y += y
      hand.z += z
    }
    let foreAngle = 0
    guidedElbow.setScalar(0)
    // Let the arm opposite the runner's forward foot rest in a soft
    // bend. Pocketed hands and the skate stance keep their own targets.
    const restAngle = (s < 0 ? 1.688 : 0.602) + 0.054 * breath
    if (ready)
      swingArm(
        hand,
        ready,
        0.266 * rig.armWidth,
        s < 0 ? 0.19 : -0.553,
        s < 0 ? -0.138 : 0.218,
        restAngle,
      )
    if (rig && run) {
      // Swing a bent arm opposite the leading leg in the rotated ribcage
      // frame. The old wrist target folded the elbow through the jacket.
      const phase = (s * swing) / run
      const armAngle = -0.296 - 1.008 * phase
      foreAngle = 1.633 - 0.899 * phase + (0.078 * s * motion.step) / run
      const spread = (0.257 + 0.093 * (1 - phase * phase)) * rig.armWidth
      swingArm(hand, run, spread, armAngle, (0.127 * phase - 0.023) * rig.armWidth, foreAngle)
    } else if (run)
      add(s * 0.174 * run, -0.271 * run - 0.18 * s * swing, 0.284 * run - 0.449 * s * swing)
    if (s > 0 && hello)
      add(0.797 * hello + 0.125 * wave, 0.48 * hello + 0.075 * waveHeight, 0.41 * hello)
    if (rig && flex) {
      // Keep the elbow just outside the ribcage while the weight traces
      // a short arc about it. Start turning the forearm before the chest.
      const curl = lift / flex
      const spread = (0.294 + 0.018 * curl) * rig.armWidth
      swingArm(hand, flex, spread, 0.103 + 0.34 * curl, 0.118 - 0.144 * curl, 0.868 + 1.542 * curl)
    } else if (flex) add(s * (0.226 * flex + 0.145 * lift), -0.481 * flex + 0.829 * lift, 0.506 * flex)
    if (rig && jump) {
      const wind = motion.wind / jump,
        sweep = motion.sweep / jump,
        tuck = motion.tuck / jump
      // Lead with one paw and let the other trail. Retract toward the
      // pockets only after the knees have taken the landing.
      const drift = motion.bound * tuck
      const spread = T.MathUtils.lerp(
        0.294 * rig.armWidth + (s > 0 ? 0.026 : 0.074) * sweep,
        0.449,
        drift,
      )
      const angle = -0.236 - 1.024 * wind + (s > 0 ? 2.16 : 1.55) * sweep - 0.47 * drift
      const lower = 0.737 - 0.793 * wind + (s > 0 ? 1.99 : 1.48) * sweep + 0.12 * tuck - 0.54 * drift
      const outward = T.MathUtils.lerp(0.081 + (s > 0 ? 0.063 : 0.196) * sweep, 0.386, drift)
      swingArm(hand, jump, spread, angle, outward, lower)
    } else if (jump) add(s * (0.534 * jump + rise * 1.67), -0.458 * jump + rise * 2.082, 0.029 * jump)
    if (stretch) add(s * 0.773 * stretch, 0.072 * stretch + 0.182 * bend, -0.018 * stretch)
    if (nap) add(s * 0.218 * nap, -0.754 * nap, -0.081 * nap)
    if (eat && snackPoint) {
      add(
        (snackPoint.x - shoulder.x + s * (0.136 + 0.164 * snackSize)) * eat,
        (snackPoint.y - shoulder.y - 0.056) * eat,
        (snackPoint.z - shoulder.z - 0.043) * eat,
      )
    }
    if (rig) {
      const { Nod = 0, Sidebeat = 0, beat = 0 } = motion
      // Pull the hand clear of the pocket before lifting it. A straight
      // interpolation to the brim passes close to the shoulder and
      // forces the elbow to fold through itself halfway up.
      const liftOut = 4 * (1 - ease)
      // The overall ease can stay at one throughout a move-to-move transition.
      // Keep the brim reach clear even when there is no intervening idle pose.
      const brim = 4 * (1 - Nod) * motion.saluteReach
      if (s > 0) add(0.128 * brim, 0, 0.446 * brim)
      const reachOut = (stretch + (s > 0 ? hello : 0) + Sidebeat + flex + run + jump) * liftOut
      add(s * (0.08 * reachOut + 0.121 * (run + jump) * liftOut), 0, 0.166 * reachOut)
      if (Nod && s > 0) {
        const reach = motion.saluteReach
        hand.addScaledVector(rig.salute.clone().sub(shoulder), reach)
        const chestReach = (motion.tie + motion.oath) / Nod
        add(
          (0.47 - 0.252 * chestReach) * (Nod - reach),
          (-0.219 - 0.163 * chestReach) * (Nod - reach),
          (0.498 + 0.036 * chestReach) * (Nod - reach),
        )
        add(
          0.084 * liftOut * reach * chestReach,
          -0.159 * liftOut * reach * chestReach,
          0.035 * liftOut * reach * chestReach,
        )
      }
      if (Sidebeat)
        add(s * 0.484 * Sidebeat + 0.136 * beat, -0.172 * Sidebeat + s * 0.392 * beat, 0.466 * Sidebeat)
    }
    if (rig && motion.flair) {
      const prefix = s > 0 ? 'r' : 'l'
      const offset = drive
        .set(motion[prefix + 'X'], motion[prefix + 'Y'], motion[prefix + 'Z'])
        .applyQuaternion(rig.chestRotation)
      if (motion.rings) {
        const grip = forearm.set(1.088 * s, 3.027, 0.49).sub(shoulder)
        offset.lerp(grip.multiplyScalar(motion.rings), T.MathUtils.smoothstep(motion.rings, 0.43, 1))
      }
      hand.add(offset)
      add(s * 0.136 * motion.flair * (1 - motion.flair), 0, 0.84 * motion.flair * (1 - motion.flair))
    }
    hand.add(shoulder)
    // Slide across the opening first, then raise and turn the paw. The
    // same path in reverse guides the fingertips back under the welt.
    const slide = T.MathUtils.smoothstep(tuck, 0.16, 0.958)
    if (slide) {
      const out = T.MathUtils.smoothstep(1 - tuck, 0, 0.214)
      opening.x += s * 0.23 * out
      opening.z += 0.19 * eat - 0.035 * out
      hand.lerp(opening, slide)
    }
    const axis = hand.clone().sub(shoulder)
    const extension = ((rig ? 0.449 : 0.528) + 0.075 * stand) ** 2 - axis.lengthSq() * 0.25
    // Round the extension limit, so an arm passing through full reach
    // doesn't snap back to a bent elbow on the next frame.
    const reach = Math.sqrt(
      rig ? 0.002 + 0.5 * (extension + Math.hypot(extension, 0.021)) : Math.max(0.003, extension),
    )
    axis.normalize()
    const pole = new V(s * 1.5, s > 0 ? 0.91 : 0.37, -0.628)
    if (rig) {
      pole.z -= 0.64 * (1 - ease)
      pole.y -= 1.4 * motion.Nod + 2.71 * motion.flair
      pole.x += s * motion.flair
      pole.z += 0.51 * motion.flair
      if (s > 0) {
        pole.y -= 3.3 * (motion.tie + motion.oath)
        pole.z += 1.38 * (motion.tie + motion.oath)
      }
    }
    // The waving elbow stays below the paw. During a curl it tucks
    // under the weight instead of drifting up in front of the face.
    if (s > 0) pole.y -= hello * 2.7
    pole.y -= flex * 1.84 + (rig ? motion.sweep * 2.44 : jump * 0.68)
    pole.z += flex * 0.944
    pole.addScaledVector(axis, -pole.dot(axis)).normalize()
    const elbow = shoulder.clone().lerp(hand, 0.52).addScaledVector(pole, reach)
    const guided = rig ? run + jump + flex + ready : 0
    if (guided) elbow.lerp(shoulder, guided).add(guidedElbow)
    if (!rig) orient(upper, shoulder, elbow)
    if (!rig) orient(lower, elbow, hand)
    bendTrim?.(elbow)
    wrist.position.copy(hand)
    const greeting = s > 0 ? hello : 0
    const relaxed = s > 0 ? -0.245 : 0.61
    // Reset all axes before applying this frame's chest rotation.
    if (rig) wrist.rotation.set(0, 0, 0)
    wrist.rotation.z =
      T.MathUtils.lerp(relaxed, (rig ? -Math.PI : Math.PI) - 0.14, greeting) -
      (s > 0 ? 0.38 * (wave * 0.825 + waveHeight * 0.565) : 0) +
      s * (lift * 0.34 + (rig ? 0.46 * motion.sweep : rise * 4.5) + stretch * 1.15)
    if (rig) {
      if (!rig.pockets) wrist.rotation.z += (-s * 0.063 - relaxed) * atRest
      wrist.rotation.z += (-2.66 - relaxed) * (s > 0 ? motion.saluteReach || 0 : 0)
      wrist.rotation.x = 0.62 * motion.wind - 0.553 * jump - (s > 0 ? 2.04 : 1.61) * motion.sweep
      wrist.rotation.x -= restAngle * ready
      wrist.rotation.z -= relaxed * jump
      if (run) {
        wrist.rotation.x -= foreAngle * run
        wrist.rotation.z = T.MathUtils.lerp(wrist.rotation.z, -s * 0.24, run)
      }
      if (flex) {
        wrist.rotation.x -= 0.868 * flex + 1.542 * lift
        wrist.rotation.z -= relaxed * flex + s * (0.34 * lift - 0.063 * flex)
        wrist.rotation.y = -s * (0.34 * flex - 0.06 * lift)
      }
      if (s > 0 && (motion.tie || motion.oath)) {
        const weight = (motion.saluteReach * (motion.tie + motion.oath)) / motion.Nod
        wrist.rotation.z += 0.88 * weight
        wrist.rotation.y -= 0.43 * weight
        wrist.quaternion.premultiply(chest.identity().slerp(rig.chestRotation, weight))
      }
      if (motion.flair) {
        wrist.rotation.x -= 0.28 * motion.flair
        wrist.quaternion.premultiply(chest.identity().slerp(rig.chestRotation, motion.flair))
      }
      if (guided) wrist.quaternion.premultiply(chest.identity().slerp(rig.chestRotation, guided))
      // Roll in the free wrist's local frame. Including the roll in the pocket
      // blend can cross 180 degrees and make slerp flip to the opposite arc.
      const pocket = Math.max(tuck, slide)
      if (pocket) wrist.quaternion.slerp(chest.copy(rig.pocketRotation).multiply(tucked), pocket)
      if (motion.flair) {
        const roll = (s > 0 ? motion.rRoll : motion.lRoll) - relaxed * motion.flair
        wrist.rotateZ(roll * (1 - pocket))
      }
      return rig.arm(s, shoulder, elbow, hand, wrist)
    }
    fingers.scale.set(1 + 0.077 * greeting, 1 + 0.533 * greeting - 0.28 * flex, 1)
    fingers.rotation.x = -flex * 0.715
  }
  return { wrist, solve }
}
