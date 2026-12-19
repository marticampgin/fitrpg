import * as T from 'three'
import { markings } from './animals.js'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
const cream = '#ffe2ad',
  black = '#251028',
  tan = '#94646a',
  cap = '#ffcd12'

// Small convex pieces make the cheek points, mask, ear folds and muzzle read
// from the sides as well as from the front. The eyes and grin remain poseable.
export function racer({ head, shape, ball, group, has, kind, fur, line }) {
  const riff = kind === 'raccoon',
    cat = kind === 'cat',
    wolf = kind === 'wolf'
  const eyes = []
  const flat = (color) => new T.MeshBasicMaterial({ color })
  const mask = flat('#2d142d'),
    bone = flat('#fff2c3'),
    honey = flat('#ffcc12')
  const muzzle = flat(riff ? '#f5bf9c' : '#fff0c6'),
    furLight = flat('#ffdaa7')
  function hull(parent, color, points) {
    return shape(
      parent,
      new ConvexGeometry(points.map((v) => new T.Vector3(...v))),
      0,
      0,
      0,
      1,
      1,
      1,
      color,
    )
  }
  const mirror = (points) => [
    ...points,
    ...points.filter(([x]) => x !== 0).map(([x, y, z]) => [-x, y, z]),
  ]
  hull(
    head,
    riff ? tan : fur,
    mirror([
      [0, 0.963, 0],
      [0.747, 0.663, 0.398],
      [0.711, 0.65, -0.512],
      [1.121, -0.068, 0.091],
      [0.85, -0.511, 0.413],
      [0.741, -0.483, -0.528],
      [0, -0.728, -0.134],
      [0, -0.63, 0.661],
      [0, 0.444, 0.895],
      [0, -0.172, 1.023],
      [0, 0.145, -0.908],
      [0.852, 0.15, -0.704],
    ]),
  )
  hull(
    head,
    cream,
    mirror([
      [0, -0.186, 1.199],
      [0.657, -0.156, 0.737],
      [1.075, -0.427, 0.391],
      [0.7, -0.654, 0.498],
      [0, -0.897, 0.38],
      [0, -0.757, 0.97],
      [0.563, -0.567, 0.898],
      [0.9, -0.319, -0.112],
      [0, -0.478, -0.512],
    ]),
  )
  for (const s of [-1, 1]) {
    const side = group(head)
    side.scale.x = s
    let ear
    if (!riff) ear = markings({ kind, side, hull, ball, group, fur, line })
    else {
      // Wide folded ears, with a second inset contour inside the sunlit edge.
      ear = group(side, 0.93, 0.554, 0)
      const fold = group(ear, -0.93, -0.554, 0)
      ear.scale.set(1.31, 1, 0.98)
      ear.rotation.y = 0.463
      hull(fold, black, [
        [0.37, 0.51, 0.24],
        [0.917, 1.446, 0.184],
        [1.254, 1.114, 0.278],
        [1.291, 0.662, 0.214],
        [1.077, 0.244, 0.18],
        [0.686, 0.612, -0.43],
        [1.17, 0.564, -0.33],
      ])
      hull(fold, cream, [
        [0.618, 0.54, 0.294],
        [0.912, 1.362, 0.227],
        [1.155, 1.083, 0.322],
        [1.235, 0.694, 0.274],
        [1.057, 0.324, 0.28],
        [0.83, 0.65, 0.03],
      ])
      hull(fold, '#50243c', [
        [0.641, 0.527, 0.33],
        [0.911, 1.198, 0.323],
        [1.099, 0.973, 0.356],
        [1.151, 0.544, 0.315],
        [0.874, 0.442, 0.317],
        [0.81, 0.67, 0.163],
      ])
      hull(side, tan, [
        [0.552, -0.488, 0.474],
        [0.792, 0.404, 0.177],
        [1.364, 0.067, -0.24],
        [1.57, -0.279, -0.323],
        [1.053, -0.568, -0.404],
        [0.665, 0.18, -0.714],
      ])
      hull(side, mask, [
        [0.014, 0.13, 1.084],
        [0.43, 0.366, 0.943],
        [1.027, 0.239, 0.494],
        [1.532, -0.113, -0.08],
        [1.02, -0.176, 0.494],
        [0.74, -0.282, 0.842],
        [0.374, -0.237, 1.079],
        [0, -0.141, 1.079],
        [0.93, -0.33, -0.547],
      ])
      hull(side, mask, [
        [0.63, -0.226, 0.562],
        [1.024, -0.061, 0.342],
        [1.69, -0.371, -0.094],
        [1.167, -0.55, -0.105],
        [0.635, -0.695, 0.271],
        [0.88, -0.474, -0.574],
      ])
      hull(side, '#dfa48a', [
        [0.244, -0.169, 1.086],
        [0.895, -0.126, 0.742],
        [1.36, -0.371, 0.251],
        [0.565, -0.695, 0.726],
        [0.77, -0.352, 0.938],
        [0.728, -0.4, 0.201],
      ])
      // Broken pale streaks framing the mask.
      for (const [x, y, z] of [
        [1.38, 0.096, 0.378],
        [1.53, -0.093, 0.372],
        [1.41, -0.278, 0.422],
      ]) {
        hull(side, furLight, [
          [x, y, z],
          [0.802, y + 0.091, 0.741],
          [0.871, y - 0.084, 0.788],
          [0.83, y - 0.058, 0.38],
        ])
      }
    }
    const eye = group(side, 0.423, 0.012, 1.069)
    eye.rotation.y = 0.379
    eye.rotation.z = cat ? 0.097 : wolf ? 0.188 : 0.289
    if (!riff) eye.scale.x = 1.09
    hull(eye, cat ? flat('#8dff8d') : wolf ? flat('#8bfbff') : bone, [
      [-0.283, 0.064, 0.033],
      [0.316, 0.099, 0.011],
      [0.183, -0.085, 0.024],
      [-0.103, -0.152, 0.052],
      [0, 0.018, -0.177],
    ])
    ball(
      eye,
      -0.085,
      0.011,
      0.036,
      riff ? 0.076 : 0.098,
      cat ? 0.162 : 0.101,
      0.029,
      riff ? '#0e3542' : black,
    )
    ball(eye, -0.094, 0.05, 0.058, 0.018, 0.022, 0.013, cream)
    const brow = group(side, 0.466, 0.112, 1.074)
    brow.rotation.y = 0.392
    brow.rotation.z = cat ? 0.157 : wolf ? 0.242 : 0.343
    hull(brow, black, [
      [-0.445, -0.097, 0.042],
      [-0.38, 0.098, 0.035],
      [0.45, 0.077, -0.02],
      [0.367, -0.09, 0.025],
      [0.2, 0.018, -0.12],
    ])
    hull(brow, bone, [
      [-0.435, 0.11, -0.028],
      [-0.341, 0.208, -0.02],
      [0.381, 0.115, -0.101],
      [0.236, 0.051, -0.047],
      [0, 0.175, -0.222],
    ])
    eyes.push({ eye, brow, ear, s })
  }
  hull(
    head,
    muzzle,
    mirror([
      [0, -0.219, 1.391],
      [0.446, -0.181, 1.111],
      [0.946, -0.252, 0.884],
      [0.647, -0.65, 1.01],
      [0, -0.826, 0.894],
      [0, -0.674, 1.247],
      [0, -0.141, 1.169],
      [0.601, -0.321, 0.624],
    ]),
  )
  hull(
    head,
    cat ? '#ff808c' : black,
    mirror([
      [0.2, -0.143, 1.405],
      [0.152, -0.226, 1.48],
      [0, -0.361, 1.462],
      [0, -0.106, 1.284],
      [0.149, -0.173, 1.254],
    ]),
  )
  ball(head, -0.077, -0.16, 1.428, 0.045, 0.018, 0.018, cream)
  // The grin wraps around the snout, with its corners set high on the cheeks.
  const mouth = group(head, 0, -0.5, 1.31)
  if (!riff) mouth.scale.x = wolf ? 0.82 : cat ? 0.59 : 1.04
  for (let s of [-1, 1]) {
    const grin = group(mouth)
    grin.scale.x = s
    hull(grin, black, [
      [0, 0.015, 0.037],
      [0.348, 0.093, 0.003],
      [0.73, 0.245, -0.274],
      [0.382, -0.031, -0.018],
      [0.19, -0.139, 0.006],
      [0, -0.154, 0.039],
      [0.166, 0.021, -0.11],
    ])
    hull(grin, bone, [
      [0, -0.02, 0.051],
      [0.285, 0.026, 0.008],
      [0.472, 0.119, -0.107],
      [0.33, -0.042, -0.003],
      [0.134, -0.102, 0.031],
      [0, -0.102, 0.043],
      [0.121, 0.001, -0.059],
    ])
  }
  if (has('flip')) {
    const hat = group(head, 0, 0.566, -0.089)
    hat.rotation.y = 0.123
    hat.rotation.z = -0.063
    hat.rotation.x = -0.068
    const dome = (radius, y) =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8
        return [radius * Math.sin(a), y, radius * Math.cos(a)]
      })
    hull(hat, black, [...dome(1.114, -0.065), ...dome(1.094, 0.036)])
    hull(hat, honey, [
      ...dome(1.116, 0),
      ...dome(1.044, 0.314),
      ...dome(0.756, 0.584),
      ...dome(0.349, 0.698),
    ])
    hull(hat, cap, [
      [-1.137, 0.014, 0.026],
      [-1.077, 0.283, 0.024],
      [-0.834, 0.068, 0.774],
      [-0.678, 0.316, 0.824],
      [-0.75, 0.043, 0.396],
    ])
    ball(hat, 0, 0.706, 0, 0.094, 0.054, 0.084, black)
    hull(
      hat,
      black,
      mirror([
        [0.573, -0.062, 1.023],
        [0.492, 0.278, 1.006],
        [0.232, 0.451, 0.995],
        [0, 0.475, 1.013],
        [0, -0.091, 1.15],
        [0, 0.05, 0.67],
      ]),
    )
    hull(
      hat,
      honey,
      mirror([
        [0.548, 0.177, 1.063],
        [0.548, -0.019, 1.064],
        [0, 0.176, 1.175],
        [0, -0.013, 1.173],
        [0, 0.033, 0.856],
      ]),
    )
    for (let i = -2; i < 3; i++)
      ball(hat, i * 0.171, 0.082, 1.186 - Math.abs(i) * 0.036, 0.041, 0.045, 0.026, black)
    ball(hat, -0.475, 0.111, 1.097, 0.018, 0.118, 0.049, black)
    const visor = group(hat, 0, -0.273, -1.363)
    visor.rotation.y = 0.176
    visor.rotation.x = -0.399
    ball(visor, 0, 0, 0, 1.24, 0.082, 1.002, black)
    ball(visor, 0, 0.062, 0, 1.28, 0.086, 1.02, cap)
  }
  return ({ blink, nap, hello, lift, bite, t, rise }) => {
    for (const { eye, brow, ear, s } of eyes) {
      const flick = Math.max(0, Math.sin(t * 1.76 + s * 0.41)) ** 28
      ear.rotation.z = 0.062 - 0.112 * flick - 0.288 * nap + 0.164 * hello - 0.394 * rise
      ear.rotation.x = 0.064 * Math.sin(t * 3.2 + s) + 0.097 * bite
      const lid = 1 - T.MathUtils.smoothstep(Math.abs(blink - 0.083), 0.018, 0.083)
      eye.scale.y =
        (cat ? 1.39 : wolf ? 1.16 : 1) *
        (1 - 0.921 * Math.max(lid, T.MathUtils.smoothstep(nap, 0.13, 0.69)))
      brow.position.y = 0.16 + hello * 0.069 - lift * 0.034
    }
    mouth.scale.y = 1.077 + hello * 0.39 - bite * 0.77
  }
}
