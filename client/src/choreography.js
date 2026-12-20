// Hand targets are relative to the shoulder in the moving chest frame.
// Values travel through the same cross-fade as jump, run and the Blender clips.
export const lengths = {
  sit: 5.25,
  bounce: 3.85,
  brim: 2.52,
  wash: 3.64,
  strut: 2.62,
  brace: 2.48,
  pounce: 2.42,
  spar: 2.58,
  zen: 4.85,
  flipstand: 3.46,
  bow: 2.64,
  scan: 2.83,
  drift: 3.09,
  launch: 2.12,
  watch: 2.74,
  drive: 3.32,
  solo: 3.86,
  sway: 3.62,
  pull: 3.8,
  muscle: 4.2,
  invert: 4.45,
  box: 3.56,
  record: 2.9,
}
const { sin, cos, PI } = Math
const smooth = (x) => {
  x = Math.min(1, Math.max(0, x))
  return x * x * (3 - 2 * x)
}
const fade = (t, a, b) => smooth((t - a) / (b - a))
const hold = (t, a, b, c, d) => fade(t, a, b) - fade(t, c, d)
const pop = (t, a, b) => Math.max(0, 1 - ((t - a) / b) ** 2) ** 2

export function accent(mode, t, ease, u) {
  const w = Object.hasOwn(lengths, mode) ? ease : 0
  const pose = {
    flair: w,
    lX: 0,
    lY: 0,
    lZ: 0,
    lRoll: 0,
    rX: 0,
    rY: 0,
    rZ: 0,
    rRoll: 0,
    turnChest: 0,
    dip: 0,
    tilt: 0,
    weight: 0,
    look: 0,
    nod: 0,
    cock: 0,
    close: 0,
    grin: 0,
    smile: 0,
    grip: 0,
    tailBeat: 0,
    ear: 0,
    popUp: 0,
    crunch: 0,
    kick: 0,
    leanLeg: 0,
    rings: 0,
    inversion: 0,
    stands: 0,
    hang: 0,
    gearUp: 0,
    seated: 0,
    dribble: 0,
    ball: 0,
  }
  if (!w) return pose
  function hands(left, right = [-left[0], left[1], left[2], -left[3]]) {
    ;[pose.lX, pose.lY, pose.lZ, pose.lRoll] = left
    ;[pose.rX, pose.rY, pose.rZ, pose.rRoll] = right
  }
  const cue = (values) => Object.assign(pose, values)
  const dip = pop(u, 0.52, 0.33)
  const beat = sin(t * PI * 2)
  const idle = [-0.25, -0.79, 0.23, 0.09]
  const hip = [-0.07, -0.62, 0.45, -0.54]
  const lift = hold(u, 0.18, 0.36, 0.63, 0.84)
  switch (mode) {
    case 'sit': {
      const sit = hold(u, 0.073, 0.22, 0.746, 0.939)
      hands([-0.122, -0.675, 0.451, 0.08])
      cue({
        seated: sit,
        crunch: 0.716 * sit,
        tilt: 0.081 * beat,
        look: -0.48 * lift,
        nod: 0.131 * beat,
        close: 0.932 * dip,
        smile: 0.288,
        dip: -0.093 * sit,
      })
      break
    }
    case 'bounce': {
      const cycle = 4 * Math.min(1, Math.max(0, (u - 0.18) / 0.64))
      const q = cycle % 1
      const height = 1 - 4 * Math.min(q, 1 - q) ** 2
      hands([-0.35, -0.546, 0.429, 0.027], [0.679, -0.497 + 0.268 * height, 0.334, -0.89])
      cue({
        dribble: 1,
        ball: height,
        tilt: -0.099,
        dip: 0.16,
        nod: 0.171 + 0.12 * (1 - height),
        look: 0.276,
        weight: 0.098,
        crunch: 0.163 - 0.103 * height,
        smile: 0.461,
      })
      break
    }
    case 'brim': {
      const tug = pop(u, 0.32, 0.1) + 0.64 * pop(u, 0.51, 0.092)
      hands(hip, [0.27 - 0.26 * lift, 0.15 + 0.617 * lift - 0.045 * tug, 0.65 - 0.1 * lift, -2.61])
      cue({
        nod: 0.22 * tug,
        look: -0.25,
        cock: 0.12,
        smile: 0.79,
        tailBeat: 0.19 * beat,
        ear: 0.24 * tug,
      })
      break
    }
    case 'wash': {
      const lick = pop(u, 0.29, 0.091) + pop(u, 0.47, 0.091)
      const yawn = pop(u, 0.74, 0.15)
      hands([0.11, 0.12 + 0.17 * lick, 0.79, -2.5], [0.27, -0.78, 0.11, 0.08])
      cue({
        nod: 0.15 + 0.21 * lick - 0.36 * yawn,
        look: -0.53,
        cock: 0.094 * beat,
        grin: 0.38 * lick + yawn,
        close: 0.36 + 0.54 * lick + 0.59 * yawn,
        ear: 0.22 * yawn,
        tailBeat: 0.09 * beat,
      })
      break
    }
    case 'strut': {
      const adjust = pop(u, 0.31, 0.12) + 0.59 * pop(u, 0.5, 0.1)
      hands([0.218 - 0.064 * adjust, -0.148 + 0.112 * adjust, 0.48, -2.41])
      cue({
        turnChest: 0.36 * beat,
        look: -0.41 - 0.19 * beat,
        nod: -0.11 + 0.12 * adjust,
        cock: 0.108,
        tailBeat: 0.36 * sin(u * PI * 3),
        smile: 0.72,
        tilt: 0.08,
        weight: 0.1,
      })
      break
    }
    case 'brace':
    case 'bow': {
      const formal = mode === 'bow'
      const press = hold(u, 0.18, 0.35, 0.64, 0.77)
      const palm = 0.27 + 0.224 * press
      hands([palm, -0.14 + 0.1 * press, 0.586, formal ? -2.94 : -1.6], [-palm, -0.14, 0.59, 1.56])
      cue({
        dip: formal ? 0.395 * dip : 0.075,
        nod: formal ? 0.19 * dip : 0.17 * beat,
        grip: formal ? 0 : press,
        look: -0.22,
        close: formal ? 0.93 * dip : 0.18,
        crunch: formal ? 0.128 * dip : 0,
        ear: 0.11 * press,
      })
      break
    }
    case 'pounce':
    case 'launch':
    case 'record': {
      const flight = mode === 'launch'
      const joy = mode === 'pounce'
      const bounce = flight ? pop(u, 0.5, 0.224) : pop(u, 0.336, 0.135) + pop(u, 0.67, 0.133)
      const crouch = flight
        ? pop(u, 0.218, 0.14) + 0.82 * pop(u, 0.781, 0.124)
        : pop(u, 0.177, 0.084) + 0.81 * pop(u, 0.503, 0.072) + 0.63 * pop(u, 0.82, 0.078)
      const fist = [0.39, 0.24 + 0.48 * bounce, 0.34, -2.51]
      hands(
        joy
          ? [-0.236, 0.05 + 0.34 * bounce, 0.563, -2.95]
          : flight
            ? [-0.38, -0.69, 0.06, 0.33]
            : [-0.48, 0.47 + 0.14 * bounce, 0.245, -2.48],
        joy ? [0.236, 0.03 + 0.36 * bounce, 0.562, 2.93] : fist,
      )
      cue({
        popUp: (flight ? 0.365 : joy ? 0.222 : 0.204) * bounce,
        crunch: 0.23 * crouch,
        dip: 0.19 * crouch - 0.14 * bounce,
        nod: -0.16 * bounce,
        smile: 0.84,
        grin: joy ? 0.96 : 0.62,
        ear: 0.27 * (crouch - bounce),
        tailBeat: joy ? 0.34 * sin(t * 16) : 0.13 * beat,
        kick: bounce,
        tilt: flight ? -0.13 * bounce : 0.079 * beat,
        grip: joy ? 0 : 1,
        gearUp: bounce,
      })
      break
    }
    case 'spar':
    case 'box': {
      const jab = pop(u, 0.286, 0.089) + pop(u, 0.61, 0.094)
      const cross = pop(u, 0.454, 0.095) + (mode === 'box' ? pop(u, 0.79, 0.084) : 0)
      hands(
        [0.016 + 0.08 * jab, 0.13 - 0.13 * jab, 0.46 + 0.43 * jab, -2.51 + 1.07 * jab],
        [-0.016 - 0.09 * cross, 0.147 - 0.094 * cross, 0.471 + 0.417 * cross, 2.56 - 1.08 * cross],
      )
      cue({
        turnChest: 0.49 * (jab - cross),
        weight: 0.105 * (cross - jab),
        dip: 0.09 + 0.105 * (jab + cross),
        tilt: 0.07 * beat,
        look: -0.23 + 0.31 * (cross - jab),
        nod: -0.06,
        smile: 0.47,
        grin: 0.31 * (jab + cross),
        crunch: 0.083 + 0.068 * beat,
        grip: 1,
      })
      break
    }
    case 'zen': {
      const inhale = 0.5 - 0.5 * cos(u * PI * 2)
      hands([-0.18, -0.42 + 0.26 * inhale, 0.56, -1.47])
      cue({
        close: lift,
        nod: 0.18 - 0.31 * inhale,
        dip: 0.112 - 0.14 * inhale,
        look: -0.22,
        ear: 0.26 * inhale,
        crunch: 0.18 - 0.12 * inhale,
        smile: 0.43,
      })
      break
    }
    case 'scan': {
      const search = hold(u, 0.34, 0.56, 0.63, 0.82)
      hands(idle, [0.16, 0.35 + 0.34 * lift, 0.478, -2.96])
      cue({
        look: -0.49 + 0.72 * search,
        nod: -0.14 + 0.29 * search,
        turnChest: -0.31 + 0.46 * search,
        cock: 0.095 * beat,
        smile: 0.42,
      })
      break
    }
    case 'drift':
    case 'watch': {
      if (mode === 'watch') {
        hands([0.23, -0.243, 0.62, -1.59], [-0.4, -0.115 + 0.082 * beat, 0.62, 1.57])
        cue({ turnChest: 0.195, look: -0.361, nod: 0.47 * lift, cock: 0.13, grip: 0.45, smile: 0.45 })
      } else {
        hands([0.13, -0.09 + 0.33 * beat, 0.76, -1.66], [-0.13, -0.09 - 0.33 * beat, 0.76, 1.66])
        cue({
          turnChest: -0.32 * beat,
          tilt: -0.26 * beat,
          look: -0.2 - 0.3 * beat,
          nod: -0.15,
          dip: 0.23,
          weight: 0.134 * beat,
          grip: 1,
          crunch: 0.21,
        })
      }
      break
    }
    case 'drive': {
      const turn = -0.74 * hold(u, 0.15, 0.37, 0.398, 0.58) + 0.85 * hold(u, 0.442, 0.608, 0.75, 0.93)
      hands(
        [0.428 + 0.34 * turn, -0.59 + 0.92 * turn * turn, 0.425, -1.65],
        [-0.417 + 0.3 * turn, -0.48 + 0.92 * turn * turn, 0.49, 1.59],
      )
      cue({
        turnChest: turn,
        tilt: 0.151 * turn,
        nod: 0.28 - 0.54 * turn,
        look: -0.26 + 0.2 * turn,
        dip: 0.15 - 0.1 * turn,
        weight: 0.164 * turn,
        grip: 1,
      })
      break
    }
    case 'solo': {
      const jam = sin(t * 14.15)
      hands([-0.27, -0.07 + 0.158 * beat, 0.514, -1.72], [-0.278, -0.32 + 0.216 * jam, 0.629, 1.54])
      cue({
        turnChest: 0.208,
        tilt: 0.127 * beat,
        nod: 0.34 * beat,
        weight: 0.16 * beat,
        grin: 0.78,
        close: 0.61 + 0.28 * beat,
        grip: 0.66,
        crunch: 0.116 + 0.086 * jam,
      })
      break
    }
    case 'sway': {
      hands(
        [-0.46, -0.33 + 0.21 * beat, 0.388, -0.74],
        [0.45 + 0.112 * beat, 0.31, 0.422, -2.72 + 0.57 * sin(t * 8)],
      )
      cue({
        tilt: 0.22 * beat,
        weight: 0.19 * beat,
        turnChest: 0.25 * beat,
        grin: 0.64,
        close: 0.72 * dip,
        cock: -0.14 * beat,
        tailBeat: 0.23 * beat,
        crunch: 0.083 * beat * beat,
      })
      break
    }
    case 'muscle':
    case 'pull': {
      const press = mode === 'muscle'
      const up = hold(u, 0.22, 0.52, 0.6, 0.837)
      const effort = press ? 0 : 0.052 * sin(t * 24) * up
      hands([-0.36, 0.54, 0.42, -2.91])
      cue({
        rings: 1,
        hang: (press ? 1.196 : 0.702) * up + effort,
        popUp: 0.086 * lift,
        crunch: 0.132 * pop(u, 0.177, 0.094) + 0.071 * pop(u, 0.88, 0.082),
        grip: 1,
        look: -0.24,
        nod: -0.23 + 0.27 * up,
        dip: -0.12 + 0.244 * up,
        close: 0.54 * up,
        grin: 0.314 * up,
        kick: up,
      })
      break
    }
    case 'invert':
    case 'flipstand': {
      const rise = hold(u, 0.179, 0.43, 0.623, 0.852)
      hands([-0.36, -0.45 + 1.235 * rise, 0.52 - 0.41 * rise, -0.67 - 2.24 * rise])
      cue({
        stands: 1,
        inversion: rise,
        crunch: 0.38 * pop(u, 0.16, 0.13) + 0.29 * pop(u, 0.87, 0.098),
        look: -0.23,
        nod: -0.24 * rise,
        leanLeg: sin(rise * PI) * 0.57,
        smile: 0.52,
        grip: 0.56,
        tailBeat: 0.16 * beat,
      })
      break
    }
  }
  for (const key in pose) if (key !== 'flair') pose[key] *= w
  return pose
}
