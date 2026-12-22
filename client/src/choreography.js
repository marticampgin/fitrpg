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
  crowdwave: 3.26,
  stepout: 4.08,
  press: 4.22,
  relay: 3.85,
  crane: 4.93,
  rally: 3.64,
  stride: 3.18,
  shuffle: 3.87,
}
const { sin, cos, PI } = Math
const smooth = (x) => {
  x = Math.min(1, Math.max(0, x))
  return x * x * (3 - 2 * x)
}
const fade = (t, a, b) => smooth((t - a) / (b - a))
const hold = (t, a, b, c, d) => fade(t, a, b) - fade(t, c, d)
const pop = (t, a, b) => Math.max(0, 1 - ((t - a) / b) ** 2) ** 2

export function accent(mode, t, ease, u, practice = 0) {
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
    squeeze: 0,
    stepL: 0,
    stepR: 0,
    stepWide: 0,
    leadFoot: 0,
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
    case 'crowdwave': {
      // The leading wrist starts the ripple. Knees settle before the arms on the return.
      const rise = hold(u, 0.19, 0.387, 0.604, 0.842)
      const reach = pop(u, 0.41, 0.122) + 0.76 * pop(u, 0.6, 0.115)
      const load = pop(u, 0.177, 0.142) + 0.65 * pop(u, 0.81, 0.128)
      const wave = sin((u - 0.35) * PI * 6) * rise
      const hand = (s) => {
        const w = hold(u - 0.043 * s, 0.175, 0.427, 0.62, 0.86)
        return [
          s * (0.238 + 0.26 * w + 0.126 * reach) + 0.096 * wave,
          -0.62 + 1.184 * w + 0.139 * reach,
          0.335 + 0.181 * load - 0.064 * w,
          s * (0.725 + 1.972 * w) - 0.196 * wave,
        ]
      }
      hands(hand(-1), hand(1))
      cue({
        grin: 0.88 * rise,
        weight: 0.096 * wave,
        turnChest: -0.166 * wave,
        tilt: -0.094 * wave,
        dip: 0.146 * load - 0.084 * rise,
        nod: -0.173 * reach + 0.093 * load,
        look: 0.217 * wave,
        ear: -0.162 * reach,
        tailBeat: -0.164 * rise + 0.094 * wave,
        crunch: 0.182 * load,
      })
      break
    }
    case 'stepout': {
      // Two steps on alternating support feet, then a coordinated diagonal point.
      const left = pop(u, 0.233, 0.123)
      const right = pop(u, 0.464, 0.122)
      const step = left - right
      const set =
        pop(u, 0.125, 0.095) + pop(u, 0.352, 0.091) + pop(u, 0.574, 0.084) + 0.66 * pop(u, 0.862, 0.081)
      const swing = hold(u, 0.116, 0.209, 0.483, 0.595)
      const hit = hold(u, 0.546, 0.683, 0.769, 0.904)
      const flick = pop(u, 0.692, 0.091)
      const arm = (s) => [
        s * (0.246 + 0.116 * swing + (s > 0 ? 0.44 : -0.151) * hit) + 0.11 * step,
        -0.552 + 0.261 * swing + s * 0.284 * step + (s > 0 ? 1.032 : -0.021) * hit + 0.081 * flick,
        0.346 + 0.146 * swing + (s < 0 ? 0.132 : -0.167) * hit + 0.084 * step * s,
        s * (0.707 + 0.527 * swing + (s > 0 ? 1.402 : -0.21) * hit) + 0.594 * step,
      ]
      hands(arm(-1), arm(1))
      cue({
        stepL: 0.282 * left,
        stepR: 0.282 * right,
        stepWide: 0.278 * step,
        leadFoot: -0.171 * step,
        turnChest: -0.3 * step + 0.265 * hit,
        tilt: -0.136 * step + 0.137 * hit,
        weight: 0.176 * step - 0.11 * hit,
        crunch: 0.137 * set,
        dip: 0.124 * set - 0.082 * hit,
        nod: 0.104 * set - 0.112 * hit,
        cock: -0.14 * hit,
        look: -0.22 * hit + 0.216 * step,
        ear: -0.166 * flick,
        smile: swing,
        grin: 0.92 * hit,
        tailBeat: -0.194 * hit + 0.129 * step,
      })
      break
    }
    case 'press': {
      // Sink to catch the imaginary bar, then drive it up twice.
      // Keep the paws outside the ear line through the overhead hold.
      const rack = hold(u, 0.07, 0.24, 0.78, 0.93)
      const sink = pop(u, 0.21, 0.112) + pop(u, 0.488, 0.102)
      const first = hold(u, 0.22, 0.328, 0.371, 0.474)
      const second = hold(u, 0.49, 0.606, 0.708, 0.816)
      const raise = first + second
      const drive = pop(u, 0.27, 0.075) + pop(u, 0.54, 0.075)
      const arm = (s) => [
        s * (0.25 + 0.13 * rack + 0.108 * raise),
        -0.58 + 0.666 * rack + 0.56 * raise + 0.104 * second * practice,
        0.39 + 0.15 * rack - 0.36 * raise,
        s * (0.78 + 1.81 * rack + 0.33 * raise),
      ]
      hands(arm(-1), arm(1))
      cue({
        grip: rack,
        squeeze: raise,
        crunch: 0.244 * sink,
        turnChest: -0.165 * first + 0.225 * second,
        dip: 0.142 * sink - 0.102 * raise,
        nod: 0.174 * sink - 0.26 * raise,
        look: -0.167 * second,
        ear: -0.18 * drive,
        tailBeat: 0.142 * sink - 0.157 * raise,
        close: 0.73 * drive,
        smile: 0.94 * second,
      })
      break
    }
    case 'relay': {
      // Three gathering steps, a high knee and an open hand to pass the baton.
      const ready = pop(u, 0.145, 0.139)
      const run = hold(u, 0.124, 0.213, 0.478, 0.578)
      const step = sin((u - 0.137) * PI * 9.55) * run
      const reach = hold(u, 0.55, 0.652, 0.719, 0.836)
      const finish = hold(u, 0.525, 0.636, 0.705, 0.807)
      const load = pop(u, 0.546, 0.066) + pop(u, 0.826, 0.086)
      const drive = (s) => [
        s * (0.27 + 0.115 * run + 0.133 * finish),
        -0.44 + 0.29 * s * step + (s > 0 ? 0.616 : -0.24) * reach,
        0.435 + 0.249 * s * step + (s > 0 ? 0.328 : -0.337) * reach,
        s * (0.69 + 0.561 * run + 0.889 * reach),
      ]
      hands(drive(-1), drive(1))
      cue({
        stepL: 0.282 * Math.max(0, step) ** 2 + (0.395 + 0.11 * practice) * finish,
        stepR: 0.282 * Math.max(0, -step) ** 2,
        leadFoot: -0.235 * step - 0.32 * finish,
        turnChest: 0.28 * step + 0.381 * reach,
        weight: 0.079 * step + 0.177 * finish,
        dip: 0.28 * ready + 0.14 * run + 0.098 * reach,
        grip: run,
        crunch: 0.178 * ready + 0.115 * run + 0.133 * load,
        nod: -0.156 * ready - 0.104 * reach,
        look: -0.278 * reach,
        grin: 0.87 * reach,
        ear: -0.181 * reach,
        tailBeat: 0.149 * step - 0.18 * reach,
      })
      break
    }
    case 'crane': {
      // Transfer the weight first. Keep a little counter-motion in the
      // wrists and tail until the lifted foot is back on the ground.
      const settle = hold(u, 0.09, 0.25, 0.782, 0.92)
      const float = hold(u, 0.216, 0.419, 0.666, 0.81)
      const wing = hold(u, 0.176, 0.39, 0.704, 0.865)
      const sway = sin((u - 0.39) * PI * 4) * wing
      const arm = (s) => [
        s * (0.236 + (0.541 + 0.071 * practice) * wing),
        -0.658 + 0.81 * wing + s * (0.23 * float + 0.068 * sway),
        0.324 - 0.102 * wing + 0.102 * s * sway + (s < 0 ? 0.206 * float : 0),
        s * (0.58 + 0.942 * wing) + 0.415 * float,
      ]
      hands(arm(-1), arm(1))
      cue({
        weight: -0.241 * settle,
        stepR: 0.422 * float,
        stepWide: -0.154 * float,
        leadFoot: 0.214 * float,
        tilt: 0.154 * float + 0.053 * sway,
        turnChest: 0.165 * wing,
        look: -0.17 * wing,
        cock: -0.168 * float,
        nod: -0.091 * float,
        close: 0.95 * hold(u, 0.38, 0.46, 0.596, 0.692),
        smile: 0.758 * float,
        crunch: 0.118 * (pop(u, 0.175, 0.138) + pop(u, 0.81, 0.127)),
        tailBeat: -0.33 * settle + 0.086 * sway,
        ear: -0.108 * float,
      })
      break
    }
    case 'rally': {
      // Gather at the waist, load the shoulders, then hit the two peaks
      // slightly apart. With practice the pal adds a second squeeze.
      const set = pop(u, 0.21, 0.124)
      const flex = hold(u, 0.224, 0.386, 0.712, 0.875)
      const squeeze = pop(u, 0.408, 0.083) + (0.312 + 0.688 * practice) * pop(u, 0.63, 0.105)
      const fist = (s) => {
        const up = hold(u + s * 0.024, 0.22, 0.374, 0.7, 0.89)
        return [
          s * (0.193 + 0.23 * up + 0.064 * squeeze),
          -0.643 + 1.075 * up + 0.065 * squeeze,
          0.39 + 0.14 * set - 0.167 * up,
          s * (0.36 + 2.32 * up),
        ]
      }
      hands(fist(-1), fist(1))
      cue({
        grip: 1,
        squeeze: 0.66 * flex + 0.34 * squeeze,
        crunch: 0.143 * set,
        turnChest: 0.31 * flex - (0.19 + 0.38 * practice) * pop(u, 0.65, 0.192),
        dip: 0.16 * set - 0.104 * flex,
        look: -0.295 * flex,
        nod: 0.173 * set - 0.095 * flex + 0.097 * squeeze,
        smile: 0.91 * flex,
        ear: -0.102 * squeeze,
        tailBeat: 0.13 * flex,
      })
      break
    }
    case 'stride': {
      // Build speed, plant the lead sole and open the arms through the tape.
      const start = pop(u, 0.175, 0.14)
      const finish = hold(u, 0.39, 0.564, 0.73, 0.909)
      const plant = pop(u, 0.462, 0.067)
      const land = pop(u, 0.673, 0.069)
      const arms = hold(u, 0.11, 0.21, 0.405, 0.55)
      const phase = (u - 0.18) * PI * 9.4
      const push = arms * sin(phase)
      const arm = (s) => [
        s * (0.23 + 0.112 * arms + 0.568 * finish),
        -0.5 + 0.26 * s * push + 0.672 * finish + (s > 0 ? 0.212 : 0) * finish * practice,
        0.414 + 0.267 * s * push - 0.221 * finish,
        s * (0.52 + 1.066 * finish),
      ]
      hands(arm(-1), arm(1))
      cue({
        stepL: 0.31 * Math.max(0, push) ** 2,
        stepR: 0.31 * Math.max(0, -push) ** 2,
        leadFoot: -0.31 * push + 0.22 * finish,
        weight: 0.061 * push,
        crunch: 0.196 * start + 0.095 * arms + 0.104 * plant + (0.113 + 0.04 * practice) * land,
        dip: 0.29 * start + 0.142 * arms - 0.126 * finish + 0.084 * land,
        turnChest: 0.284 * push - 0.125 * finish,
        nod: -0.092 * finish - 0.125 * start,
        grin: 0.88 * finish,
        tilt: 0.09 * finish,
        tailBeat: 0.145 * push,
        popUp: (0.164 + 0.11 * practice) * pop(u, 0.568, 0.082),
        ear: -0.155 * finish,
      })
      break
    }
    case 'shuffle': {
      // Change support on the beat. Only the free foot crosses the floor.
      const active = hold(u, 0.083, 0.2, 0.759, 0.917)
      const phase = (u - 0.157) * PI * 8
      const step = sin(phase) * active
      const flick = cos(phase) * active
      const groove = sin(phase * 2) * active
      const hand = (s) => [
        s * (0.393 + 0.166 * active) + 0.183 * step,
        -0.488 + 0.389 * active + s * (0.305 * step + 0.154 * practice * groove),
        0.31 + s * 0.176 * flick,
        s * (1.042 + 0.36 * active) + 0.79 * step,
      ]
      hands(hand(-1), hand(1))
      cue({
        stepL: 0.227 * Math.max(0, step) ** 2,
        stepR: 0.227 * Math.max(0, -step) ** 2,
        stepWide: (0.2 + 0.13 * practice) * step,
        leadFoot: -0.109 * step,
        weight: (0.163 + 0.057 * practice) * step,
        turnChest: 0.31 * flick,
        tilt: -0.155 * step,
        nod: 0.108 * groove,
        cock: 0.113 * step,
        crunch: 0.111 * active * (1 - step * step),
        smile: 0.77 * active,
        close: 0.77 * pop(u, 0.55, 0.17),
        tailBeat: 0.263 * step,
        ear: 0.091 * groove,
      })
      break
    }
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
