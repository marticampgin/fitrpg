import { BoxGeometry } from 'three'
// Separate cuts and fabrics for each slot, shared by both body rigs.
const ink = '#20152f',
  cream = '#ffefc7'
const jackets = {
  hood: { base: '#ff9c12', sleeve: '#ffb920', trim: '#ffe6a4', shadow: '#b74418' },
  ignition: { base: '#e41b32', sleeve: '#301d34', trim: '#ffb522', shadow: '#45152e' },
  relay: { base: '#057183', sleeve: '#15d2c3', trim: '#c5ff49', shadow: '#122846' },
  prism: { base: '#7234c2', sleeve: '#b17afb', trim: '#ff83bc', shadow: '#351d64' },
}
const pants = {
  denim: { base: '#34558a', trim: '#86c8f4', fit: 1.04 },
  cargo: { base: '#505731', trim: '#eec777', fit: 1.06, pocket: '#8c914a' },
  pit: { base: '#492338', trim: '#f53537', fit: 1.04, pocket: '#ac2035' },
  pace: { base: '#102b50', trim: '#0efad9', fit: 0.88 },
  orbit: { base: '#612f82', trim: '#ff89ca', fit: 1.08 },
}
const kicks = {
  gum: ['#fff0c8', '#f78921', '#d77929'],
  blaze: ['#bf142d', '#ffae12', '#ffe0ab'],
  aqua: ['#0e626e', '#0ce9d0', '#bfff50'],
  iris: ['#6833af', '#ff6caf', '#ffddfa'],
}
export function fabrics(gear) {
  const find = (catalog) => catalog[gear.find((id) => Object.hasOwn(catalog, id))]
  return { jacket: find(jackets), pants: find(pants), kicks: find(kicks) }
}

export function outerwear({ torso, shell, line, ball, has, jacket, shape }) {
  const { base, shadow, trim } = jacket
  const hood = has('hood'),
    quilt = has('prism')
  shell(
    torso,
    [
      [-0.18, 0.66, 0.59],
      [0.04, 0.74, 0.65],
      [0.54, 0.8, 0.63],
      [0.71, 0.66, 0.53],
      [0.81, 0.42, 0.36],
    ],
    base,
  )
  shell(
    torso,
    [
      [-0.19, 0.67, 0.614],
      [-0.045, 0.74, 0.656],
    ],
    shadow,
  )
  shell(
    torso,
    [
      [-0.139, 0.706, 0.647],
      [-0.093, 0.736, 0.665],
    ],
    trim,
  )
  shell(
    torso,
    [
      [0.54, 0.47, 0.45],
      [0.8, 0.56, 0.49],
      [0.91, 0.51, 0.43],
    ],
    shadow,
  )
  shell(
    torso,
    [
      [0.79, 0.57, 0.504],
      [0.842, 0.56, 0.489],
    ],
    trim,
  )
  if (hood) {
    ball(torso, 0, 0.554, -0.438, 0.68, 0.39, 0.39, shadow)
    ball(torso, 0, 0.618, -0.47, 0.66, 0.347, 0.386, base)
    shell(
      torso,
      [
        [-0.062, 0.53, 0.144, 0.52],
        [0.053, 0.52, 0.163, 0.54],
        [0.229, 0.351, 0.135, 0.548],
      ],
      '#e76516',
    )
    for (const s of [-1, 1]) {
      line(
        torso,
        [
          [s * 0.21, 0.696, 0.54],
          [s * 0.244, 0.534, 0.633],
          [s * 0.18, 0.32, 0.691],
        ],
        0.032,
        cream,
      )
      ball(torso, s * 0.18, 0.302, 0.688, 0.046, 0.069, 0.043, ink)
      line(
        torso,
        [
          [s * 0.485, 0.017, 0.599],
          [s * 0.37, 0.1, 0.657],
          [s * 0.301, 0.189, 0.64],
        ],
        0.032,
        shadow,
      )
    }
    return
  }
  if (quilt) {
    for (let i = 0; i < 3; i++) {
      const y = i * 0.247 - 0.043,
        r = 0.755 + i * 0.021
      shell(
        torso,
        [
          [y, r - 0.045, 0.64],
          [y + 0.072, r + 0.066, 0.696],
          [y + 0.161, r + 0.073, 0.69],
          [y + 0.248, r - 0.039, 0.633],
        ],
        ['#5223a0', base, '#a359ed'][i],
      )
    }
  } else if (has('ignition')) {
    shell(
      torso,
      [
        [0.337, 0.805, 0.664],
        [0.548, 0.822, 0.66],
      ],
      cream,
    )
    shell(
      torso,
      [
        [0.305, 0.799, 0.655],
        [0.364, 0.816, 0.681],
      ],
      ink,
    )
    // Each square follows the same flat face as the ten-sided chest panel.
    const check = new BoxGeometry(0.126, 0.096, 0.016)
    for (let i = -1; i <= 1; i++) {
      const a = (i * Math.PI) / 5
      for (let j = 0; j < 4; j++) {
        const dx = (j - 1.5) * 0.126,
          x = 0.779 * Math.sin(a) + dx * Math.cos(a)
        const z = 0.643 * Math.cos(a) - dx * Math.sin(a)
        shape(torso, check, x, j % 2 ? 0.498 : 0.404, z, 1, 1, 1, ink).rotation.y = a
      }
    }
  } else {
    for (const s of [-1, 1]) {
      const stripe = [
        [s * 0.698, 0.514, 0.338],
        [s * 0.439, 0.381, 0.553],
        [0, 0.214, 0.625],
      ]
      line(torso, stripe, 0.101, shadow)
      line(
        torso,
        stripe.map(([x, y, z]) => [x, y + 0.01, z + 0.063]),
        0.059,
        trim,
      )
    }
  }
  const z = quilt ? 0.694 : 0.653
  line(
    torso,
    [
      [0, -0.157, 0.634],
      [0, 0.32, z],
      [0, 0.56, z],
      [0, 0.812, 0.482],
    ],
    0.055,
    ink,
  )
  line(
    torso,
    [
      [0, -0.151, 0.673],
      [0, 0.32, z + 0.042],
      [0, 0.556, z + 0.044],
      [0, 0.812, 0.525],
    ],
    0.021,
    cream,
  )
  ball(torso, 0, 0.57, z + 0.073, 0.061, 0.084, 0.034, trim)
  for (const s of [-1, 1])
    line(
      torso,
      [
        [s * 0.564, 0.008, 0.445],
        [s * 0.381, 0.158, z - 0.026],
      ],
      0.038,
      shadow,
    )
}

