import { accent, lengths } from './choreography.js'

export const durations = {
  ...lengths,
  hello: 2.08,
  nuzzle: 1.86,
  jump: 1.68,
  spin: 2.48,
  run: 3.75,
  flex: 3.7,
  stretch: 4.15,
  rest: 5,
  eat: 2.38,
  Scout: 2.4,
  Nod: 65 / 30,
  tie: 65 / 30,
  oath: 2.64,
  bound: 2.57,
  Sidebeat: 91 / 30,
}
const { sin, cos } = Math
const clamp = (x) => Math.min(1, Math.max(0, x))
function smooth(x) {
  const u = clamp(x)
  return u * u * (3 - 2 * u)
}
function arc(x) {
  const u = clamp(x)
  return 16 * u * u * (1 - u) * (1 - u)
}

export const stillTime = (mode) => {
  if (mode === 'jump' || mode === 'spin') return durations[mode] / 2
  if (mode === 'stepout') return lengths.stepout * 0.695
  if (mode === 'crowdwave') return lengths.crowdwave * 0.433
  if (mode === 'press') return lengths.press * 0.62
  if (mode === 'relay') return lengths.relay * 0.67
  if (mode === 'rally') return lengths.rally * 0.63
  if (mode === 'stride') return lengths.stride * 0.568
  if (mode === 'shuffle') return lengths.shuffle * 0.451
  if (Object.hasOwn(lengths, mode))
    return (
      lengths[mode] *
      (mode === 'box' || mode === 'spar' ? 0.29 : mode === 'record' || mode === 'pounce' ? 0.34 : 0.52)
    )
  if (mode === 'bound') return 0.94
  if (mode === 'oath') return 1.02
  return mode === 'flex' ? 1.08 : 0.65
}

// Two curls with a short squeeze at the top and a controlled release.
// Keep the first and last half second free to retrieve and lower the weights.
function curl(time) {
  return smooth(time / 0.52) * (1 - smooth((time - 0.65) / 0.675))
}

// Use seconds around takeoff and impact so the board can settle before a
// spin without stretching the airborne part of a normal jump.
function leap(t, mode, weight) {
  const half = mode === 'bound' ? 0.626 : mode === 'spin' ? 0.313 : 0.239
  const launch = t + half
  const land = t - half
  const flight = clamp(launch / (2 * half))
  const load = smooth((launch + 0.458) / 0.274) * (1 - clamp((launch + 0.184) / 0.184) ** 1.61)
  const catchWeight = (1 - (1 - clamp(land / 0.16)) ** 1.7) * (1 - smooth((land - 0.16) / 0.278))
  return {
    spring: weight * 4 * flight * (1 - flight),
    push: weight * (load + 0.83 * catchWeight),
    wind: weight * smooth((launch + 0.5) / 0.31) * (1 - smooth((launch + 0.19) / 0.24)),
    sweep: weight * smooth((launch + 0.195) / 0.341) * (1 - smooth((land + 0.18) / 0.36)),
    tuck: weight * arc((flight - 0.028) / 0.944),
    follow: weight * (arc((launch + 0.22) / 0.36) - 0.8 * arc((land + 0.07) / 0.343)),
    rebound: weight * arc((land - 0.234) / 0.346),
    turn:
      mode === 'bound'
        ? smooth((launch + 0.047) / (2 * half + 0.094))
        : mode === 'spin'
          ? smooth((launch + 0.09) / (2 * half + 0.18))
          : 0,
  }
}

// All channels are weighted before solving the limbs. This keeps both feet,
// props, expressions and wings on the same timeline at any screen refresh rate.
export function sampleMotion(
  mode,
  seconds,
  duration = durations[mode] || 3,
  transition = 0,
  practice = 0,
) {
  const t = Math.max(0, seconds)
  const edge = Math.min(t, duration - t)
  const enter = mode === 'rest' ? 0.82 : mode === 'eat' ? 0.38 : 0.51
  const ease = durations[mode] ? smooth(edge / Math.max(enter, transition)) : 0
  const active = (name) => (mode === name ? ease : 0)
  const bound = active('bound')
  const jump = active('jump') + active('spin') + bound
  const tie = active('tie')
  const oath = active('oath')
  const nod = active('Nod') + tie + oath
  const run = active('run')
  const stretch = active('stretch')
  const hello = active('hello')
  const eat = active('eat')
  const flex = active('flex')
  const nap = active('rest')
  const stride = (t - 0.48) * 10.12
  const u = t / duration
  return {
    ...accent(mode, t, ease, u, practice),
    ease: ease - active('nuzzle'),
    nuzzle: active('nuzzle'),
    purr: active('nuzzle') * Math.sin(t * 7.9 - 1.6),
    Scout: active('Scout'),
    Nod: nod,
    tie,
    oath,
    bound,
    Sidebeat: active('Sidebeat'),
    ScoutTime: active('Scout') * u,
    NodTime: nod * u,
    SidebeatTime: active('Sidebeat') * u,
    saluteReach: nod * (1 - smooth((u - 0.397) / 0.337)),
    beat: active('Sidebeat') * sin(t * 3 * Math.PI),
    run,
    hello,
    helloTime: hello * t,
    eat,
    flex,
    stretch,
    jump,
    nap,
    // Level the deck before sitting down, stand up before lifting the nose.
    board:
      mode === 'rest'
        ? smooth(edge / 0.51)
        : jump + stretch + run + active('Sidebeat') + (lengths[mode] ? ease : 0),
    sit: mode === 'rest' ? smooth((edge - 0.176) / 0.71) : 0,
    ...leap(t - duration / 2, mode, jump),
    swing: run * sin(stride),
    step: run * cos(stride),
    bend: stretch * sin(t * 3.1),
    lift: flex * (curl(t - 0.47) + curl(t - 1.876)),
    bite: eat * (0.5 - 0.5 * cos(t * 6)),
    snack: eat * (1 - 0.64 * clamp(u)),
    wave: hello * sin(t * 10),
    waveHeight: hello * cos(t * 10),
  }
}

