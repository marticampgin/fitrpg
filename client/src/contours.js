import { BufferAttribute, MathUtils, Vector3 } from 'three'

// Coordinates match the rings of sculpt_body / sculpt_arms in
// tools/riff/physique.py. Deform the actual skin before posing so a curl,
// blink, pocket grip and outfit change can all coexist on one skeleton.
const band = (x, center, half) => 1 - MathUtils.smoothstep(Math.abs(x - center), 0, half)

// On an outstretched arm the outer shoulder rolls underneath the collar.
// Without a pose correction the high point forms a spike as it rotates.
const raise = (side) => (out, x, y) => {
  const outside = MathUtils.smoothstep(side * x, 0.442, 0.722)
  out.x = -side * 0.103 * outside * band(y, 2.284, 0.205)
  out.y = -0.035 * outside * band(y, 2.336, 0.14)
}

const arm = {
  arms(out, x, y, z) {
    const side = Math.sign(x)
    const outward = side * (x - side * 0.556)
    const muscle = band(y, z > 0 ? 2.153 : 2.19, 0.194)
    const triceps = band(y, 2.318, 0.144) * MathUtils.smoothstep(outward, 0, 0.159)
    // A second belly runs down the forearm, narrow at the elbow crease
    // and wrist. Bias it outwards so the inner arm still clears the ribs.
    const forearm = band(y, 1.757, 0.168)
    out.x =
      side * (muscle * (0.274 * outward + 0.014) + 0.029 * triceps + forearm * (0.15 * outward + 0.009))
    out.z = muscle * (0.184 * z + 0.012) + forearm * 0.132 * (z - 0.01)
  },
  shoulders(out, x, y, z) {
    // Wrap the deltoid around the top of the arm. Fade out at the collar.
    const side = Math.sign(x)
    const cap = MathUtils.smoothstep(Math.abs(x), 0.36, 0.63)
    out.x = side * cap * 0.126 * band(y, 2.293, 0.205)
    out.y = cap * 0.049 * band(y, 2.414, 0.193)
    out.z = cap * z * 0.234 * band(y, 2.349, 0.18)
  },
  RaiseR: raise(1),
  RaiseL: raise(-1),
}

const torso = {
  chest(out, x, y, z) {
    const front = MathUtils.smoothstep(z, 0, 0.225)
    const pec = band(y, 2.271, 0.309) * front
    const peak = band(Math.abs(x), 0.202, 0.255)
    // Broaden the existing Power ridge over two rings instead of piling
    // all the relief onto its most prominent vertex in profile.
    const ridge = band(Math.abs(x), 0.148, 0.12) * band(y, 2.264, 0.126)
    out.x = 0.163 * x * pec
    const crease = band(x, 0, 0.137) * front
    out.y = 0.024 * peak * pec
    out.z = (0.054 + 0.053 * peak - 0.016 * crease) * pec - 0.031 * ridge * front
  },
  back(out, x, y, z) {
    const wing = band(y, 2.136, 0.345) * MathUtils.smoothstep(-z, -0.245, 0.115)
    const blade = band(Math.abs(x), 0.221, 0.234)
    out.x = 0.294 * x * wing
    out.z = -wing * (0.033 + 0.055 * blade)
  },
  core(out, x, y, z) {
    // The paired ridges taper into the obliques. The waist seam stays put.
    const front = MathUtils.smoothstep(z, 0.089, 0.211)
    const mid = band(y, 1.915, 0.23)
    const rib = band(y, 1.759, 0.077) + band(y, 1.925, 0.089) + band(y, 2.061, 0.048)
    const block = MathUtils.smoothstep(Math.abs(x), 0, 0.064) * band(x, 0, 0.243)
    out.x = -0.102 * x * mid
    out.z = front * (0.052 * rib * block + mid * 0.011)
  },
}

