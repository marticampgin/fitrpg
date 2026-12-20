export const durations = {
  hello: 2.08,
  nuzzle: 1.86,
  jump: 2.55,
  spin: 2.48,
  run: 3.75,
  flex: 3.7,
  stretch: 4.15,
  rest: 5,
  eat: 2.38,
  Scout: 2.4,
  Nod: 65 / 30,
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

// All channels are weighted before solving the limbs. This keeps both feet,
// props, expressions and wings on the same timeline at any screen refresh rate.
export function sampleMotion(mode, seconds, duration = durations[mode] || 3) {
  const t = Math.max(0, seconds)
  const edge = Math.min(t, duration - t)
  const enter = mode === 'rest' ? 0.82 : mode === 'eat' ? 0.38 : 0.51
  const ease = durations[mode] ? smooth(edge / enter) : 0
  const active = (name) => (mode === name ? ease : 0)
  const jump = active('jump') + active('spin')
  const run = active('run')
  const stretch = active('stretch')
  const hello = active('hello')
  const eat = active('eat')
  const flex = active('flex')
  const nap = active('rest')
  const stride = (t - 0.48) * 8.35
  const u = t / duration
  const airborne = arc((u - 0.223) / 0.534)
  return {
    ease: ease - active('nuzzle'),
    nuzzle: active('nuzzle'),
    purr: active('nuzzle') * Math.sin(t * 7.9 - 1.6),
    Scout: active('Scout'),
    Nod: active('Nod'),
    Sidebeat: active('Sidebeat'),
    ScoutTime: active('Scout') * u,
    NodTime: active('Nod') * u,
    SidebeatTime: active('Sidebeat') * u,
    saluteReach: active('Nod') * (1 - smooth((t - 0.86) / 0.73)),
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
    board: mode === 'rest' ? smooth(edge / 0.51) : jump + stretch + run + active('Sidebeat'),
    sit: mode === 'rest' ? smooth((edge - 0.176) / 0.71) : 0,
    turn: mode === 'spin' ? smooth((u - 0.236) / 0.528) : 0,
    spring: jump * airborne,
    push: jump * (arc((u - 0.087) / 0.182) + 0.79 * arc((u - 0.731) / 0.182)),
    swing: run * sin(stride),
    step: run * cos(stride),
    bend: stretch * sin(t * 3.1),
    lift: flex * (0.48 - 0.48 * cos(t * 5.5)),
    bite: eat * (0.5 - 0.5 * cos(t * 6)),
    snack: eat * (1 - 0.64 * clamp(u)),
    wave: hello * sin(t * 10),
    waveHeight: hello * cos(t * 10),
  }
}

// Keep only the last displayed pose when replacing a move. Fade its targets
// out as the new ones take over, then solve the joints once for that frame.
export function playback() {
  let current, previous, last
  return (action, now, reduced = false) => {
    const kind = action?.kind || 'idle'
    const duration = durations[kind] || 3
    const elapsed = Math.max(0, (now - (action?.at ?? now)) / 1000)
    const seconds = reduced ? (kind === 'jump' ? 1.18 : 0.65) : elapsed
    const frame = sampleMotion(kind, seconds, duration)
    if (current !== action) {
      previous = last?.ease > 0 || last?.nuzzle > 0 ? last : null
      current = action
    }
    if (reduced || !action || elapsed >= 0.51) previous = null
    if (previous) {
      const weight = 1 - smooth(elapsed / (kind === 'eat' ? 0.38 : 0.51))
      for (const key in frame) {
        // A turn finishing at 360 degrees is already facing forward.
        const value = key === 'turn' ? previous.turn - Math.round(previous.turn) : previous[key]
        frame[key] += weight * value
      }
    }
    last = frame
    return frame
  }
}
