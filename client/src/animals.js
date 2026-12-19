// Head-space landmarks are shared with the snapback, glasses, jaw and eyelids.
// Species-specific geometry stays below the brim or outside the crown.
const dark = '#25142b',
  ivory = '#fff0c6'
export function markings({ kind, side, hull, ball, group, fur, line }) {
  const tiger = kind === 'tiger',
    wolf = kind === 'wolf'
  const ear = group(side, tiger ? 1.008 : 0.918, tiger ? 0.53 : 0.48, tiger ? 0.099 : -0.02)
  if (tiger) {
    ear.rotation.y = 0.358
    // Round, black-backed ears with an indented gold rim.
    ball(ear, 0.066, 0.335, 0, 0.487, 0.521, 0.26, dark)
    ball(ear, 0.074, 0.354, 0.085, 0.414, 0.43, 0.224, fur)
    ball(ear, 0.089, 0.37, 0.176, 0.312, 0.31, 0.16, '#783032')
    ball(ear, 0.112, 0.44, -0.202, 0.185, 0.189, 0.067, ivory)
  } else {
    ear.rotation.y = wolf ? 0.41 : 0.226
    const high = wolf ? 1.072 : 0.961,
      x = wolf ? 0.217 : 0.437
    hull(ear, wolf ? '#284469' : dark, [
      [-0.54, -0.068, 0.217],
      [x, high, 0.126],
      [0.427, 0.358, 0.214],
      [0.284, -0.269, 0.204],
      [-0.153, -0.07, -0.41],
      [0.236, 0.21, -0.254],
    ])
    hull(ear, fur, [
      [-0.45, -0.03, 0.256],
      [x * 0.944, high * 0.88, 0.202],
      [0.362, 0.347, 0.274],
      [0.191, -0.21, 0.233],
      [-0.14, -0.066, -0.24],
    ])
    hull(ear, wolf ? '#df7788' : '#ff877e', [
      [-0.201, 0.042, 0.293],
      [x * 0.908, high * 0.754, 0.246],
      [0.286, 0.321, 0.299],
      [0.182, -0.159, 0.27],
      [-0.15, 0.058, 0.134],
    ])
  }
  // An angular mane for the wolf, scalloped cheek ruffs for the tiger.
  if (tiger || wolf) {
    for (let i = 0; i < 3; i++) {
      const y = 0.381 - i * 0.278
      const x = (wolf ? 1.54 : 1.35) + (i === 1 ? 0.108 : 0) - i * 0.073
      hull(side, i === 0 ? fur : ivory, [
        [0.414, y - 0.294, 0.851],
        [0.779, y, 0.629],
        [x, y - (wolf ? 0.232 : 0.341), 0.098],
        [0.864, y - 0.493, 0.41],
        [0.951, y - 0.226, -0.564],
        [0.627, y - 0.04, -0.09],
      ])
      if (tiger) {
        hull(side, dark, [
          [0.674, y - 0.251, 0.87],
          [1.294, y - 0.127, 0.252],
          [1.239, y - 0.277, 0.341],
          [1.029, y - 0.319, -0.62],
          [0.913, y - 0.173, 0.062],
        ])
      }
    }
  }
  if (tiger) {
    // Wedge stripes across the forehead and the back of the head.
    for (const [x, z] of [
      [0.186, 0.891],
      [0.548, 0.717],
    ]) {
      hull(side, dark, [
        [x, 0.169, z + 0.123],
        [x - 0.13, 0.672, z - 0.18],
        [x + 0.146, 0.622, z - 0.159],
        [x, 0.45, 0.32],
      ])
    }
    for (let i = 0; i < 3; i++) {
      const y = 0.486 - i * 0.356
      hull(side, dark, [
        [0.048, y - 0.24, -0.962],
        [0.63, y, -0.783],
        [1.035, y - 0.077, -0.417],
        [0.821, y - 0.211, -0.757],
        [0.479, y - 0.239, -0.4],
      ])
    }
    for (const [x, y, z] of [
      [0.43, -0.302, 1.228],
      [0.557, -0.381, 1.167],
      [0.605, -0.273, 1.128],
    ])
      ball(side, x, y, z, 0.044, 0.036, 0.04, dark)
  } else if (wolf) {
    hull(side, '#416998', [
      [0, 0.047, 1.08],
      [0.64, 0.478, 0.782],
      [0.863, 0.559, -0.362],
      [0, 0.916, 0.15],
      [0, 0.432, -0.348],
    ])
    hull(side, ivory, [
      [0.096, -0.156, 1.154],
      [0.716, 0.226, 0.863],
      [1.23, 0.059, 0.426],
      [0.78, -0.423, 0.74],
      [0.91, -0.16, -0.134],
    ])
    hull(side, '#648ab0', [
      [0.86, -0.334, -0.15],
      [1.154, -0.254, -0.642],
      [0.697, -0.88, -0.414],
      [0.284, -0.279, -0.65],
    ])
  } else {
    // White blaze, pointed whisker pads, fine paired whiskers.
    hull(side, ivory, [
      [0, 0.445, 0.936],
      [0, -0.224, 1.273],
      [0.41, -0.285, 1.139],
      [0.292, -0.205, 0.273],
    ])
    ball(side, 0.339, -0.342, 1.07, 0.433, 0.215, 0.223, ivory)
    for (const i of [0, 1])
      line(
        side,
        [
          [0.519, -0.319 - 0.067 * i, 1.207],
          [0.849, -0.283 - 0.161 * i, 1.057],
          [1.32, -0.227 - 0.294 * i, 0.911],
        ],
        0.024,
        ivory,
      )
  }
  // A deep inset immediately behind the eyes keeps the expression legible
  // with or without the cap and when the eyelids close.
  hull(side, dark, [
    [0.065, 0.093, 1.098],
    [0.517, 0.288, 1.006],
    [0.926, 0.173, 0.734],
    [0.699, -0.12, 0.96],
    [0.353, -0.231, 1.102],
    [0.199, -0.153, 1.159],
    [0.484, 0.053, 0.488],
  ])
  return ear
}

