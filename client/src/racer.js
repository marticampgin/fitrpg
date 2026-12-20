import * as T from 'three'
import { sculptHead,smile } from './sculpt.js'
import { markings } from './animals.js'
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js'
const cream = '#ffe2ad',
  black = '#251028',
  tan = '#94646a',
  cap = '#ffcd12'

// Small convex pieces make the cheek points, mask, ear folds and muzzle read
// from the sides as well as from the front. The eyes and grin remain poseable.
export function racer({ head, shape, ball, group, has, kind, fur, line,mat }) {
  const riff = kind === 'raccoon',
    cat = kind === 'cat',
    wolf = kind === 'wolf'
  const eyes = []
  const flat = (color) => new T.MeshBasicMaterial({ color })
  const mask = flat('#2d142d'),
    bone = flat('#fff2c3'),
    honey = flat('#ffcc12')
  const furLight = flat('#ffdaa7')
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
  const {front,mark}=sculptHead({head,shape,mat,kind,fur:riff?tan:fur})
  const animateSmile=smile({head,shape,front,kind,ink:mask,enamel:bone})
  for (const s of [-1, 1]) {
    const side = group(head)
    side.scale.x = s
    let ear
    if (!riff) ear = markings({ kind, side, hull, ball, group, fur,line,front,mark,shape,mat })
    else {
      mark(side,mask,[[0,.106,-.112],[.247,.24,-.219],[.55,.309,-.265],[.941,.226,-.168],[1.359,.085,-.241],[1.965,-.183,-.299],[2.127,-.265,-.265]])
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
    const eye = group(side, .45,.016,front(.45,.016)+.048)
    eye.rotation.y=.402
    eye.rotation.z=cat?.149:wolf?.217:.293
    const lens=cat?flat('#9fff85'):wolf?flat('#83f4ff'):bone
    const contour=[
      [-.315,.071,.014],[-.127,.112,.009],[.143,.117,-.004],[.355,.084,-.046],
      [.274,-.049,-.015],[.153,-.139,.004],[-.013,-.156,.027],[-.16,-.133,.033],[-.253,-.066,.028],
      [-.089,-.025,.046],[0,.001,-.177]
    ]
    hull(eye,mask,contour.map(([x,y,z])=>[x*1.155,y*1.26,z-.018]))
    hull(eye,lens,contour)
    ball(eye,-.065,-.015,.044,cat?.101:.115,.126,.032,flat(cat?'#024740':wolf?'#164b6a':'#693235'))
    ball(eye,-.065,-.009,.064,cat?.073:.087,.111,.022,mask)
    ball(eye,-.098,.041,.086,.036,.034,.013,flat('#fffff2'))
    ball(eye,-.022,-.072,.081,.017,.016,.009,bone)
    const brow=group(side,.463,.163,1.083)
    brow.rotation.y=.422
    brow.rotation.z=cat?.133:wolf?.24:.327
    hull(brow,black,[
      [-.401,-.094,.056],[-.35,.052,.025],[.056,.099,.009],[.477,.016,-.102],
      [.271,-.087,.012],[-.082,-.103,.059],[0,.079,-.221],[-.31,-.058,-.12]
    ])
    hull(brow,cat?flat('#d1a5a3'):bone,[
      [-.323,.063,.021],[-.244,.143,-.007],[-.097,.166,-.026],
      [.278,.078,-.084],[.143,.068,-.044],[-.184,.054,-.215]
    ])
    eyes.push({ eye, brow, ear, s })
  }
  const nose=group(head,0,-.209,front(0,-.209)-.018)
  if(cat)nose.scale.set(.801,.83,.8)
  hull(nose,cat?'#ef6272':black,mirror([
    [0,.101,.117],[.174,.088,.097],[.204,.052,.074],[.171,-.009,.122],
    [.071,-.094,.139],[0,-.121,.149],[0,.013,.162],[0,.056,-.103],[.133,-.061,-.078],[0,-.149,.025]
  ]))
  ball(nose,-.069,.055,.148,.053,.019,.016,cream)
  if (has('flip')) {
    const hat = group(head, 0, 0.566, -0.089)
    hat.rotation.y = 0.123
    hat.rotation.z = -0.063
    hat.rotation.x = -0.068
    const dome = (radius, y) =>
      Array.from({ length: 40 }, (_, i) => {
        const a = (i * Math.PI) / 20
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
        (cat ? 1.27 : wolf ? 1.08 : 1) *
        (1 - 0.921 * Math.max(lid, T.MathUtils.smoothstep(nap, 0.13, 0.69)))
      brow.position.y = 0.16 + hello * 0.069 - lift * 0.034
    }
    animateSmile(1.05+hello*.37-bite*.77-nap*.68)
  }
}