// Subdivide only the three abdominal bands, leaving the original folds,
// colours and shape keys intact. All vertices in this patch have the same
// Chest weight and no joint transitions.
function abdomen(g) {
  const p = g.attributes.position
  const index = g.index.array
  const faces = []
  const points = []
  const seam = []
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2]
    const low = Math.min(p.getY(a), p.getY(b), p.getY(c))
    const high = Math.max(p.getY(a), p.getY(b), p.getY(c))
    if (low >= 1.68 && high <= 2.11 && high - low > 0.09) {
      for (let row = 0; row <= 3; row++) {
        for (let col = 0; col <= row; col++) {
          const here = p.count + points.length
          const next = here + row + 1
          const sample = [a, b, c, 3 - row, row - col, col]
          points.push(sample)
          const y = interpolate(p, sample, 1)
          if (y <= 1.683 || y >= 2.106) seam.push([here, sample])
          if (row === 3) continue
          faces.push(here, next, next + 1)
          if (col < row) faces.push(here, next + 1, here + 1)
        }
      }
    } else faces.push(a, b, c)
  }
  function interpolate({ array, itemSize: n }, [a, b, c, u, v, w], i) {
    return (u * array[n * a + i] + v * array[n * b + i] + w * array[n * c + i]) / 3
  }
  function extend(source) {
    const { array, itemSize, normalized, name } = source
    const values = new array.constructor(array.length + itemSize * points.length)
    values.set(array)
    let k = array.length
    for (const sample of points)
      for (let i = 0; i < itemSize; i++) values[k++] = interpolate(source, sample, i)
    const attr = new BufferAttribute(values, itemSize, normalized)
    attr.name = name
    return attr
  }
  g.setIndex(faces)
  for (const k in g.attributes) g.setAttribute(k, extend(g.attributes[k]))
  for (const k in g.morphAttributes) g.morphAttributes[k] = g.morphAttributes[k].map(extend)
  // Follow the unsplit neighbouring edge exactly in every shape. Evaluating
  // a curved contour independently here would leave hairline cracks.
  return (attr) => {
    for (const [at, sample] of seam)
      for (let i = 0; i < 3; i++) attr.array[3 * at + i] = interpolate(attr, sample, i)
  }
}

function sculpt(source, targets) {
  const g = source.clone()
  const weld = targets === torso ? abdomen(g) : null
  const p = g.attributes.position
  const normal = g.attributes.normal
  const v = new Vector3(),
    tangent = new Vector3(),
    across = new Vector3()
  const plus = new Vector3(),
    minus = new Vector3()
  // Sample the surface on either side of the original tangent plane.
  // Recomputing normals by triangle would light the diagonal cuts between
  // material primitives as seams, especially along the centre of the bib.
  function warp(shape, dir, x, y, z) {
    dir.multiplyScalar(0.021)
    shape(plus.setScalar(0), x + dir.x, y + dir.y, z + dir.z)
    shape(minus.setScalar(0), x - dir.x, y - dir.y, z - dir.z)
    dir.multiplyScalar(2).add(plus).sub(minus)
  }
  for (const [name, shape] of Object.entries(targets)) {
    const offset = p.clone()
    const delta = normal.clone()
    offset.name = name
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      shape(v.set(0, 0, 0), x, y, z)
      offset.setXYZ(i, v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i)
      if (Math.abs(v.y) > 0.9) tangent.set(1, 0, 0)
      else tangent.set(0, 1, 0)
      tangent.cross(v).normalize()
      across.crossVectors(v, tangent)
      warp(shape, tangent, x, y, z)
      warp(shape, across, x, y, z)
      tangent.cross(across).normalize().sub(v)
      delta.setXYZ(i, tangent.x, tangent.y, tangent.z)
    }
    weld?.(offset)
    weld?.(delta)
    g.morphAttributes.position.push(offset)
    g.morphAttributes.normal.push(delta)
  }
  return g
}

// One immutable variant per source primitive across all eight species.
// Only the small array of influences belongs to the individual pal.
const prepared = new WeakMap()
export function bindContours(mesh, bindings) {
  const source = mesh.geometry
  const targets = mesh.name === 'Forearms' ? arm : torso
  if (targets === torso && !['Sand', 'Cocoa'].includes(mesh.material.name)) return
  if (!prepared.has(source)) prepared.set(source, sculpt(source, targets))
  mesh.geometry = prepared.get(source)
  const weights = mesh.morphTargetInfluences
  for (const name of Object.keys(targets)) {
    const key = weights.length
    mesh.morphTargetDictionary[name] = key
    weights.push(0)
    bindings.push([weights, key, name])
  }
}