// A thigh pocket stays on the upper leg, clear of the moving knee seam.
export function legDetails({ leg, s, pants, ball, shell, line, width, has }) {
  const { trim, pocket } = pants
  if (pocket) {
    ball(leg, s * 0.29 * width, -0.522, 0.154 * width, 0.178 * width, 0.228, 0.181 * width, pocket)
    ball(leg, s * 0.31 * width, -0.419, 0.17 * width, 0.18 * width, 0.095, 0.193 * width, ink)
    ball(leg, s * 0.346 * width, -0.436, 0.316 * width, 0.042, 0.044, 0.036, trim)
  } else if (has('pace') || has('orbit')) {
    for (const y of [-0.749, -0.615])
      shell(
        leg,
        [
          [y, 0.34 * width, 0.341 * width],
          [y + 0.077, 0.355 * width, 0.358 * width],
        ],
        y < -0.7 ? trim : cream,
      )
  } else {
    for (const y of [-0.727, -0.633])
      line(
        leg,
        [
          [-s * 0.16 * width, y, 0.286 * width],
          [0, y + 0.031, 0.351 * width],
          [s * 0.097 * width, y + 0.024, 0.34 * width],
        ],
        0.028,
        trim,
      )
  }
}
export function beanie({ hat, shell, ball }) {
  shell(
    hat,
    [
      [-0.24, 1.055, 0.975],
      [0.08, 1.069, 0.955],
      [0.415, 0.844, 0.698],
      [0.58, 0.543, 0.456],
      [0.641, 0.25, 0.263],
    ],
    '#bb1857',
  )
  shell(
    hat,
    [
      [-0.24, 1.099, 0.986],
      [-0.165, 1.145, 1.03],
      [0.084, 1.121, 0.998],
      [0.102, 1.082, 0.977],
    ],
    '#fc3764',
  )
  shell(
    hat,
    [
      [-0.173, 1.154, 1.045],
      [-0.122, 1.161, 1.047],
    ],
    '#ff9950',
  )
  ball(hat, -0.34, -0.063, 0.965, 0.164, 0.125, 0.044, ink)
  ball(hat, -0.34, -0.053, 1, 0.072, 0.062, 0.025, cream)
}
