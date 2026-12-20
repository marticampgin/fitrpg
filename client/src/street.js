import * as T from 'three'
import { isSkater } from './closet.js'
const ink = '#24132f',
  cream = '#fff0c7',
  acid = '#c2ff42',
  rose = '#ff458d',
  pine = '#078d61'
const pi = Math.PI
// Varsity jacket. Let the placket, hem and collar follow the body
// independently of the two sleeves, including a turned-up collar at the back.
function varsity({ torso, shell, line, ball, group }) {
  const dark = '#231129',
    cotton = '#ffe2ad',
    green = '#114d3c'
  shell(
    torso,
    [
      [-0.128, 0.655, 0.568],
      [0.086, 0.735, 0.64],
      [0.534, 0.813, 0.61],
      [0.709, 0.656, 0.528],
      [0.791, 0.412, 0.362],
    ],
    green,
  )
  shell(
    torso,
    [
      [-0.175, 0.656, 0.591],
      [-0.027, 0.722, 0.643],
    ],
    dark,
  )
  shell(
    torso,
    [
      [-0.132, 0.682, 0.618],
      [-0.094, 0.701, 0.634],
    ],
    cotton,
  )
  shell(
    torso,
    [
      [0.612, 0.415, 0.356],
      [0.801, 0.444, 0.374],
      [0.937, 0.442, 0.316],
    ],
    dark,
  )
  shell(
    torso,
    [
      [0.8, 0.454, 0.398],
      [0.85, 0.462, 0.381],
    ],
    cotton,
  )
  const vest = group(torso, 0, 0, 0.027)
  shell(
    vest,
    [
      [-0.202, 0.388, 0.097, 0.526],
      [-0.042, 0.337, 0.104, 0.567],
      [0.162, 0.215, 0.062, 0.609],
      [0.577, 0.232, 0.058, 0.569],
      [0.725, 0.303, 0.086, 0.516],
    ],
    cotton,
  )
  for (const s of [-1, 1]) {
    const lapel = group(torso)
    lapel.scale.x = s
    const facing = [
      [0.431, 0.932, 0.326],
      [0.274, 0.823, 0.536],
      [0.119, 0.661, 0.689],
      [0.11, 0.392, 0.674],
      [0.119, 0.162, 0.683],
      [0.232, -0.028, 0.651],
      [0.379, -0.124, 0.577],
    ]
    line(lapel, facing, 0.052, dark)
    line(
      lapel,
      [
        [0.506, 0.902, 0.329],
        [0.388, 0.807, 0.507],
        [0.213, 0.717, 0.599],
      ],
      0.035,
      cotton,
    )
    line(
      lapel,
      [
        [0.676, 0.014, 0.286],
        [0.521, 0.096, 0.486],
        [0.38, 0.184, 0.582],
      ],
      0.069,
      dark,
    )
    line(
      lapel,
      [
        [0.648, 0.029, 0.354],
        [0.496, 0.104, 0.569],
        [0.314, 0.194, 0.659],
      ],
      0.039,
      cotton,
    )
    for (let i = 0; i < 3; i++) {
      const y = 0.123 + i * 0.203,
        x = i === 0 ? 0.265 : 0.246,
        z = i === 0 ? 0.606 : 0.62
      ball(lapel, x, y, z, 0.082, 0.062, 0.055, dark)
      ball(lapel, x, y + 0.006, z + 0.044, 0.063, 0.042, 0.034, s < 0 ? cream : '#e9bc7e')
    }
  }
  line(
    torso,
    [
      [-0.347, -0.172, 0.623],
      [0.037, -0.095, 0.731],
      [0.354, 0.096, 0.669],
    ],
    0.028,
    dark,
  )
}
// The high-tops need clear shapes down to phone scale. A separate tongue
// and contrasting welt prevent the laces from disappearing into the toe cap.
function highTop({ shoe, shell, line, ball, s, kicks }) {
  const plum = '#270e27',
    [suede, pink, rubber] = kicks || ['#a40b46', '#f02c59', '#ffdeb0']
  shell(
    shoe,
    [
      [-0.256, 0.357, 0.598, 0.117],
      [-0.22, 0.393, 0.648, 0.124],
      [-0.133, 0.409, 0.661, 0.121],
    ],
    plum,
  )
  shell(
    shoe,
    [
      [-0.204, 0.414, 0.674, 0.12],
      [-0.115, 0.421, 0.681, 0.12],
      [-0.093, 0.407, 0.654, 0.12],
    ],
    rubber,
  )
  shell(
    shoe,
    [
      [-0.102, 0.404, 0.636, 0.126],
      [-0.059, 0.407, 0.634, 0.12],
    ],
    plum,
  )
  shell(
    shoe,
    [
      [-0.073, 0.386, 0.616, 0.118],
      [0.075, 0.372, 0.563, 0.118],
      [0.144, 0.311, 0.474, 0.03],
      [0.335, 0.29, 0.357, -0.068],
    ],
    suede,
  )
  shell(
    shoe,
    [
      [0.174, 0.297, 0.377, -0.061],
      [0.229, 0.311, 0.369, -0.058],
    ],
    plum,
  )
  shell(
    shoe,
    [
      [0.227, 0.325, 0.372, -0.067],
      [0.317, 0.321, 0.366, -0.072],
      [0.337, 0.309, 0.359, -0.071],
    ],
    pink,
  )
  shell(
    shoe,
    [
      [0.294, 0.245, 0.21, 0.128],
      [0.377, 0.212, 0.173, 0.166],
    ],
    plum,
  )
  shell(
    shoe,
    [
      [0.274, 0.226, 0.199, 0.168],
      [0.352, 0.203, 0.179, 0.182],
    ],
    suede,
  )
  ball(shoe, 0, 0.004, 0.538, 0.342, 0.127, 0.266, plum)
  ball(shoe, 0, -0.013, 0.568, 0.345, 0.115, 0.259, cream)
  ball(shoe, 0, -0.058, 0.694, 0.257, 0.069, 0.132, cream)
  for (let i = 0; i < 3; i++) {
    const y = 0.271 - i * 0.081,
      z = 0.372 + i * 0.102
    const lace = [
      [-0.221, y - 0.042, z - 0.069],
      [-0.069, y, z],
      [0.08, y + 0.01, z + 0.009],
      [0.217, y - 0.043, z - 0.045],
    ]
    line(shoe, lace, 0.057, plum)
    line(
      shoe,
      lace.map(([x, h, d]) => [x, h + 0.019, d + 0.02]),
      0.034,
      cream,
    )
  }
  if (kicks) {
    // Raised heel tab and a pair of speed marks wrap the outer quarter.
    ball(shoe, 0, 0.289, -0.39, 0.116, 0.135, 0.071, pink)
    for (const z of [0.06, 0.21])
      line(
        shoe,
        [
          [s * 0.388, -0.031, z + 0.113],
          [s * 0.38, 0.073, z],
          [s * 0.304, 0.147, z - 0.083],
        ],
        0.045,
        pink,
      )
    return
  }
  for (const side of [-s, s]) {
    line(
      shoe,
      [
        [side * 0.309, -0.041, -0.242],
        [side * 0.365, 0.042, -0.13],
        [side * 0.307, 0.18, 0.012],
      ],
      0.034,
      rubber,
    )
  }
}
export function streetKit({
  ball,
  line,
  shape,
  group,
  hoop,
  head,
  torso,
  gear,
  deckColor,
  root,
  kind,
  jacket,
  kicks,
}) {
  function shell(parent, rows, color) {
    // Share normals around the fabric, but keep a crisp edge where it
    // meets the end caps. The front stays clear of the piping and laces.
    const n=28, coords=[],indices=[]
    function ring([y,w,d,z=0]){
      const base=coords.length/3
      for(let i=0;i<n;i++){
        const a=2*pi*i/n
        coords.push(w*Math.sin(a),y,z+.978*d*Math.cos(a))
      }
      return base
    }
    for (const row of rows) {
      const start=ring(row)
      if(!start)continue
      for(let i=0;i<n;i++){
        const a=start+i,b=start+(i+1)%n
        indices.push(a-n,b-n,b,b,a,a-n)
      }
    }
    for(const [row,dir] of [[rows[0],-1],[rows.at(-1),1]]){
      const base=ring(row)
      for(let i=1;i<n-1;i++)indices.push(base,base+i+(dir<0?1:0),base+i+(dir>0?1:0))
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return shape(parent, geo, 0, 0, 0, 1, 1, 1, color)
  }
  const has = (id) => gear.includes(id)
  const skater = isSkater(kind)
  const bones = kind === 'bones',
    frog = kind === 'frog',
    shark = !skater && kind === 'shark'
  const eyes = []
  const jaw = group(head, 0, -0.478, 0.716)
  if (bones) {
    // A cheekbone shelf and a separate jaw keep the grin legible in profile.
    for (const s of [-1, 1]) {
      ball(head, s * 0.77, -0.32, 0.37, 0.354, 0.259, 0.367, '#e1a3ff')
      const socket = group(head, s * 0.49, -0.007, 0.856)
      socket.rotation.y = s * 0.37
      socket.rotation.z = s * 0.19
      ball(socket, 0, 0.03, 0, 0.345, 0.347, 0.091, '#a962c6')
      const eye = group(socket)
      ball(eye, 0, 0, 0.018, 0.349, 0.34, 0.106, ink)
      const star = group(eye, -0.042, 0.059, 0.127)
      star.rotation.z = -s * 0.19
      ball(star, 0, 0, 0, 0.055, 0.147, 0.024, cream)
      ball(star, 0, 0, 0, 0.132, 0.049, 0.024, cream)
      ball(eye, 0.102, -0.108, 0.118, 0.043, 0.043, 0.025, '#c083ff')
      const wink = group(socket)
      line(
        wink,
        [
          [-0.215, -0.036, 0.075],
          [0, 0.057, 0.089],
          [0.207, -0.036, 0.075],
        ],
        0.047,
        ink,
      )
      eyes.push({ eye, wink })
      ball(head, s * 0.055, -0.255, 0.937, 0.061, 0.099, 0.042, ink).rotation.z = s * 0.52
    }
    line(
      head,
      [
        [-0.57, 0.61, 0.596],
        [-0.45, 0.49, 0.729],
        [-0.54, 0.48, 0.702],
        [-0.46, 0.382, 0.784],
      ],
      0.022,
      '#744495',
    )
    ball(jaw, 0, -0.034, -0.164, 0.764, 0.361, 0.371, '#cd85fa')
    ball(jaw, 0, 0.005, 0.016, 0.646, 0.27, 0.198, ink)
    for (let i = -2; i <= 2; i++) {
      const tooth = group(jaw, i * 0.222, 0.003 + i * i * 0.021, 0.196 - i * i * 0.015)
      tooth.rotation.y = i * 0.139
      ball(tooth, 0, 0.011, 0, 0.114, 0.146 - i * i * 0.005, 0.052, cream)
    }
  } else if (frog) {
    for (const s of [-1, 1]) {
      const brow = group(head, s * 0.644, 0.553, 0.455)
      ball(brow, 0, 0, 0, 0.474, 0.498, 0.462, '#80da4a')
      ball(brow, 0, 0, 0.258, 0.38, 0.406, 0.241, '#fffada')
      const eye = group(brow, 0, 0, 0.45)
      ball(eye, 0, 0, 0, 0.205, 0.264, 0.098, ink)
      ball(eye, -0.049, 0.082, 0.09, 0.062, 0.062, 0.019, cream)
      const wink = group(brow, 0, 0, 0.49)
      line(
        wink,
        [
          [-0.152, 0, 0],
          [0, 0.084, 0.013],
          [0.152, 0, 0],
        ],
        0.04,
        ink,
      )
      eyes.push({ eye, wink })
      ball(head, s * 0.114, 0.007, 0.94, 0.037, 0.056, 0.03, ink)
      line(
        head,
        [
          [0, -0.25, 0.931],
          [s * 0.38, -0.218, 0.893],
          [s * 0.652, -0.059, 0.827],
        ],
        0.033,
        ink,
      )
    }
  } else if (shark) {
    const fin = group(head, 0, 0.57, -0.27)
    for (let i = 0; i < 11; i++)
      ball(
        fin,
        0,
        i * 0.076,
        -i * 0.05,
        0.166 - 0.013 * i,
        0.25 - 0.02 * i,
        0.496 - i * 0.042,
        '#4297dc',
      )
    for (const s of [-1, 1]) {
      const eye = group(head, s * 0.647, 0.041, 0.812)
      eye.rotation.y = s * 0.36
      ball(eye, 0, 0, 0, 0.123, 0.155, 0.095, ink)
      ball(eye, -0.029, 0.05, 0.083, 0.045, 0.045, 0.023, cream)
      line(
        eye,
        [
          [-s * 0.112, 0.166, 0.019],
          [s * 0.12, 0.224, 0.014],
        ],
        0.033,
        ink,
      )
      const wink = group(head, s * 0.646, 0.04, 0.822)
      line(
        wink,
        [
          [-0.105, 0, 0],
          [0, 0.059, 0.042],
          [0.1, 0, 0],
        ],
        0.035,
        ink,
      )
      eyes.push({ eye, wink })
      ball(head, s * 0.155, 0.018, 0.938, 0.045, 0.024, 0.021, ink)
      for (let i = 0; i < 3; i++)
        ball(head, s * (1.181 + i * 0.019), -0.157, 0.277 - i * 0.129, 0.038, 0.129, 0.034, '#2464a7')
    }
    ball(jaw, 0, 0.174, 0.144, 0.49, 0.243, 0.094, ink)
    for (let i = -3; i <= 3; i++) {
      shape(
        jaw,
        new T.ConeGeometry(0.076, 0.128, 5),
        0.12 * i,
        0.3,
        0.22 - i * i * 0.002,
        1,
        1,
        1,
        cream,
      ).rotation.z = pi
    }
    ball(jaw, 0, 0.043, 0.215, 0.222, 0.064, 0.022, rose)
  }
  if (has('lime') && skater) varsity({ torso, shell, line, ball, group })
  else if (has('lime')) {
    shell(
      torso,
      [
        [-0.18, 0.622, 0.562],
        [0.056, 0.739, 0.668],
        [0.546, 0.776, 0.615],
        [0.778, 0.53, 0.462],
        [0.817, 0.258, 0.28],
      ],
      '#046245',
    )
    shell(
      torso,
      [
        [-0.209, 0.64, 0.591],
        [-0.074, 0.678, 0.615],
      ],
      '#10302e',
    )
    shell(
      torso,
      [
        [-0.169, 0.665, 0.617],
        [-0.134, 0.677, 0.625],
      ],
      cream,
    )
    shell(
      torso,
      [
        [0.601, 0.512, 0.438],
        [0.806, 0.571, 0.493],
        [0.914, 0.427, 0.384],
      ],
      '#112632',
    )
    shell(
      torso,
      [
        [0.781, 0.579, 0.501],
        [0.833, 0.531, 0.474],
      ],
      cream,
    )
    for (let s of [-1, 1]) {
      line(
        torso,
        [
          [s * 0.21, 0.65, 0.023],
          [s * 0.668, 0.484, -0.062],
          [s * 0.492, 0.25, -0.425],
          [0, 0.185, -0.516],
        ],
        0.181,
        '#024732',
      )
      line(
        torso,
        [
          [s * 0.307, -0.065, 0.57],
          [s * 0.514, 0.124, 0.508],
        ],
        0.031,
        cream,
      )
      line(
        torso,
        [
          [s * 0.386, 0.655, 0.467],
          [s * 0.222, 0.478, 0.616],
          [s * 0.158, 0.41, 0.636],
          [s * 0.188, -0.121, 0.612],
        ],
        0.048,
        cream,
      )
    }
    shell(
      torso,
      [
        [-0.181, 0.19, 0.021, 0.597],
        [0.281, 0.136, 0.021, 0.64],
        [0.574, 0.247, 0.021, 0.573],
      ],
      cream,
    )
    for (let i = 0; i < 4; i++)
      ball(torso, -0.294, i * 0.158 - 0.041, 0.6, 0.043, 0.039, 0.037, '#ffdea5')
  }
  if (has('flip') && !skater) {
    const hat = group(head, 0, frog ? 0.96 : 0.547, frog ? -0.242 : -0.045)
    hat.rotation.y = frog ? -1.57 : -0.87
    hat.rotation.z = -0.131
    ball(hat, 0, 0.172, 0, 1.077, 0.629, 0.971, pine)
    ball(hat, 0, 0.118, 0, 1.084, 0.492, 0.979, '#09af68')
    const band = hoop(hat, 0, 0.006, 0, 1.046, 0.083, ink)
    band.scale.y = 0.925
    const trim = hoop(hat, 0, 0.06, 0, 1.046, 0.075, acid)
    trim.scale.y = 0.925
    const peak = group(hat, 0, 0.029, 1.035)
    peak.rotation.x = -0.142
    ball(peak, 0, -0.028, 0, 1.07, 0.077, 0.79, ink)
    ball(peak, 0, 0.022, 0, 1.076, 0.077, 0.791, acid)
    ball(hat, 0, 0.8, 0, 0.128, 0.077, 0.119, ink)
    for (let i = 0; i < 2; i++) {
      const mark = group(hat, 0.57 + i * 0.159, 0.364, 0.79 - i * 0.111)
      mark.rotation.y = 0.72
      mark.rotation.z = -0.31
      ball(mark, 0, 0, 0, 0.064, 0.181, 0.052, cream)
    }
  }
  const deck = group(root, 0, 0.062, 0.026)
  deck.name = 'deck'
  const top = {
    length: 1.798,
    width: skater ? 0.718 : 0.664,
    thickness: 0.068,
    offset: 0.004,
    kick: skater ? 0.951 : 3.2,
  }
  deck.userData.top = top
  if (has('deck')) {
    const board = group(deck)
    board.rotation.y = 0
    for (const [color, y] of [
      [ink, top.offset],
      [deckColor?.accent || '#ffbb10', -0.043],
      [deckColor?.shadow || ink, -0.094],
    ]) {
      const geo = new T.SphereGeometry(1, 48, 20)
      const pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + Math.pow(pos.getX(i), 8) * top.kick)
      geo.computeVertexNormals()
      shape(board, geo, 0, y, 0, top.length, top.thickness, top.width, color)
    }
    const mark = new T.Shape()
    ;[
      [-1.42, 0.22],
      [0.36, -0.39],
      [0.21, -0.076],
      [1.28, -0.234],
      [-0.385, 0.405],
      [-0.193, 0.064],
    ].forEach(([x, y], i) => (i ? mark.lineTo(x, y) : mark.moveTo(x, y)))
    const decal = shape(
      board,
      new T.ShapeGeometry(mark),
      0,
      -0.17,
      0,
      1,
      1,
      1,
      new T.MeshBasicMaterial({ color: '#ff174f', side: T.DoubleSide }),
    )
    if (skater) {
      decal.scale.set(1, 1.28, 1)
      decal.material.color.set(deckColor?.primary || '#ff2a66')
    }
    decal.rotation.x = Math.PI / 2
    for (const x of [-1.104, 1.104]) {
      ball(board, x, -0.169, 0, 0.078, 0.084, 0.49, skater ? '#c38878' : ink)
      for (const s of [-1, 1]) {
        const hub = group(board, x, -0.194, s * (skater ? 0.437 : 0.372))
        for (const [r, z, c] of [
          [skater ? 0.191 : 0.244, 0, skater ? deckColor?.accent || '#ffc711' : ink],
          [skater ? 0.17 : 0.213, 0.052, deckColor?.accent || '#ffca12'],
          [0.067, 0.081, ink],
          [0.036, 0.094, skater ? ink : rose],
        ]) {
          const o = shape(hub, new T.CylinderGeometry(r, r, 0.187, 32), 0, 0, s * z, 1, 1, 1, c)
          o.rotation.x = pi / 2
        }
      }
    }
  }
  function dress(arm, shoe, s) {
    if ((has('lime') || jacket) && !skater) {
      shell(
        arm,
        [
          [-0.484, 0.208, 0.218],
          [-0.359, 0.273, 0.268],
          [-0.269, 0.262, 0.245],
          [-0.183, 0.289, 0.292],
          [0.081, 0.268, 0.268],
          [0.174, 0.129, 0.19],
        ],
        jacket?.sleeve || '#05694f',
      )
      shell(
        arm,
        [
          [-0.524, 0.176, 0.181],
          [-0.445, 0.228, 0.234],
        ],
        ink,
      )
      shell(
        arm,
        [
          [-0.485, 0.208, 0.215],
          [-0.455, 0.23, 0.232],
        ],
        cream,
      )
      for (let i = 0; i < 2; i++)
        line(
          arm,
          [
            [s * 0.186, 0.11, 0.154 - i * 0.128],
            [s * 0.267, 0.024, 0.126 - i * 0.123],
            [s * 0.281, -0.19, 0.137 - i * 0.121],
            [s * 0.249, -0.334, 0.11 - i * 0.123],
            [s * 0.197, -0.42, 0.093 - i * 0.112],
          ],
          0.038,
          cream,
        )
    }
    if (bones)
      for (let i = -1; i <= 1; i++) ball(arm, i * 0.102, -0.641, 0.133, 0.058, 0.099, 0.062, cream)
    if (kicks || (has('skate') && skater)) highTop({ shoe, shell, line, ball, s, kicks })
    else if (has('skate')) {
      const berry = '#d80d59'
      shell(
        shoe,
        [
          [-0.249, 0.376, 0.586, 0.133],
          [-0.195, 0.402, 0.62, 0.126],
        ],
        ink,
      )
      shell(
        shoe,
        [
          [-0.205, 0.412, 0.632, 0.124],
          [-0.079, 0.414, 0.633, 0.124],
          [-0.058, 0.391, 0.61, 0.124],
        ],
        cream,
      )
      shell(
        shoe,
        [
          [-0.059, 0.384, 0.592, 0.118],
          [0.084, 0.358, 0.566, 0.124],
          [0.169, 0.307, 0.451, 0.05],
          [0.343, 0.292, 0.348, -0.036],
        ],
        berry,
      )
      shell(
        shoe,
        [
          [0.232, 0.302, 0.366, -0.033],
          [0.286, 0.314, 0.363, -0.033],
        ],
        cream,
      )
      shell(
        shoe,
        [
          [0.281, 0.331, 0.369, -0.033],
          [0.372, 0.33, 0.365, -0.033],
        ],
        berry,
      )
      ball(shoe, 0, 0.014, 0.51, 0.306, 0.119, 0.262, cream)
      for (let i = 0; i < 4; i++)
        line(
          shoe,
          [
            [-0.181, 0.291 - i * 0.053, 0.327 + i * 0.085],
            [0, 0.31 - i * 0.052, 0.342 + i * 0.084],
            [0.181, 0.291 - i * 0.053, 0.327 + i * 0.085],
          ],
          0.041,
          cream,
        )
      line(
        shoe,
        [
          [s * 0.311, 0.132, -0.164],
          [s * 0.358, 0.027, 0.093],
          [s * 0.308, 0.106, 0.284],
        ],
        0.049,
        cream,
      )
    }
  }
  function pose({ t, blink, nap, hello, jump, bite, air }) {
    const squint = blink || nap > 0.3 || jump > 0.35 || hello > 0.6 || bite > 0.45
    for (const { eye, wink } of eyes) {
      eye.visible = !squint
      wink.visible = squint
    }
    jaw.position.y = -0.478 - 0.021 * Math.sin(t * 3.2) + bite * 0.064
    deck.position.y = 0.092 + air
    deck.rotation.y = 0
    deck.rotation.z = 0
  }
  return { pose, dress, deck, shell }
}