// Each entry is one continuous tube. Color boundaries follow whole rings.
export function plume(kind, fur, tip) {
  if (kind === 'cat')
    return {
      points: [
        [0, 0, 0],
        [-0.989, -0.496, -0.54],
        [-1.668, -0.571, -0.313],
        [-1.936, 0.069, -0.218],
        [-1.655, 0.296, -0.246],
      ],
      shades: [fur, ivory],
      rings: [0, 15, 18],
      radius: (u) => (u > 0.905 ? (0.421 * (1 - u)) / 0.095 : 0.421),
    }
  if (kind === 'wolf')
    return {
      points: [
        [0, 0, 0],
        [-0.873, -0.293, -0.435],
        [-1.436, -0.648, -0.014],
        [-2.038, -0.84, 0.069],
      ],
      shades: [tip, fur, ivory],
      rings: [0, 4, 12, 18],
      radius: (u) => (u > 0.628 ? 1.354 * ((1 - u) / 0.372) ** 0.76 : 0.64 + 0.72 * Math.sin(u * 2.35)),
    }
  if (kind === 'tiger')
    return {
      points: [
        [0, 0, 0],
        [-0.898, -0.291, -0.622],
        [-1.663, -0.956, -0.344],
        [-2.021, -0.517, -0.14],
      ],
      shades: [fur, tip, fur, tip, fur, tip, fur, tip, ivory],
      rings: [0, 3, 5, 7, 9, 11, 13, 15, 17, 18],
      radius: (u) => (u > 0.91 ? 0.487 * Math.sqrt((1 - u) / 0.09) : 0.749 - 0.287 * u),
    }
  return {
    points: [
      [0, 0, 0],
      [-0.721, -0.261, -0.51],
      [-1.489, -0.49, -0.29],
      [-1.676, -1.33, -0.079],
    ],
    shades: [tip, '#ce887a', tip, '#e7a48a', tip, '#e6a18b', tip],
    rings: [0, 3, 6, 9, 11, 13, 15, 18],
    radius: (u) =>
      u > 0.78 ? 1.26 * Math.pow((1 - u) / 0.22, 0.69) : 0.824 + 0.476 * Math.sin(u * 2.17),
  }
}