// Use the last eight training dates to animate a resting character. All
// offsets yield to authored actions and follow the same chest and head bones.
export function express(frame, { lead, confidence, specialization }, t) {
  const rest = confidence * (1 - frame.ease) * (1 - frame.nuzzle)
  if (!rest) return frame
  const p = { ...frame }
  const breath = sin(t * 2.85)
  const sway = sin(t * 1.89 + 0.74)
  const listen = Math.max(0, cos(t * 0.97)) ** 6
  const power = rest * (lead === 0 ? 1 : lead === 3 ? 0.53 : 0)
  const quick = rest * (lead === 1 ? 1 : lead === 3 ? 0.53 : 0)
  const loose = rest * (lead === 2 ? 1 : lead === 3 ? 0.53 : 0)
  if (specialization) {
    const { primary, amount } = specialization
    const style = rest * amount
    const powerStyle = primary === 0 ? style : primary === 3 ? style * 0.6 : 0
    const runStyle = primary === 1 ? style : primary === 3 ? style * 0.45 : 0
    const flowStyle = primary === 2 ? style : primary === 3 ? style * 0.7 : 0
    p.turnChest += 0.125 * powerStyle + 0.142 * flowStyle * sway
    p.nod -= 0.077 * powerStyle
    p.dip += 0.086 * runStyle - 0.052 * powerStyle
    p.weight += 0.065 * flowStyle * sway + 0.044 * runStyle
    p.tilt += 0.062 * flowStyle * sway
    p.ear -= 0.145 * runStyle * (0.6 + 0.4 * listen)
    p.tailBeat += 0.194 * flowStyle * sin(t * 1.89) + 0.089 * runStyle * sin(t * 5.25)
    p.smile += 0.24 * powerStyle * listen
  }
  p.dip += -(0.068 - 0.017 * breath) * power + 0.074 * quick + 0.031 * loose * sway
  p.turnChest += 0.139 * power + 0.126 * loose * sway
  p.weight += 0.063 * loose * sway + 0.038 * quick * breath
  p.tilt += 0.059 * loose * sway - 0.031 * power
  p.nod += -0.051 * power - 0.081 * quick + 0.035 * loose * breath
  p.cock += 0.085 * loose * sway - 0.046 * power
  p.look += -0.123 * power + 0.239 * listen * quick - 0.088 * loose * sway
  p.ear -= quick * 0.165 * listen
  p.tailBeat += 0.164 * quick * sin(t * 4.85) + 0.084 * loose * sway
  p.smile += 0.28 * power + 0.315 * loose * listen
  return p
}

// Keep only the last displayed pose when replacing a move. Fade its targets
// out as the new ones take over, then solve the joints once for that frame.
export function playback() {
  let current, previous, last
  return (action, now, reduced = false, spirit) => {
    const kind = action?.kind || 'idle'
    const duration = durations[kind] || 3
    const elapsed = Math.max(0, (now - (action?.at ?? now)) / 1000)
    const seconds = reduced ? stillTime(kind) : elapsed
    if (current !== action) {
      previous = last?.ease > 0 || last?.nuzzle > 0 ? last : null
      current = action
    }
    // Give an interrupted handstand time to land, even for quick actions.
    const transition = Math.max(kind === 'eat' ? 0.38 : 0.51, 0.59 * (previous?.inversion || 0))
    if (reduced || !action || elapsed >= transition) previous = null
    const frame = sampleMotion(
      kind,
      seconds,
      duration,
      previous ? transition : 0,
      spirit?.practice[kind] || 0,
    )
    if (previous) {
      const weight = 1 - smooth(elapsed / transition)
      for (const key in frame) {
        // A turn finishing at 360 degrees is already facing forward.
        const value = key === 'turn' ? previous.turn - Math.round(previous.turn) : previous[key]
        frame[key] += weight * value
      }
      // An overhead grip or cross-body swing needs to clear the shoulder
      // on release. A straight cut to the next target can flip the elbow.
      const arc = weight * (1 - weight)
      const overhead = 0.92 * previous.inversion
      frame.lZ += arc * (overhead + 1.5 * Math.max(0, previous.lX - 0.18))
      frame.rZ += arc * (overhead + 1.5 * Math.max(0, -previous.rX - 0.18))
      // Liftoff drops the left fist almost straight down from Double flex.
      // Swing it forward on release so the elbow clears the jacket.
      if (kind === 'launch') frame.lZ += 1.54 * arc * previous.squeeze
    }
    last = frame
    // Keep ambient motion out of the stored transition. Repeated taps
    // must not accumulate the same shoulder or tail offset.
    return spirit ? express(frame, spirit, reduced ? 1 : now / 1000) : frame
  }
}
