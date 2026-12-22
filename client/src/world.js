import * as T from 'three'

// One colored mesh per lighting group, including window lights and foliage.
// A deterministic layout keeps architecture still when the wearer changes.
export function makeRoom(canvas, place, trophies = 0, shared) {
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 65)
  const renderer =
    shared ??
    new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'low-power',
    })
  const { sin, cos, PI } = Math
  const pi = PI
  let seed = 17112
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const pool = new Map()
  const templates = new Map()
  const solid = new T.MeshLambertMaterial({ vertexColors: true })
  const glow = new T.MeshBasicMaterial({ vertexColors: true })
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    temp = new T.Vector3(),
    v = new T.Vector3(),
    color = new T.Color()
  function geo(kind) {
    if (!templates.has(kind)) {
      const shape =
        kind === 'box'
          ? new T.BoxGeometry()
          : kind === 'orb'
            ? new T.IcosahedronGeometry(0.5, 0)
            : kind === 'disk'
              ? new T.CylinderGeometry(0.5, 0.5, 1, 24)
              : kind === 'pine'
                ? new T.ConeGeometry(0.54, 1, 8)
                : kind === 'rim'
                  ? new T.TorusGeometry(0.5, 0.036, 6, 36)
                  : new T.CylinderGeometry(0.46, 0.51, 1, 9)
      const g = shape.index ? shape.toNonIndexed() : shape
      templates.set(kind, g)
      if (shape !== g) shape.dispose()
    }
    return templates.get(kind)
  }
  function part(kind, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const material = c.startsWith('!') ? glow : solid
    color.set(material === glow ? c.slice(1) : c)
    const shape = geo(kind)
    matrix.compose(temp.set(x, y, z), q.setFromEuler(new T.Euler(rx, ry, rz)), v.set(w, h, d))
    if (!pool.has(material)) pool.set(material, { p: [], c: [] })
    const dest = pool.get(material)
    const positions = shape.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      temp.fromBufferAttribute(positions, i).applyMatrix4(matrix)
      dest.p.push(temp.x, temp.y, temp.z)
      const light =
        material === glow
          ? 1
          : 0.8 + 0.24 * Math.min(1, Math.max(0, temp.y / 2.5)) + 0.105 * (positions.getY(i) + 0.5)
      dest.c.push(color.r * light, color.g * light, color.b * light)
    }
  }
  const box = (...args) => part('box', ...args)
  const tube = (...args) => part('tube', ...args)
  const orb = (...args) => part('orb', ...args)
  const disk = (...args) => part('disk', ...args)
  const rim = (...args) => part('rim', ...args)
  function batch(parent = scene) {
    for (const [material, { p, c }] of pool) {
      const shape = new T.BufferGeometry()
      shape.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      shape.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      shape.computeVertexNormals()
      parent.add(new T.Mesh(shape, material))
    }
    pool.clear()
  }
  const wood = '#a96650',
    walnut = '#64354a',
    dark = '#241e39',
    sand = '#ffe3bd',
    gold = '#e3a342',
    warm = '!#ffcf84',
    milk = '!#fff1c4',
    blue = '!#60e4ee'
  const indoor = place === 'den' || place === 'suite',
    evening = place === 'suite',
    garden = place === 'garden',
    ship = place === 'station',
    court = place === 'hoops',
    roof = place === 'roof'
  const backdrop = document.createElement('canvas')
  backdrop.width = 32
  backdrop.height = 512
  const ctx = backdrop.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 512)
  const colors = ship
    ? ['#0b112f', '#512984', '#7193da']
    : evening
      ? ['#11132c', '#414382', '#f2687d']
      : garden
        ? ['#f5ae9e', '#ffdbb0', '#ffefe0']
        : roof
          ? ['#52317b', '#df546c', '#ffb963']
          : court
            ? ['#405197', '#f9806b', '#ffca6c']
            : ['#638299', '#ffbd83', '#ffefa1']
  colors.forEach((c, i) => sky.addColorStop([0, 0.398, 0.76][i], c))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 32, 512)
  const gradient = new T.CanvasTexture(backdrop)
  gradient.colorSpace = T.SRGBColorSpace
  scene.background = gradient
  scene.add(new T.HemisphereLight(ship ? '#d8e6ff' : '#ffe6e3', '#e6a698', 1.62))
  const sun = new T.DirectionalLight(evening || ship ? '#bbdbff' : '#ffe7c0', 2.08)
  sun.position.set(-5.3, 7, 3.8)
  scene.add(sun)
  const bounce = new T.DirectionalLight(ship ? '#98cfff' : '#ffafad', 1.14)
  bounce.position.set(6, 4, -3)
  scene.add(bounce)
  const actors = []
  function actor(draw, f) {
    batch()
    const group = new T.Group()
    draw()
    batch(group)
    scene.add(group)
    actors.push((t) => f(group, t))
  }
  function cushion(c, x, y, z, w, h, d) {
    box(c, x, y, z, w - 0.129, h, d)
    box(c, x, y, z, w, h, d - 0.129)
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        disk(c, x + s * (w / 2 - 0.066), y, z + k * (d / 2 - 0.066), 0.132, h, 0.132)
  }
  function planter(x, z, h = 1, y = 0) {
    const pot = evening ? dark : sand
    tube(pot, x, y + 0.226 * h, z, 0.462 * h, 0.434 * h, 0.462 * h)
    tube(gold, x, y + 0.422 * h, z, 0.477 * h, 0.056 * h, 0.477 * h)
    for (let i = 0; i < 13; i++) {
      const a = i * 2.39,
        b = 0.095 + (i % 5) * 0.084
      const end = 0.51 + 0.7 * (0.57 - b) + rand() * 0.224
      orb(
        ['#296c5d', '#274c52', '#689c69', '#9cbc77'][i % 4],
        x + cos(a) * b * h,
        y + end * h,
        z + sin(a) * b * h,
        0.364 * h,
        (0.794 + rand() * 0.499) * h,
        0.159 * h,
        0.13,
        -a,
        -b * 2.4,
      )
    }
  }
  function cup(x, y, z, i) {
    const hue = ['#f5aa53', '#f45579', '#6cddd9', '#bb88f2', '#84d66c', '#ffd168'][i % 6]
    box(dark, x, y + 0.043, z, 0.269, 0.086, 0.223)
    box(gold, x, y + 0.051, z + 0.114, 0.135, 0.041, 0.013)
    tube(gold, x, y + 0.159, z, 0.064, 0.158, 0.066)
    tube(hue, x, y + 0.29, z, 0.233, 0.178, 0.212, pi, 0, 0)
    tube(gold, x, y + 0.384, z, 0.261, 0.043, 0.249)
    for (const side of [-1, 1]) rim(gold, x + side * 0.122, y + 0.301, z, 0.11, 0.14, 0.123)
  }
  function shelf(x, y, z) {
    if (!indoor) for (const s of [-1, 1]) box(dark, x + 0.563 * s, y / 2, z, 0.074, y, 0.274)
    for (let tier = 0; tier < 2; tier++) {
      box(dark, x, y + tier * 0.59, z, 1.33, 0.092, 0.402)
      box(gold, x, y + 0.02 + tier * 0.59, z + 0.21, 1.3, 0.019, 0.02)
      for (let j = 0; j < 3; j++) {
        const i = tier * 3 + j
        if (i < trophies) cup(x + 0.38 * (j - 1), y + tier * 0.59 + 0.05, z, i)
        else box('#6d465a', x + 0.38 * (j - 1), y + tier * 0.59 + 0.064, z, 0.248, 0.028, 0.21)
      }
    }
    for (const s of [-1, 1]) box(walnut, x + 0.613 * s, y + 0.52, z - 0.162, 0.059, 1.162, 0.064)
  }
  const floor = indoor
    ? evening
      ? '#57495e'
      : '#c88663'
    : ship
      ? '#50587a'
      : garden
        ? '#b68c82'
        : roof
          ? '#543e69'
          : '#b74354'
  box(floor, 0, -0.076, 0, 28, 0.15, 9)
  if (indoor || garden) {
    for (let i = -9; i < 10; i++) {
      const z = 0.461 * i
      box(evening ? '#382941' : '#865651', 0, 0.001, z, 24, 0.008, 0.013)
      for (let j = -4; j <= 4; j++)
        box(evening ? '#362440' : '#965f54', (i % 2) + 2 * j, 0.003, z + 0.23, 0.01, 0.006, 0.46)
    }
  } else if (ship || roof) {
    for (let j = -11; j <= 11; j++) {
      box(dark, j * 1.07, 0.008, 0, 0.017, 0.017, 9)
      if (Math.abs(j) < 5) box(dark, 0, 0.008, j * 1.07, 24, 0.016, 0.018)
    }
  }
  if (ship || evening) {
    for (let i = 0; i < 110; i++) {
      const d = 0.019 + rand() * 0.026
      orb(i % 2 ? milk : blue, (rand() - 0.5) * 18, rand() * 6.6 - 1.6, -10, d, d, d)
    }
  }
  if (!ship && !garden) {
    disk(
      evening ? milk : '!#ffdf94',
      1.52,
      2.18,
      -9.6,
      evening ? 0.939 : 1.55,
      0.063,
      evening ? 0.939 : 1.55,
      pi / 2,
    )
    for (let i = 0; i < 2; i++) {
      for (let j = -12; j <= 12; j++) {
        const x = j * 0.758 + (i ? 0.428 : 0),
          y = rand() * 1.55 + (0.57 - i * 0.38),
          z = -8.5 + i * 2.5
        const base = evening
          ? ['#302c58', '#1d1b3d']
          : roof
            ? ['#a34565', '#4f2e5e']
            : ['#995473', '#663e62']
        box('!' + base[i], x, y - 2.55, z, 0.778, 5.1, 0.428)
        if (rand() > 0.36) box('!' + base[i], x + 0.095, y + 0.184, z, 0.048, 0.399, 0.081)
        for (let l = 0; l < 3; l++)
          for (let h = 0; h < 9; h++)
            if (rand() > 0.694)
              box(
                rand() > 0.49 ? warm : evening ? blue : '!#e68469',
                x + (l - 1) * 0.178,
                y - 0.114 - h * 0.203,
                z + 0.223,
                0.102,
                0.069,
                0.014,
              )
      }
    }
    if (!evening)
      for (let i = 0; i < 10; i++)
        orb(
          '!#ffaf89',
          (rand() - 0.5) * 15,
          2.61 + rand() * 2.2,
          -9.8,
          rand() * 3.2 + 0.65,
          0.049 + rand() * 0.125,
          0.19,
        )
  }
  if (indoor) {
    const wall = evening ? '#25203d' : '#cc856d'
    box(wall, 0, 0.408, -3.33, 26, 0.818, 0.26)
    for (const dir of [-1, 1]) {
      box(wall, dir * 8.15, 3.28, -3.5, 11.44, 6.65, 0.23)
      for (let j = 0; j < 22; j++)
        box(evening ? '#49344c' : wood, dir * (2.5 + j * 0.23), 3.29, -3.34, 0.073, 6.61, 0.12)
    }
    for (const x of [-2.397, -1.03, 1.034, 2.397]) box(dark, x, 3.22, -3.24, 0.088, 5.71, 0.15)
    for (const y of [0.84, 3.79, 4.35]) box(dark, 0, y, -3.267, 5.132, 0.085, 0.097)
    box(walnut, 0, 0.77, -3.145, 5.2, 0.097, 0.319)
    box(wall, 0, 5.65, -3.212, 26, 2.619, 0.48)
    box(warm, 0, 4.36, -2.91, 24, 0.044, 0.08)
    for (const x of [-3.4, 1.73, 3.71]) {
      const y = x === 1.73 ? 3.366 : 3.774
      tube(dark, x, y + 1.6, -2.42, 0.022, 3.16, 0.024)
      tube(gold, x, y, -2.42, 0.216, 0.128, 0.21)
      disk(warm, x, y - 0.25, -2.42, 0.382, 0.43, 0.392)
      tube(walnut, x, y - 0.46, -2.42, 0.393, 0.051, 0.384)
    }
    const textile = evening ? '#17616b' : '#986254'
    // Low modular sofa with turned ends, double piping and offset pillows.
    for (let i = 0; i < 4; i++) {
      const x = -2.26 + i * 0.99
      cushion(dark, x, 0.17, -2.13, 0.983, 0.22, 1.05)
      cushion(textile, x, 0.405, -2.1, 0.98, 0.324, 1.016)
      cushion(evening ? '#34777c' : '#d78359', x, 0.574, -2.1, 0.975, 0.063, 1)
      box(textile, x, 0.833, -2.508, 0.983, 0.754, 0.21, -0.105)
    }
    for (const x of [-2.73, 1.19]) cushion(textile, x, 0.57, -2.106, 0.215, 0.815, 1.122)
    box(evening ? '#e59e61' : '#458b80', -2.12, 0.905, -2.14, 0.596, 0.58, 0.208, -0.139, 0.212, 0.214)
    box(sand, 0.692, 0.89, -2.14, 0.59, 0.56, 0.194, -0.11, -0.2, -0.12)
    disk(evening ? '#332b50' : '#a34a55', -0.25, 0.019, 0.033, 4.678, 0.03, 2.75)
    for (const r of [4.27, 4.035])
      rim(evening ? '#d5a862' : '#ffc390', -0.25, 0.041, 0.033, r, r * 0.575, 0.12, pi / 2)
    for (const x of [-2.96, 2.76, -4.76]) planter(x, -1.56, 1.59)
    for (const x of [-1.76, -1.35]) planter(x, -2.91, 0.523, 0.83)
    box(dark, 1.834, 0.54, -2.077, 1.052, 1.077, 0.742)
    for (let i = 0; i < 7; i++)
      box(i % 2 ? wood : walnut, 1.386 + i * 0.15, 0.54, -1.691, 0.128, 1.035, 0.037)
    shelf(1.852, 1.13, -2.112)
    for (const x of [-4.25, 4.15]) {
      box(dark, x, 2.42, -3.11, 1.66, 2, 0.1)
      box(sand, x, 2.42, -3.04, 1.48, 1.83, 0.061)
      disk('#cf5256', x, 2.725, -2.99, 0.74, 0.08, 0.74, pi / 2)
      part('pine', '#256669', x + 0.1, 2.06, -2.906, 1.126, 0.809, 0.01)
    }
  }
  if (evening) {
    for (let i = 0; i < 6; i++)
      box('#312238', -4.02 - i * 0.14, 0.12 + i * 0.22, -0.57 - i * 0.415, 2.978, 0.236, 0.442)
    for (let i = 0; i < 3; i++)
      rim(warm, -1.69, 3.825 - i * 0.235, -1.86, 1.48 - i * 0.279, 1.48 - i * 0.279, 0.97, pi / 2)
    for (const x of [-1.824, 2.11]) {
      box('#212032', x, 0.574, -1.18, 0.54, 1.123, 0.506)
      for (const y of [0.354, 0.814]) {
        disk('#302344', x, y, -0.913, 0.404, 0.056, 0.404, pi / 2)
        rim(gold, x, y, -0.877, 0.348, 0.348, 0.297)
        disk('#8e6e75', x, y, -0.85, 0.172, 0.044, 0.172, pi / 2)
      }
    }
    actor(
      () => {
        for (let i = 0; i < 12; i++)
          box(i % 2 ? blue : '!#ec6394', -1.812 + i * 0.047 - 0.258, 0.252, -0.882, 0.029, 0.347, 0.012)
      },
      (g, t) => {
        g.scale.y = 0.244 + sin(t * 5) ** 2 * 0.599
        g.position.y = 0.866
      },
    )
  }
  if (roof || court) {
    for (let i = -16; i <= 16; i++) box(dark, i * 0.778, 1.092, -3.697, 0.047, 2.173, 0.05)
    for (const y of [0.124, 1.04, 2.143]) box(dark, 0, y, -3.696, 25, 0.052, 0.072)
    box(roof ? '#34243e' : '#672339', 0, 0.23, -3.492, 27, 0.456, 0.411)
    for (const s of [-1, 1]) {
      const x = 3.056 * s
      box(dark, x, 2.05, -3.132, 0.074, 4.244, 0.092)
      box(dark, x, 4.081, -3.112, 1.046, 0.316, 0.145)
      for (let i = -1; i < 2; i++) box(milk, x + i * 0.328, 4.07, -3.019, 0.284, 0.235, 0.079)
    }
  }
  if (roof) {
    const rubber = '#34314d'
    for (const x of [-2.156, 2.156]) {
      for (const s of [-1, 1]) {
        const side = x + s * 0.384
        box(dark, side, 1.462, -2.163, 0.098, 2.882, 0.128)
        box('#d35656', side, 1.781, -2.076, 0.063, 2.22, 0.051)
        box(rubber, side, 0.072, -2.07, 0.229, 0.14, 1.237)
        for (let i = 0; i < 9; i++)
          disk(dark, side, 1.24 + i * 0.15, -2.048, 0.043, 0.073, 0.043, pi / 2)
      }
      box(dark, x, 2.936, -2.164, 0.974, 0.118, 0.112)
      tube(sand, x, 1.718, -1.96, 0.053, 1.868, 0.053, 0, 0, pi / 2)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const d = 0.568 - 0.082 * i
          disk(
            [rubber, '#81335b', rubber][i],
            x + (0.52 + 0.128 * i) * s,
            1.714,
            -1.96,
            d,
            0.122,
            d,
            0,
            0,
            pi / 2,
          )
        }
      for (const z of [-1.79, -0.903]) box(dark, x, 0.315, z, 0.163, 0.631, 0.144)
      cushion(rubber, x, 0.575, -1.261, 0.488, 0.182, 1.578)
      for (const s of [-1, 1]) box('#fd7956', x + s * 0.19, 0.662, -1.261, 0.03, 0.017, 1.511)
    }
    for (let i = 0; i < 3; i++)
      for (const s of [-1, 1])
        box(
          i % 2 ? warm : dark,
          s * 0.101 + i * 0.32 - 3.74,
          0.021,
          0.5 - s * 0.191,
          0.098,
          0.022,
          0.458,
          0,
          0.515 * s,
        )
    shelf(3.627, 0.67, -1.973)
    for (let j = 0; j < 2; j++) {
      const x = 1.695 + j * 0.392
      orb(j ? '#ea7948' : '#7e42a2', x, 0.182, -0.46, 0.374, 0.39, 0.39)
      rim(dark, x, 0.377, -0.46, 0.219, 0.248, 0.91)
    }
  }
  if (court) {
    box('#e49b63', 0, 0.008, -0.53, 2.84, 0.022, 6.574)
    for (const s of [-1, 1]) box(sand, s * 1.41, 0.03, -0.53, 0.053, 0.017, 6.57)
    for (let i = 0; i < 2; i++)
      rim(sand, 0, 0.034, 1.255, 2.832 - i * 0.079, 2.832 - i * 0.079, 0.348, pi / 2)
    box(sand, 0, 0.039, 1.268, 3.55, 0.019, 0.053)
    for (const x of [-2.024, 3.932]) {
      box(dark, x, 1.639, -2.923, 0.163, 3.286, 0.169)
      box('#1d4867', x, 3.02, -2.671, 1.692, 1.148, 0.127)
      box('#ffe3c3', x, 3.02, -2.592, 1.594, 1.043, 0.056)
      box('#cf404b', x, 2.953, -2.55, 0.722, 0.608, 0.059)
      box('#f5b672', x, 2.953, -2.511, 0.632, 0.519, 0.03)
      box('#de3b42', x, 2.719, -2.41, 0.224, 0.117, 0.354)
      rim('#cc3144', x, 2.716, -2.132, 0.586, 0.586, 0.746, pi / 2)
      for (let i = 0; i < 12; i++)
        for (const s of [-1, 1]) {
          const a = (i / 6) * pi
          box(
            sand,
            x + 0.23 * sin(a),
            2.529,
            -2.132 + 0.23 * cos(a),
            0.018,
            0.427,
            0.019,
            0.261,
            a,
            s * 0.469,
          )
        }
      rim(sand, x, 2.352, -2.132, 0.339, 0.339, 0.342, pi / 2)
    }
    shelf(1.95, 0.47, -2.664)
    for (const s of [-1, 1]) {
      const x = 1.971 + s * 0.203
      orb('#f88936', x, 0.208, -1.198, 0.455, 0.472, 0.453)
      rim(walnut, x, 0.221, -1.19, 0.44, 0.44, 0.321, 1.282, 0, 0.095)
      rim(walnut, x, 0.221, -1.19, 0.44, 0.44, 0.321, 0, 1.423)
    }
  }
  if (garden) {
    disk('!#ff6960', 1.281, 2.361, -8.712, 1.776, 0.08, 1.776, pi / 2)
    for (let layer = 0; layer < 2; layer++)
      for (let i = -8; i <= 8; i++) {
        const x = i * 0.932 + 0.12 * rand(),
          h = 2.1 + rand() * 2.462
        part(
          'pine',
          layer ? '#835a73' : '#c4868a',
          x,
          -0.21 - layer * 0.65,
          -7.16 + layer * 0.71,
          3.54 + rand(),
          h,
          1.86,
          0.02,
          0.1,
          0.152 * (rand() - 0.5),
        )
        if (layer)
          for (let k = 0; k < 6; k++)
            part(
              'pine',
              '#593a57',
              x + k * 0.185,
              0.15 + rand() * 0.228,
              -5.79,
              0.522,
              0.64 + rand() * 0.445,
              0.622,
            )
      }
    box('#502643', 0, 0.431, -3.655, 24, 0.856, 0.223)
    for (let i = -22; i <= 22; i++) box(walnut, i * 0.431, 0.496, -3.54, 0.401, 0.884, 0.121)
    for (const y of [0.26, 1.03]) box(dark, 0, y, -3.49, 24, 0.098, 0.33)
    const red = '#dc3e31'
    for (const x of [-1.614, 1.614]) {
      tube(red, x, 1.87, -2.924, 0.255, 3.743, 0.256, 0, 0, (0.054 * x) / 1.614)
      tube('#25203a', x, 0.343, -2.925, 0.353, 0.683, 0.356)
      box(red, x, 3.302, -2.924, 0.565, 0.153, 0.544)
      for (let j = 0; j < 3; j++)
        orb('#63656a', x + 0.27 * j, 0.18, -1.91 - 0.17 * j, 0.683, 0.621 - j * 0.104, 0.672)
    }
    for (const y of [2.979, 3.558]) box(red, 0, y, -2.891, 4.415, 0.189, 0.246)
    box(gold, 0, 3.257, -2.846, 0.518, 0.739, 0.236)
    box(dark, 0, 3.257, -2.719, 0.46, 0.671, 0.028)
    box(dark, 0, 3.784, -2.916, 4.896, 0.273, 0.49)
    for (const s of [-1, 1]) {
      box(dark, s * 2.514, 3.86, -2.916, 0.743, 0.26, 0.486, 0, 0, s * 0.199)
      tube(walnut, s * 3.25, 2.04, -2.54, 0.482, 4.34, 0.514, 0, 0, s * 0.227)
      for (let j = 0; j < 4; j++)
        tube(walnut, s * 2.811, 2.623 + j * 0.375, -2.51, 0.162, 1.88, 0.192, 0, 0, -s * 0.648)
      for (let j = 0; j < 67; j++)
        orb(
          ['#e65976', '#fa9b99', '#feaec0', '#f57889'][j % 4],
          s * (2.43 + rand() * 3.24),
          2.57 + rand() * 1.97,
          -3.437 + rand() * 1.712,
          0.846 + rand() * 0.63,
          0.59 + rand() * 0.656,
          0.94,
        )
      const x = s * 2.073
      tube('#46415c', x, 0.568, -1.35, 0.229, 1.098, 0.229)
      box(walnut, x, 1.106, -1.363, 0.624, 0.143, 0.624)
      box(warm, x, 1.39, -1.35, 0.456, 0.456, 0.434)
      for (const d of [-1, 1]) box(dark, x + 0.201 * d, 1.39, -1.125, 0.036, 0.512, 0.042)
      part('pine', dark, x, 1.767, -1.35, 0.919, 0.357, 0.94)
      orb(gold, x, 1.975, -1.35, 0.142, 0.159, 0.17)
      planter(s * 3.342, -0.869, 1.16)
    }
    for (let j = 0; j < 74; j++)
      orb('#ffd5c1', (rand() - 0.5) * 8, 0.045, rand() * 4 - 2, 0.091, 0.022, 0.066)
    shelf(3.62, 0.39, -2.16)
    for (let i = 0; i < 4; i++)
      actor(
        () => {
          for (let k = 0; k < 8; k++)
            orb(
              k % 2 ? '!#ffafac' : '!#ffe4cf',
              rand() * 8 - 4,
              rand() * 0.711,
              -1.6,
              0.107,
              0.041,
              0.073,
              0.6,
            )
        },
        (g, t) => {
          g.position.set(sin(t + i) * 0.556, 4.88 - ((t * 0.398 + 1.336 * i) % 5.418), 0)
          g.rotation.z = 0.074 * sin(t + i)
        },
      )
  }
  if (ship) {
    disk('!#58cddb', -1.59, 1.45, -8.11, 4.068, 0.183, 4.068, pi / 2)
    disk('!#2363af', -1.51, 1.412, -7.956, 3.95, 0.176, 3.95, pi / 2)
    for (const i of [1, 2, 3, 4, 5, 6])
      orb(
        i % 2 ? '!#48aea6' : '!#21898f',
        -1.48 + 0.92 * cos(i),
        1.416 + 1.31 * sin(i),
        -7.797,
        1.021,
        0.602,
        0.116,
        0.519,
        0.173,
        i,
      )
    disk('!#ffc990', 1.52, 2.36, -6.638, 0.846, 0.08, 0.846, pi / 2)
    rim('!#ff9b88', 1.52, 2.36, -6.218, 1.343, 0.261, 0.47, 0.03, 0, -0.624)
    const hull = '#7c84a3'
    for (const s of [-1, 1]) {
      box('#242744', s * 7.124, 2.713, -3.56, 8.48, 5.823, 0.614)
      for (let i = 0; i < 8; i++) {
        const x = s * (2.846 + i * 0.889)
        box(hull, x, 2.55, -3.217, 0.835, 4.975, 0.431)
        box(dark, x, 2.54, -2.97, 0.642, 2.612, 0.093)
        for (let j = 0; j < 9; j++)
          box(j % 3 === 0 ? blue : '#42527a', x, 1.68 + j * 0.212, -2.89, 0.525, 0.123, 0.052)
      }
      box(dark, s * 2.349, 2.324, -3.316, 0.381, 4.734, 0.634, 0, 0, s * 0.133)
      box(blue, s * 2.349, 2.324, -2.98, 0.056, 4.734, 0.014, 0, 0, s * 0.133)
      box(hull, s * 2.012, 0.62, -2.015, 1.174, 1.154, 1.263)
      box('#252540', s * 2.012, 1.177, -1.794, 1.155, 0.171, 0.896, 0.386)
      for (let i = -1; i < 2; i++)
        box(i ? blue : warm, s * 2.012 + 0.294 * i, 1.265, -1.735, 0.223, 0.038, 0.512, 0.39)
      box('#222444', s * 2.028, 0.652, -1.355, 0.825, 0.696, 0.077)
      box(blue, s * 2.012, 0.862, -1.305, 0.649, 0.044, 0.045)
    }
    for (const y of [0.393, 4.773]) box(hull, 0, y, -3.306, 6, 1.062, 0.608)
    for (const y of [0.829, 4.351]) box(blue, 0, y, -2.973, 5, 0.066, 0.136)
    disk('#34365e', 0, 0.017, 0, 3.512, 0.047, 2.656)
    rim(blue, 0, 0.056, 0, 3.34, 2.451, 0.318, pi / 2)
    shelf(3.891, 0.139, -1.245)
    actor(
      () => {
        orb('#c4d2ec', 0, 0, 0, 0.63, 0.567, 0.54)
        box(dark, 0, 0, 0.242, 0.492, 0.183, 0.127)
        for (const s of [-1, 1]) {
          box(blue, s * 0.122, 0, 0.317, 0.055, 0.107, 0.02)
          tube(gold, s * 0.366, 0.01, 0, 0.189, 0.266, 0.191)
        }
      },
      (d, t) => {
        d.position.set(1.656 + 0.25 * sin(t * 1.2), 2.126 + 0.24 * sin(t * 1.97), -1.591)
        d.rotation.z = 0.142 * sin(t * 1.84)
      },
    )
  }
  batch()
  for (const g of templates.values()) g.dispose()
  const full = evening || ship ? 5.86 : 5.66
  let center = 2.22
  function resize(w, h, ratio = 1) {
    const height = full * Math.max(1, (0.77 * h) / w)
    const width = (height * w) / h
    center = height * 0.392
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = height / 2
    camera.bottom = -height / 2
    camera.updateProjectionMatrix()
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
  }
  function draw(clock = 1, pan = 0) {
    for (const update of actors) update(clock)
    camera.position.set(pan * 1.03, center + 3.36, 15.08)
    camera.lookAt(0, center, 0)
    renderer.render(scene, camera)
  }
  function dispose() {
    scene.traverse((n) => n.geometry?.dispose())
    solid.dispose()
    glow.dispose()
    gradient.dispose()
    if (!shared) {
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
  return { resize, draw, dispose, animated: !!actors.length }
}
