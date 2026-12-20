import { durations, sampleMotion } from './pal-motion.js'
import { apparatus } from './apparatus.js'
import { streetRig } from './riff.js'
import { characters } from './characters.js'
import { bodyChannels } from './physique.js'
import { skaterLeg, skaterArm } from './stance.js'
import { isSkater, hasStreetRig } from './closet.js'
import { colorOf, designOf } from './palette.js'
import { plume } from './animals.js'
import { fabrics, outerwear, beanie } from './sportswear.js'
import { racer } from './racer.js'
import { batchPaintedParts, celPaint, inkPass } from './ink.js'
import { streetKit } from './street.js'
import * as T from 'three'
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
const cocoa = '#522a2a',
  milk = '#fff2d6',
  gold = '#ffbc14'
const profiles = {
  raccoon: ['#ac8c7c', '#2e1b31', '#ebb78f'],
  tiger: ['#ff8714', '#2b1222', '#ffbeb1'],
  wolf: ['#91bedb', '#274268', '#f8b5a1'],
  cat: ['#352a49', '#201729', '#fe97a1'],
  bones: ['#d699ff', '#662b97', '#c48bff'],
  frog: ['#80da4a', '#488e2c', '#fabc91'],
  shark: ['#4297dc', '#2558a3', '#96ecfd'],
  panda: ['#f77722', '#813818', '#ffae74'],
  bunny: ['#fff1e0', '#de946e', '#fa8cad'],
  pup: ['#e8ac62', '#814326', '#fbab83'],
  ghost: ['#b591ff', '#513c86', '#ffb9cf'],
}
// A draft can be carried to a different species and back. Keep the saved
// IDs and use the closest existing cut while on the classic skeleton.
const classicFit = {
  peak: 'flip',
  apex: 'hood',
  loose: 'cargo',
  runner: 'gum',
  jersey: 'turq',
  varsity: 'lime',
  gilet: 'hood',
  wide: 'denim',
  courts: 'skate',
  hikers: 'gum',
  bucket: 'flip',
}
export function makeToy(canvas, look, shared) {
  const kind =
    hasStreetRig(look.kind) && (look.asset || characters[look.kind].builtIn) ? look.kind : 'raccoon'
  const modern = hasStreetRig(kind) && !!look.asset
  const gear = (look.gear || []).map((id) => (modern ? designOf(id) : classicFit[designOf(id)] || id))
  const swatch = (base) => colorOf(look.gear?.find((id) => designOf(id) === base))
  const has = (id) => gear.includes(id)
  const racerMode = isSkater(kind)
  const initialBuild = bodyChannels(look.body)
  let { power, lean, agile, endurance } = initialBuild
  const street = racerMode || ['bones', 'frog', 'shark'].includes(kind),
    bones = kind === 'bones',
    ride = has('deck')
  const [fur, tip, pink] = (modern && characters[kind]?.fur) || profiles[kind]
  const scene = new T.Scene()
  const renderer =
    shared ??
    new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  const ink = ['pixel', 'ink'].includes(look.finish) ? inkPass(renderer, look.finish, racerMode) : null
  const camera = new T.OrthographicCamera(-2.04, 2.04, 2.04, -2.04, 0.1, 60)
  camera.position.set(0, modern ? 2.16 : 2.54, 9)
  camera.lookAt(0, 1.78, 0)
  if (modern) {
    camera.position.y += characters[kind].rise || 0
    camera.zoom = characters[kind].zoom || 1
    camera.updateProjectionMatrix()
  }
  const group = (parent, x = 0, y = 0, z = 0) => {
    const node = new T.Group()
    node.position.set(x, y, z)
    parent.add(node)
    return node
  }
  const light = (color, power, x, y, z) => {
    const l = new T.DirectionalLight(color, power)
    l.position.set(x, y, z)
    scene.add(l)
  }
  if (modern) {
    scene.add(new T.HemisphereLight('#fff0dd', '#dfbfba', 1.45))
    light('#fff0da', 2.24, -4, 7, 5)
    light('#ffe2bb', 3.65, 4, 3, -4)
    light('#ffe6de', 3.6, -4, 3, -5)
    light('#e7eaff', 0.71, 5, 3, 3)
  } else {
    scene.add(new T.HemisphereLight('#ffe3f2', '#f685a5', 1.05))
    light('#fff0d6', 2.42, 5, 7, 4.4)
    light('#ffb655', 6, -4, 4, -6)
    light('#ff6866', 3, 5, 1.3, -4)
    light('#cec6ff', 0.83, -5, 2, 3)
  }
  const materials = new Map()
  function mat(color) {
    if (typeof color === 'object') return color
    if (!materials.has(color))
      materials.set(
        color,
        racerMode && look.finish === 'pixel'
          ? celPaint(color)
          : new T.MeshStandardMaterial({ color, roughness: 0.9 }),
      )
    return materials.get(color)
  }
  // Keep very small details like lace ends cheap and give the larger
  // silhouettes and curved cloth their own denser surfaces.
  const sphere = new T.SphereGeometry(1, 28, 18)
  const medium = new T.SphereGeometry(1, 18, 12)
  const fine = new T.SphereGeometry(1, 10, 8)
  function shape(parent, geo, x, y, z, w, h, d, color) {
    const o = new T.Mesh(geo, mat(color))
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    parent.add(o)
    return o
  }
  const ball = (p, x, y, z, w, h, d, color) => {
    const r = Math.max(w, h, d)
    return shape(p, r > 0.39 ? sphere : r > 0.12 ? medium : fine, x, y, z, w, h, d, color)
  }
  const hoop = (p, x, y, z, r, thick, c) => {
    let m = shape(p, new T.TorusGeometry(r, thick, 10, 40), x, y, z, 1, 1, 1, c)
    m.rotation.x = pi / 2
    return m
  }
  function line(p, pts, r, c) {
    const path = new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt)))
    shape(p, new T.TubeGeometry(path, pts.length > 3 ? 16 : 9, r, 9, false), 0, 0, 0, 1, 1, 1, c)
    for (let pt of [pts[0], pts.at(-1)]) ball(p, ...pt, r, r, r, c)
  }
  function texture(w, h, draw) {
    const image = document.createElement('canvas')
    image.width = w
    image.height = h
    draw(image.getContext('2d'))
    const tex = new T.CanvasTexture(image)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  }
  const shade = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, '#44162bd1')
      g.addColorStop(0.52, '#481c3275')
      g.addColorStop(1, '#481c3200')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }),
  })
  const ground = shape(scene, new T.PlaneGeometry(1, 1), 0, 0.04, -0.04, 3.54, 0.65, 1, shade)
  const shadows =
    modern && !ride
      ? [-1, 1].map(() => shape(scene, ground.geometry, 0, 0, 0, 1.3, 0.22, 1, shade.clone()))
      : []
  const root = group(scene)
  root.position.y = ride ? 0.184 : 0
  root.scale.setScalar(
    racerMode
      ? has('halo')
        ? 0.784
        : ride
          ? 0.835
          : 0.887
      : has('halo')
        ? 0.738
        : has('flip') || has('west') || kind === 'shark'
          ? 0.794
          : ride
            ? 0.836
            : 0.916,
  )
  function frameBuild() {
    // Reserve room once for the highest point of a jump, including tall
    // ears and the elevated deck. Keep the same size throughout the move.
    const fit = ride ? 0.794 : 0.857 - 0.022 * power
    const headroom = has('halo') ? (ride ? 0.748 : 0.765) : has('wings') ? 0.797 : 1
    root.scale.setScalar(Math.min(headroom, fit - (kind === 'cat' ? 0.027 : 0)))
  }
  if (modern) frameBuild()
  else if (racerMode) {
    root.scale.x *= 0.864
    root.scale.z *= 0.864
  }
  let equipment
  let restSize = root.scale.x
  const pivot = group(root)
  const rig = modern ? streetRig(pivot, look, initialBuild) : null
  const hips = group(pivot, 0, 0.99)
  const torso = group(hips)
  torso.name = 'torso'
  const head = group(torso, 0, 1.23, 0.035)
  head.name = 'head'
  const tail = group(hips, 0, -0.01, -0.4)
  if (kind === 'panda' || (racerMode && !rig)) {
    const plumeShape = racerMode ? plume(kind, fur, tip) : null
    const curve = plumeShape?.points ?? [
      [0, 0, 0],
      [-0.65, -0.3, -0.54],
      [-1.28, -0.16, -0.37],
      [-1.34, 0.22, -0.17],
    ]
    const path = new T.CatmullRomCurve3(curve.map((a) => new T.Vector3(...a)))
    const sections = 3
    const geo = new T.TubeGeometry(path, 18 * sections, 0.305, 20, false)
    if (racerMode) {
      // Close the root of the tapered tube even when the tail swings
      // out from behind a narrow, unjacketed torso.
      ball(tail, 0, 0, 0.076, 0.252, 0.248, 0.251, tip)
      // Assign whole faces to a ring, avoiding interpolated colours at boundaries.
      const indicesPerRing = geo.parameters.radialSegments * 6 * sections
      const { shades, rings, radius } = plumeShape
      const coord = geo.attributes.position
      for (let i = 0; i < coord.count; i++) {
        const u = geo.attributes.uv.getX(i)
        const center = path.getPointAt(u)
        const pt = new T.Vector3().fromBufferAttribute(coord, i)
        const width = radius(u)
        pt.sub(center).multiplyScalar(width).add(center)
        coord.setXYZ(i, pt.x, pt.y, pt.z)
      }
      geo.computeVertexNormals()
      for (let j = 0; j < shades.length; j++)
        geo.addGroup(rings[j] * indicesPerRing, (rings[j + 1] - rings[j]) * indicesPerRing, j)
      shape(tail, geo, 0, 0, 0, 1, 1, 1, shades.map(mat))
    } else {
      const colors = []
      for (let i = 0; i < geo.attributes.uv.count; i++) {
        const u = geo.attributes.uv.getX(i)
        const v = new T.Color(
          u < 0.19 || u > 0.84 ? tip : Math.floor(u * 6) % 2 === 0 ? '#ffc273' : fur,
        )
        colors.push(v.r, v.g, v.b)
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      shape(tail, geo, 0, 0, 0, 1, 1, 1, new T.MeshStandardMaterial({ vertexColors: true }))
      ball(tail, ...curve.at(-1), 0.305, 0.305, 0.305, tip)
    }
  } else if (!street) ball(tail, 0, -0.11, -0.22, 0.29, 0.26, 0.29, milk)
  const animateFace =
    racerMode && !rig ? racer({ head, shape, ball, group, line, has, kind, fur, mat }) : null
  if (racerMode) {
    torso.scale.set(0.732, 1.054, 0.65)
    tail.scale.set(0.726, 0.852, 0.83)
    if (!rig) {
      const neck = group(torso)
      neck.name = 'neck'
      ball(neck, 0, 0.924, 0, 0.381, 0.41, 0.359, kind === 'raccoon' ? '#533439' : fur)
    }
  }
  // Keep head and shoe dimensions independent of jacket / upper body size.
  function sizeTorso() {
    torso.scale.x = (racerMode ? 0.732 : 1) * (1 + 0.24 * power - 0.144 * lean)
    torso.scale.z = (racerMode ? 0.65 : 1) * (1 + 0.134 * power - 0.089 * lean)
    if (rig) head.scale.set(0.617 / torso.scale.x, 0.595 / torso.scale.y, 0.572 / torso.scale.z)
    else
      head.scale.set(
        (racerMode ? 0.505 : 1) / torso.scale.x,
        (racerMode ? 0.413 : 1) / torso.scale.y,
        (racerMode ? 0.418 : 1) / torso.scale.z,
      )
  }
  sizeTorso()
  const { jacket, pants, kicks } = fabrics(gear)
  const shirt = has('lime')
    ? '#078d61'
    : has('turq')
      ? '#08a19c'
      : has('berry')
        ? '#c73c72'
        : has('track')
          ? '#4246b0'
          : has('lilac')
            ? '#9059e3'
            : null
  if (!rig)
    ball(
      torso,
      0,
      0.016,
      0,
      racerMode ? 0.538 : 0.686,
      racerMode ? 0.293 : 0.61,
      racerMode ? 0.432 : 0.576,
      bones || racerMode ? '#24192e' : fur,
    )
  const kit = streetKit({
    ball,
    line,
    shape,
    group,
    hoop,
    head,
    torso,
    deckColor: swatch('deck'),
    gear: rig ? gear.filter((id) => id === 'deck') : gear,
    root: pivot,
    kind,
    jacket,
    kicks,
  })
  const fittedHats = rig && rig.model.getObjectByName('Knit')
  if (!fittedHats && has('knit'))
    beanie({
      hat: group(head, 0, kind === 'frog' ? 0.83 : 0.62, kind === 'frog' ? -0.2 : 0),
      shell: kit.shell,
      ball,
    })
  if (!rig) {
    if (jacket) outerwear({ torso, shell: kit.shell, ball, line, has, jacket, shape })
    else if (shirt) {
      if (!has('lime')) {
        ball(torso, 0, 0.112, 0, 0.795, 0.83, 0.68, shirt)
        const hem = hoop(torso, 0, -0.265, 0, 0.708, 0.04, shirt)
        hem.scale.y = 0.856
      }
      const badge = group(torso, 0, 0.1, 0.695)
      if (has('lime')) {
        badge.visible = !racerMode
        badge.position.set(-0.363, 0.294, 0.571)
        badge.rotation.y = -0.53
        badge.scale.setScalar(0.724)
      }
      const bolt = new T.Shape()
      ;[
        [0.07, 0.2],
        [-0.13, -0.018],
        [0, -0.018],
        [-0.07, -0.19],
        [0.138, 0.05],
        [0.023, 0.05],
      ].forEach(([x, y], i) => (i ? bolt.lineTo(x, y) : bolt.moveTo(x, y)))
      shape(badge, new T.ShapeGeometry(bolt), 0, 0, 0, 1, 1, 1, milk)
      if (has('track'))
        for (const x of [-0.21, 0.21])
          line(
            torso,
            [
              [x, -0.21, 0.599],
              [x, 0.13, 0.664],
              [x, 0.39, 0.624],
            ],
            0.026,
            gold,
          )
    } else if (racerMode) {
      // The base body still needs shoulders and a back when the jacket is removed.
      ball(torso, 0, 0.333, 0, 0.711, 0.556, 0.589, fur)
      ball(torso, 0, 0.341, 0.395, 0.443, 0.443, 0.216, milk)
    } else ball(torso, 0, -0.08, 0.41, 0.5, 0.5, 0.23, milk)
  }
  const limbs = []
  const white = new T.MeshBasicMaterial({ color: '#fffdf4' })
  const glass = new T.MeshPhysicalMaterial({ color: '#28121b', roughness: 0.2, clearcoat: 1 })
  // Paint the face onto the curved surface so markings stay flush at every angle.
  if (!racerMode) {
    const faceMap = texture(1536, 768, (c) => {
      c.fillStyle = fur
      c.fillRect(0, 0, 1536, 768)
      c.translate(384, 384)
      function dot(x, y, w, h, ang, color) {
        c.beginPath()
        c.ellipse(x, y, w, h, ang, 0, pi * 2)
        c.fillStyle = color
        c.fill()
      }
      for (const s of [-1, 1]) {
        if (kind === 'panda' || kind === 'pup') {
          dot(203 * s, 78, 87, 62, -s * 0.59, milk)
          dot(99 * s, -64, 31, 20, -s * 0.22, milk)
        }
        if (!street || kind === 'frog')
          dot(135 * s, 48, 31, 21, 0, kind === 'panda' ? '#ff8b67' : '#ffb0ac')
      }
      if (kind === 'ghost') {
        dot(0, -6, 248, 184, 0, '#f8f2ff')
        for (let s of [-1, 1]) dot(s * 108, 0, 66, 79, 0, '#654583')
      }
      if (kind === 'shark' || kind === 'frog') dot(0, 224, 403, 203, 0, milk)
      if (!street) dot(0, 68, 93, 91, 0, kind === 'ghost' ? '#eedcff' : milk)
      const data = c.getImageData(0, 0, 1536, 768)
      let seed = 13
      for (let i = 0; i < data.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647
        const n = (seed / 2147483647 - 0.5) * 18
        for (let j = 0; j < 3; j++) data.data[i + j] += n
      }
      c.putImageData(data, 0, 0)
    })
    const skull = new T.SphereGeometry(1, 48, 32)
    const pos = skull.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i)
      const q = bones ? 1 + 0.159 * y : 1 - 0.126 * y
      pos.setX(i, pos.getX(i) * q)
      pos.setZ(i, pos.getZ(i) * (1 - 0.05 * y))
    }
    skull.computeVertexNormals()
    shape(
      head,
      skull,
      0,
      0,
      0,
      1.22,
      1.002,
      0.947,
      new T.MeshStandardMaterial({ map: faceMap, roughness: 0.95 }),
    )
  }
  const nose = ball(head, 0, 0.001, 0.953, 0.108, 0.069, 0.056, cocoa)
  nose.visible = !street
  ball(nose, -0.31, 0.38, 0.84, 0.21, 0.115, 0.08, white)
  const mouth = group(head, 0, -0.204, 0.939)
  mouth.visible = !street
  ball(mouth, 0, -0.01, 0, 0.172, 0.158, 0.03, '#731931')
  ball(mouth, 0, -0.07, 0.016, 0.133, 0.079, 0.023, '#ff7381')
  for (let s of [-1, 1]) {
    const ear = group(head, s * 0.82, 0.69, -0.075)
    const long = kind === 'bunny',
      flop = kind === 'pup'
    let size = long ? 0.54 : flop ? 0.56 : 0.436
    ear.scale.set(long ? 0.84 : 1, 1, 1)
    ball(ear, 0, 0, 0, 0.358, size, 0.212, flop ? tip : fur)
    if (!flop) {
      ball(ear, 0, 0.056, 0.073, 0.297, size * 0.83, 0.164, milk)
      ball(ear, 0, 0.08, 0.105, 0.23, size * 0.65, 0.148, pink)
    }
    if (kind === 'ghost' || street || has('west')) ear.visible = false
    const eye = group(head, s * 0.426, -0.025, 0.895)
    eye.rotation.y = s * 0.29
    ball(eye, 0, 0, 0, 0.138, 0.166, 0.074, glass)
    ball(eye, -0.04, 0.063, 0.071, 0.044, 0.044, 0.017, white)
    ball(eye, 0.045, -0.045, 0.075, 0.016, 0.014, 0.006, white)
    const happy = group(head, s * 0.426, -0.025, 0.913)
    happy.rotation.y = s * 0.29
    line(
      happy,
      [
        [-0.112, -0.018, 0.006],
        [0, 0.049, 0.006],
        [0.112, -0.018, 0.006],
      ],
      0.028,
      cocoa,
    )
    if (!street)
      line(
        head,
        [
          [0, -0.059, 0.96],
          [s * 0.084, -0.093, 0.965],
          [s * 0.181, -0.067, 0.942],
        ],
        0.019,
        cocoa,
      )
    const arm = group(
      torso,
      s * (rig ? 0.732 : racerMode ? 0.659 : 0.62),
      rig ? 0.69 : racerMode ? 0.538 : 0.31,
      0.05,
    )
    arm.rotation.order = 'ZXY'
    if (!racerMode) {
      ball(arm, 0, -0.273, 0, 0.22, 0.405, 0.216, fur)
      if (shirt && !has('lime')) {
        ball(arm, 0, -0.09, 0, 0.245, 0.27, 0.25, shirt)
        hoop(arm, 0, -0.22, 0, 0.214, 0.025, milk)
      }
      ball(arm, 0, -0.557, 0.012, 0.209, 0.217, 0.207, tip)
    }
    const leg = group(hips, s * (ride ? 0.49 : 0.384), -0.386, 0.018)
    const armRig = racerMode
      ? skaterArm({
          rig,
          pivot,
          torso,
          arm,
          group,
          ball,
          line,
          shape,
          shell: kit.shell,
          kind,
          has,
          coat: jacket,
          shirt,
          fur,
          tip,
          s,
          power,
          lean,
        })
      : null
    if (!racerMode) {
      ball(leg, 0, -0.09, 0, 0.287, 0.334, 0.282, pants?.base || (bones ? '#391b46' : fur))
      if (pants) {
        kit.shell(
          leg,
          [
            [-0.233, 0.294, 0.296],
            [0.08, 0.312, 0.313],
            [0.209, 0.207, 0.224],
          ],
          pants.base,
        )
        line(
          leg,
          [
            [s * 0.218, 0.114, 0.166],
            [s * 0.24, -0.052, 0.199],
            [s * 0.21, -0.227, 0.18],
          ],
          0.044,
          pants.trim,
        )
        if (pants.pocket) ball(leg, s * 0.27, -0.064, 0.099, 0.107, 0.116, 0.122, pants.pocket)
      }
    }
    if (!rig) {
      arm.scale.x *= 1 + power * 0.22 - lean * 0.088
      arm.scale.z *= 1 + power * 0.182 - lean * 0.09
    }
    const shoe = racerMode ? group(pivot) : group(leg, 0, -0.364, 0.086)
    const solve = racerMode
      ? skaterLeg({
          rig,
          pivot,
          shoe,
          ball,
          group,
          line,
          shape,
          shell: kit.shell,
          s,
          power,
          lean,
          pants,
          has,
        })
      : null
    const sneakers = has('sneaks') || has('jam')
    if (!rig) {
      kit.dress(arm, shoe, s)
      if (!has('skate') && !kicks) ball(shoe, 0, 0, 0.04, 0.3, 0.22, 0.383, sneakers ? milk : tip)
      if (sneakers) {
        const accent = has('jam') ? '#ff4767' : shirt || '#24aabb'
        ball(shoe, 0, -0.11, 0.04, 0.316, 0.145, 0.405, '#fff6e8')
        ball(shoe, 0, -0.155, 0.044, 0.314, 0.11, 0.402, '#dea875')
        for (let i = 0; i < 2; i++) {
          line(
            shoe,
            [
              [s * 0.298, -0.055, i * 0.087 + 0.04],
              [s * 0.268, 0.085, i * 0.085 + 0.122],
            ],
            0.021,
            accent,
          )
          line(
            shoe,
            [
              [-0.12, 0.166 - i * 0.031, 0.226 + i * 0.057],
              [0, 0.19 - i * 0.03, 0.24 + i * 0.057],
              [0.12, 0.166 - i * 0.031, 0.226 + i * 0.057],
            ],
            0.021,
            white,
          )
        }
      }
    }
    limbs.push({ s, ear, eye, happy, arm, leg, shoe, solve, armRig })
  }

  if (!fittedHats && has('band')) {
    for (let i = 0; i < 3; i++) {
      const ring = hoop(
        head,
        0,
        (kind === 'frog' ? 0.256 : 0.423) + i * 0.084,
        0,
        (kind === 'frog' ? 1.158 : 1.08) - i * 0.066,
        0.078,
        i === 1 ? milk : gold,
      )
      ring.scale.y = 0.804
    }
  }

  const hat = group(head, 0, kind === 'frog' ? 0.88 : 0.62, kind === 'frog' ? -0.25 : 0)
  if (!fittedHats && has('cap')) {
    ball(hat, 0, 0.062, 0, 1.046, 0.525, 0.861, '#253a9a')
    ball(hat, 0, 0.57, 0, 0.11, 0.08, 0.105, gold)
    ball(hat, 0, -0.045, 0.72, 0.87, 0.07, 0.61, '#345ee0')
    ball(hat, 0, 0.207, 0.825, 0.13, 0.116, 0.039, milk)
  } else if (!fittedHats && has('west')) {
    const brim = ball(hat, 0, -0.052, 0, 1.49, 0.082, 1.129, '#aa5631')
    brim.geometry = sphere.clone()
    const p = brim.geometry.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.pow(p.getX(i), 4) * 3.95)
    brim.geometry.computeVertexNormals()
    ball(hat, 0, 0.19, 0, 0.938, 0.5, 0.801, '#bc6d34')
    ball(hat, 0, 0.096, 0, 0.968, 0.235, 0.844, cocoa)
    ball(hat, 0, 0.119, 0.844, 0.104, 0.104, 0.036, gold)
  } else if (!fittedHats && has('flower')) {
    for (let i = -2; i <= 2; i++) {
      const floral = group(hat, 0.956 * sin(i * 0.46), 0.065 + 0.055 * cos(i), 0.786 * cos(i * 0.46))
      floral.rotation.y = i * 0.46
      for (let n = 0; n < 6; n++)
        ball(
          floral,
          0.141 * sin((n * pi) / 3),
          0.141 * cos((n * pi) / 3),
          0,
          0.085,
          0.11,
          0.081,
          i % 2 ? '#ff8baf' : milk,
        )
      ball(floral, 0, 0, 0.056, 0.105, 0.1, 0.082, gold)
    }
  }
  const halo = hoop(head, 0, 1.19, 0, 0.64, 0.04, swatch('halo')?.primary || '#ffd353')
  halo.name = 'Halo'
  halo.visible = has('halo')
  halo.userData.animated = true
  if (!rig && has('phones')) {
    for (let s of [-1, 1]) {
      ball(head, s * 1.196, -0.05, -0.03, 0.185, 0.375, 0.327, '#312249')
      ball(head, s * 1.304, -0.05, -0.03, 0.159, 0.324, 0.303, '#6a58dc')
      ball(head, s * 1.429, -0.05, -0.03, 0.062, 0.186, 0.182, '#fece52')
    }
    line(
      head,
      Array.from({ length: 15 }, (_, i) => [
        1.316 * cos((pi * i) / 14),
        1.102 * sin((pi * i) / 14),
        -0.25,
      ]),
      0.063,
      '#4836ac',
    )
  }
  if (!fittedHats && has('shades')) {
    const frame = group(
      head,
      0,
      kind === 'frog' ? 0.54 : 0,
      kind === 'frog' ? 0.137 : racerMode ? 0.166 : 0,
    )
    line(
      frame,
      [
        [-0.38, 0.026, 1.052],
        [0, 0.06, 1.044],
        [0.38, 0.026, 1.052],
      ],
      0.044,
      '#2d2046',
    )
    for (const s of [-1, 1]) {
      const lens = group(
        head,
        s * (kind === 'frog' ? 0.645 : 0.48),
        kind === 'frog' ? 0.54 : 0.023,
        bones ? 1.082 : racerMode ? 1.179 : kind === 'frog' ? 1.1 : 1.024,
      )
      lens.rotation.y = s * 0.28
      ball(lens, 0, 0, 0, 0.414, 0.337, 0.075, '#271b43')
      ball(lens, 0, 0, 0.021, 0.372, 0.307, 0.069, '#3d3363')
      for (let i = 0; i < 2; i++)
        line(
          lens,
          [
            [s * 0.108 + i * 0.103 - 0.115, 0.074, 0.09],
            [s * 0.108 + i * 0.103 - 0.045, 0.174, 0.075],
          ],
          0.015,
          '#aeccff',
        )
      line(
        frame,
        [
          [s * 0.769, 0.061, 0.9],
          [s * 1.156, 0.027, 0.536],
          [s * 1.187, 0.044, 0.024],
        ],
        0.034,
        '#302141',
      )
    }
  }
  // The wing roots live inside the garment on the upper back.
  const wings = []
  if (has('wings')) {
    for (const s of [-1, 1]) {
      if (rig) {
        wings.push({ w: rig.wing(s), s })
        continue
      }
      const w = group(torso, s * 0.41, 0.24, -0.402)
      w.name = s < 0 ? 'wing-left' : 'wing-right'
      for (let j = 0; j < 4; j++) {
        let f = ball(
          w,
          s * (0.694 - 0.054 * j),
          0.375 - j * 0.18,
          -0.08,
          0.88 - 0.076 * j,
          0.199,
          0.134,
          j % 2 ? '#bedfff' : '#fff7ec',
        )
        f.rotation.z = s * (0.465 - 0.225 * j)
      }
      ball(w, s * 0.5, 0.14, -0.021, 0.384, 0.238, 0.166, gold).rotation.z = s * 0.37
      wings.push({ w, s })
    }
  }
  let lounge, basketball
  function furniture(motion) {
    if (motion.seated && !lounge) {
      lounge = group(pivot)
      const ottoman = new T.CylinderGeometry(0.918, 0.912, 1, 16)
      for (const [color, y, h, w] of [
        ['#281d3a', 0.074, 0.146, 0.906],
        ['#197976', 0.373, 0.478, 0.975],
        ['#ffc26e', 0.612, 0.037, 0.985],
        ['#31948c', 0.696, 0.147, 1],
      ])
        shape(lounge, ottoman, 0, y, 0, w, h, w * 0.742, color)
      lounge.name = 'Ottoman'
    }
    if (lounge) {
      lounge.visible = motion.seated > 0.001
      lounge.scale.setScalar(T.MathUtils.smoothstep(motion.seated, 0, 0.842))
      lounge.position.set(0, ride ? 0.134 : 0, -0.339)
    }
    if (motion.dribble && !basketball) {
      basketball = group(pivot)
      basketball.name = 'Basketball'
      shape(basketball, new T.IcosahedronGeometry(0.271, 2), 0, 0, 0, 1, 1, 1, '#ff8537')
      for (const a of [0, 1.57]) {
        const stripe = hoop(basketball, 0, 0, 0, 0.269, 0.008, '#442034')
        stripe.rotation.x = a
      }
      for (const s of [-1, 1]) {
        const stripe = hoop(basketball, s * 0.161, 0, 0, 0.216, 0.009, '#442034')
        stripe.rotation.set(0, 1.571, 0)
      }
    }
    if (basketball) {
      basketball.visible = motion.dribble > 0.001
      const size = T.MathUtils.smoothstep(motion.dribble, 0.33, 0.932)
      basketball.scale.setScalar(size)
      const hand = limbs[1].armRig.wrist.position
      const height = motion.dribble ? motion.ball / motion.dribble : 0
      const groundY = ride ? -0.01 : 0.271
      basketball.position.set(
        hand.x + 0.079,
        groundY + (hand.y - 0.426 - groundY) * height,
        hand.z + 0.03,
      )
      basketball.rotation.set(-height * 1.35, 0, 1.057 * height)
    }
  }
  const food = group(hips, 0, 0.042, 1)
  food.name = 'snack'
  ball(food, 0, 0, 0, 0.211, 0.202, 0.193, '#ff314c')
  ball(food, 0.086, 0.211, 0, 0.12, 0.063, 0.065, '#68bd42').rotation.z = 0.5
  line(
    food,
    [
      [0, 0.13, 0],
      [0.012, 0.189, 0],
      [0.047, 0.269, 0],
    ],
    0.02,
    cocoa,
  )
  const weights = []
  // Flat-sided rubber plates, steel hub, recessed ends. The grip runs
  // between the fingers and thumb and turns around the forearm axis.
  const plate = rig ? new T.CylinderGeometry(1, 1, 1, 8).rotateZ(Math.PI / 2) : null
  for (const { arm, armRig } of limbs) {
    const bar = armRig ? group(armRig.wrist, 0, 0, 0.056) : group(arm, 0, -0.57, 0.156)
    if (rig) {
      bar.name = 'dumbbell'
      bar.position.set(0, -0.154, 0.155)
      shape(bar, plate, 0, 0, 0, 0.629, 0.049, 0.049, '#b8acb1')
      for (const s of [-1, 1]) {
        shape(bar, plate, s * 0.267, 0, 0, 0.108, 0.155, 0.155, '#29263b')
        shape(bar, plate, s * 0.314, 0, 0, 0.035, 0.142, 0.142, '#f28a36')
        shape(bar, plate, s * 0.334, 0, 0, 0.023, 0.103, 0.103, '#493e54')
        shape(bar, plate, s * 0.35, 0, 0, 0.019, 0.049, 0.049, '#d7c6bb')
      }
    } else {
      ball(bar, 0, 0, 0, 0.356, 0.049, 0.049, '#343174')
      for (let s of [-1, 1]) ball(bar, s * 0.253, 0, 0, 0.096, 0.16, 0.154, '#6a56d7')
    }
    weights.push(bar)
  }

  if (racerMode && look.finish === 'pixel' && !rig) batchPaintedParts(root)

  let currentBuild = initialBuild
  function setBody(body) {
    const next = bodyChannels(body)
    const keys = Object.keys(next)
    if (
      Object.keys(currentBuild).length === keys.length &&
      keys.every((k) => currentBuild[k] === next[k])
    )
      return
    currentBuild = next
    ;({ power, lean, agile, endurance } = next)
    frameBuild()
    sizeTorso()
    restSize = root.scale.x
    rig.setBuild(next)
  }
  function pose(
    t,
    mode = 'idle',
    sec = 0,
    yaw = 0,
    duration = durations[mode] || 3,
    motion = sampleMotion(mode, sec, duration),
    frameCamera,
  ) {
    const {
      ease,
      jump,
      run,
      nap,
      flex,
      stretch,
      hello,
      eat,
      swing,
      bend,
      turn,
      push,
      spring,
      lift,
      bite,
      sit,
      board,
      step,
      wave,
    } = motion
    const rise = spring * (modern ? 0.327 : racerMode ? 0.264 : 0.301)
    const running = modern && !ride
    const training = modern ? motion.rings + motion.stands : 0
    const boost = modern ? motion.popUp + motion.hang : 0
    const air = boost + rise + (modern || (racerMode && ride) ? 0 : 0.055 * swing * swing)
    const breath = sin(t * 3.2)
    const stand = ride && racerMode ? 1 - board : 0
    const blink = t % 3.73
    kit.pose({ t, blink: blink < 0.134, nap, hello, jump, bite, air })
    if (racerMode && ride) {
      const deck = kit.deck
      deck.position.x = 0.682 * stand - 0.42 * run
      deck.position.z = 0.026 - 0.552 * stand - 0.076 * run
      deck.rotation.order = 'YXZ'
      deck.rotation.y = -1.028 * stand - 1.31 * run
      deck.rotation.z = 0.391 * stand
      deck.scale.setScalar(0.927 - 0.245 * stand)
      // Shrink from the wheels so a disappearing board cannot float under
      // the trailing heel and drop it when the last corner clears.
      if (modern) deck.scale.multiplyScalar(1 - T.MathUtils.smoothstep(training, 0.04, 0.68))
      // Keep the low wheels on the floor while the rider rocks the board.
      const tilt = deck.rotation.z
      deck.position.y = -0.282 + air + deck.scale.y * (1.104 * sin(tilt) + 0.194 * cos(tilt) + 0.191)
    }
    if (modern) {
      root.scale.setScalar(restSize * (1 - 0.225 * training - 0.077 * motion.leanLeg))
      pivot.rotation.order = 'YXZ'
      const angle = pi * motion.inversion
      pivot.rotation.x = angle
      // Center the forward kick over the hands and protect the tallest ears.
      const offset = 2.464 * (1 - cos(angle))
      const shift = -1.945 * sin(angle)
      pivot.position.set(shift * sin(yaw + angle), offset, shift * cos(yaw + angle))
    }
    pivot.rotation.y = yaw + 2 * pi * turn + pi * motion.inversion
    pivot.rotation.z = ride ? rise * 0.48 : 0
    hips.position.y =
      (racerMode ? 1.677 - 0.032 * stand - 0.09 * agile * (1 - sit) : 0.987) +
      air +
      (ride ? 0.139 : 0) +
      0.015 * breath * (1 - sit) -
      (racerMode ? (ride ? 1.27 : 1.291) * sit : 0.24 * nap) -
      push * (modern ? 0.35 : racerMode ? 0.214 : 0.099) -
      (racerMode && ride ? 0.161 * run + 0.048 * step : 0)
    hips.rotation.y =
      (ride ? (racerMode ? -0.061 : -0.18) : 0) + (racerMode ? 0.052 : 0.09) * sin(t * 2) * (1 - ease)
    hips.position.x =
      (ride ? (racerMode ? 0.032 : 0.048) : 0.023) * sin(t * 3.2) * (1 - ease) -
      stand * 0.216 -
      (racerMode && ride ? 0.208 * run : 0)
    hips.position.z = 0
    if (modern) {
      hips.position.y += 0.039 * motion.rebound - motion.crunch
      hips.position.z -= (ride ? 0.065 : 0.146) * push + motion.seated * 0.157
      if (running) {
        hips.position.y += 0.087 * swing * swing - 0.127 * run
        hips.position.x -= 0.075 * step
        hips.rotation.y -= 0.124 * swing
        hips.rotation.z = 0.049 * step
      }
    }
    torso.rotation.x =
      0.108 * stand +
      0.053 * agile +
      (modern ? 0.185 : 0.1) * run +
      (racerMode ? 0.054 : 0.19) * nap +
      0.024 * breath +
      (modern ? 0.303 : 0.145) * push -
      0.067 * lift
    torso.rotation.z = -0.06 * stand + 0.043 * sin(2.9 * t) + swing * 0.09 + bend * 0.36
    head.rotation.z =
      0.042 * sin(t * 2.7 + 0.3) + 0.054 * stand - swing * 0.05 + bend * 0.06 + hello * 0.08
    head.rotation.y =
      (ride ? (racerMode ? 0.508 : 0.245) : racerMode ? 0.25 : 0) +
      (racerMode ? 0.081 : 0.118) * sin(t * 1.6) +
      hello * (racerMode ? -0.411 : 0.158) -
      (racerMode ? 0.348 * eat + 0.158 * run : 0)
    head.rotation.x =
      nap * 0.28 -
      0.046 -
      0.191 * stand +
      (racerMode ? hello * 0.075 : 0) +
      0.045 * cos(3.2 * t) +
      bite * 0.12 -
      0.094 * rise
    if (modern) {
      torso.rotation.x += 0.12 * motion.tuck - 0.106 * motion.follow
      torso.rotation.z += 0.078 * motion.sweep - 0.074 * swing
      head.rotation.z -= 0.069 * motion.sweep
      head.rotation.x -= 0.125 * run + 0.115 * push + 0.106 * motion.sweep + 0.043 * motion.follow
    }
    head.position.x = 0.1 * stand
    head.position.y = (racerMode ? 1.203 : 1.28) + 0.022 * cos(t * 3.2)
    mouth.scale.y =
      0.74 + 0.135 * sin(4 * t) + 0.18 * Math.abs(swing) - nap * 0.54 + 0.24 * jump - bite * 0.52
    // The tail curls behind the deck when seated. Fold the wings up
    // above it while preserving both attachment points on the back.
    tail.position.y = -0.01 - (racerMode ? (ride ? 0.148 : 0.118) * sit : 0)
    const wag = kind === 'cat' ? 2.1 : kind === 'wolf' ? 4.3 : kind === 'tiger' ? 2.8 : 3.4
    tail.rotation.y = (racerMode ? 0.225 : 0.44) * sin(t * wag) - (racerMode ? 0.526 * sit : 0)
    tail.rotation.z = 0.089 * sin(t * 4 + 0.3) + 0.059 * stand - nap * (racerMode ? 0.691 : 0.53)
    halo.position.y =
      (rig
        ? 1.683
        : has('flip') || has('cap') || has('knit') || has('west') || kind === 'shark'
          ? 1.61
          : 1.28) +
      0.045 * sin(t * 3)
    rig?.pose({ hips, torso, head, t, motion, stand })
    animateFace?.({ blink, nap, hello, lift, bite, t, rise })
    food.visible = eat > 0.001
    const snackSize = motion.snack
    food.scale.setScalar(snackSize)
    let snackPoint = null
    if (food.visible) {
      const mouthPoint = hips.worldToLocal(
        head.localToWorld(
          new T.Vector3(
            0,
            rig ? -0.503 : racerMode ? -0.485 : -0.235,
            racerMode ? (rig ? 1.31 : 1.42) + 0.324 * snackSize : 1.127,
          ),
        ),
      )
      food.position.set(0, racerMode ? 0.57 : 0.105, 0.939).lerp(mouthPoint, bite)
      snackPoint = pivot.worldToLocal(food.localToWorld(new T.Vector3()))
    }
    for (const { s, ear, eye, happy, arm, leg, shoe, solve, armRig } of limbs) {
      ear.rotation.z =
        -s * (kind === 'pup' ? 2.9 : 0.62) + 0.082 * sin(t * 3.2 + s) + swing * 0.11 + s * rise * 0.3
      if (kind === 'pup') ear.position.set(s * 1.045, 0.111, has('phones') ? -0.31 : 0)
      else if (kind === 'bunny') ear.position.set(s * 0.615, 0.83, -0.06)
      happy.visible = !street && (jump > 0.25 || nap > 0.3 || hello > 0.5 || bite > 0.5)
      eye.visible = !street && !happy.visible
      eye.scale.y = blink < 0.134 ? 0.1 : 1
      arm.rotation.z =
        s *
        (0.38 +
          0.09 * breath +
          rise * 3.36 +
          stretch * 1.1 +
          flex * (0.4 + lift * 0.62) +
          (s === 1 ? hello * 1.56 + 0.31 * wave : 0))
      arm.rotation.x = -0.19 - (run * 0.58 + s * swing * 0.89) - eat * 1.01 - flex * 0.5
      leg.rotation.x = s * swing * 0.98 - nap * 1.18 + (ride ? 0 : rise * s * 0.73)
      leg.position.y = (racerMode ? -0.154 : -0.386) + push * 0.098
      if (solve) {
        armRig.solve({ hips, motion, stand, breath, rise, snackPoint, snackSize })
        solve({ hips, stand, ride, deck: kit.deck, air, motion, agile, endurance })
      } else {
        shoe.rotation.x = 0.1 * s * swing
        shoe.rotation.y = s * (ride ? 0.46 : 0.23)
        leg.rotation.z = s * 0.178 * agile
        shoe.rotation.z = -leg.rotation.z
      }
    }
    if (snackPoint && racerMode) {
      // Until both hands meet, the apple travels in the reaching palm.
      const palm = limbs[1].armRig.wrist.position.clone()
      palm.add(new T.Vector3(-0.136 - 0.164 * snackSize, 0.056, 0.043))
      food.position.copy(hips.worldToLocal(pivot.localToWorld(palm)))
    }
    for (const { w, s } of wings) {
      w.rotation.z =
        s *
        (0.024 * breath +
          (racerMode ? 0.348 : -0.32) * nap -
          0.15 * push +
          0.28 * jump -
          1.11 * rise +
          0.16 * swing * s)
      w.rotation.y =
        s * (0.32 + 0.094 * breath + (racerMode ? 0.32 : 0.63) * nap + 0.18 * run - 0.24 * jump)
    }
    for (const bar of weights) {
      bar.visible = flex > 0.001
      bar.scale.setScalar(
        rig ? T.MathUtils.smoothstep(flex, 0.61, 0.93) : flex * (racerMode ? 1.19 : 1),
      )
    }
    if (modern) furniture(motion)
    if (training && !equipment) equipment = apparatus(root)
    equipment?.(yaw + pi * motion.inversion, motion, limbs)
    ground.position.y = ride ? -0.04 : 0.04
    ground.scale.x = 3.45 - air
    shade.opacity = Math.max(0.19, 0.87 - air - 0.37 * motion.inversion)
    shadows.forEach((disk, i) => {
      const foot = limbs[i].shoe
      foot.getWorldPosition(disk.position)
      disk.material.opacity = Math.max(0, 0.92 - 2.85 * (disk.position.y - 0.22))
      disk.position.y = 0.006
      disk.position.z += 0.1
    })
    frameCamera?.()
    redraw()
  }
  function redraw() {
    if (ink) ink.render(scene, camera)
    else renderer.render(scene, camera)
  }
  function dispose() {
    rig?.dispose()
    const geos = new Set(),
      mats = new Set()
    scene.traverse((m) => {
      if (m.isMesh) {
        geos.add(m.geometry)
        if (Array.isArray(m.material)) m.material.forEach((item) => mats.add(item))
        else mats.add(m.material)
      }
    })
    for (const g of geos) g.dispose()
    for (const m of mats) {
      m.map?.dispose()
      m.dispose()
    }
    ink?.dispose()
    if (!shared) renderer.dispose()
  }
  return {
    pose,
    dispose,
    redraw,
    scene,
    camera,
    renderer,
    setBody: rig ? setBody : undefined,
    recolor: rig?.recolor,
  }
}
