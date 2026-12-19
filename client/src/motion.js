// Each frame has a hold in milliseconds. Use a held pose for reduced motion.
const clips = {
  forge: [
    [0, 220],
    [13, 420],
    [15, 840],
    [13, 240],
    [0, 380],
  ],
  scout: [
    [2, 280],
    [1, 200],
    [13, 170],
    [14, 480],
    [13, 180],
    [0, 260],
    [9, 400],
  ],
  settle: [
    [6, 360],
    [13, 240],
    [12, 2100],
    [13, 240],
    [6, 320],
  ],
  flare: [
    [0, 110],
    [13, 250],
    [15, 1080],
    [0, 240],
  ],
  gale: [
    [13, 210],
    [14, 600],
    [13, 170],
    [0, 150],
    [10, 540],
    [11, 115],
  ],
  veil: [
    [13, 195],
    [12, 1940],
    [13, 180],
    [0, 140],
  ],
  greet: [
    [0, 140],
    [8, 125],
    [9, 270],
    [10, 580],
    [9, 180],
    [11, 160],
    [0, 200],
  ],
  cheer: [
    [13, 170],
    [14, 310],
    [13, 115],
    [15, 860],
    [0, 250],
  ],
  rest: [
    [13, 180],
    [12, 2450],
    [13, 160],
  ],
  idle: [
    [1, 630],
    [7, 230],
    [1, 420],
    [5, 390],
    [6, 140],
    [5, 270],
    [1, 480],
    [7, 240],
    [1, 360],
    [5, 190],
    [1, 360],
  ],
}

// A single sample drives the atlas, both wing joints and the whole figure's
// height. Sample absolute time so a delayed callback never adds another hold.
const lengths = Object.fromEntries(
  Object.entries(clips).map(([name, beats]) => [name, beats.reduce((sum, [, ms]) => sum + ms, 0)]),
)
export const durationOf = (kind) => lengths[kind] ?? 0

function pose(frame, next, angle = 0, span = 1, height = 0.59, lift = 0) {
  return { frame, next, angle, span, height, lift }
}
export function samplePose(direction, kind, elapsed, reduced = false, wings = true) {
  const facing = Math.min(direction, 8 - direction)
  const length = durationOf(kind)
  if (reduced) {
    if (elapsed >= length) return pose(facing, Infinity)
    const seated = ['rest', 'veil', 'settle'].includes(kind)
    return seated
      ? pose(12, length - elapsed, -12, 0.74, 0.46)
      : pose(kind === 'greet' ? 9 : 15, length - elapsed)
  }
  const idle = elapsed >= length
  const t = elapsed - length
  let clock = idle ? t % lengths.idle : elapsed
  let frame = facing,
    hold = Infinity,
    phase = 0
  if (!idle || facing === 1) {
    for (const [cel, ms] of clips[idle ? 'idle' : kind]) {
      if (clock < ms) {
        frame = cel
        hold = ms - clock
        phase = clock / ms
        break
      }
      clock -= ms
    }
  }
  if (idle) {
    if (!wings) return pose(frame, hold)
    // At the high point of the cape's idle sway the feathers rise with it.
    const breath = Math.sin((2 * Math.PI * t) / lengths.idle - 0.9)
    return pose(frame, Math.min(hold, 100), 1 + 3 * breath, 1, 0.56 + 0.015 * breath)
  }
  const arc = 4 * phase * (1 - phase)
  const next = wings || frame === 14 ? Math.min(hold, 1000 / 30) : hold
  switch (frame) {
    case 13: // compress on the ground, including the landing
      return pose(frame, next, -10 - 5 * arc, 0.85, 0.49)
    case 14: // one downstroke through the apex, recover before landing
      return pose(frame, next, 10 - 22 * arc, 0.95 + 0.05 * arc, 0.6 + 0.1 * arc, 9 * arc)
    case 12:
      return pose(frame, next, -14 + 2 * arc, 0.72, 0.44)
    case 15:
      return pose(frame, next, 1 + 6 * arc, 1, 0.59 + 0.04 * arc)
    default:
      return pose(frame, next, frame === 10 ? 5 + 2 * arc : 2)
  }
}
