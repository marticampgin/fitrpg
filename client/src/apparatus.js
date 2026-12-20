import * as T from 'three'

// Telescoping gym rails. Handles follow the center of the palm rather than
// the edge of a sleeve. Rotation around the character is common to both.
export function apparatus(root) {
  const support = new T.Group()
  support.name = 'Training rails'
  root.add(support)
  const base = new T.MeshStandardMaterial({ color: '#26213c', roughness: 0.48, metalness: 0.22 })
  const bright = new T.MeshStandardMaterial({ color: '#ff8550', roughness: 0.34, metalness: 0.34 })
  const steel = new T.MeshStandardMaterial({ color: '#e4d8c8', roughness: 0.36, metalness: 0.45 })
  function cylinder(p, material, r, h, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), material)
    m.position.set(x, y, z)
    p.add(m)
    return m
  }
  const hands = [-1, 1].map((s) => {
    const foot = new T.Group()
    support.add(foot)
    const upright = cylinder(foot, base, 0.061, 1)
    const sleeve = cylinder(foot, steel, 0.045, 1)
    cylinder(foot, base, 0.196, 0.059, 0, 0.033)
    cylinder(foot, bright, 0.159, 0.05, 0, 0.082)
    const collar = cylinder(foot, bright, 0.073, 0.105)
    const top = new T.Group()
    foot.add(top)
    cylinder(top, bright, 0.084, 0.162)
    for (const [color, r, length, x] of [
      [steel, 0.042, 0.62, 0.282],
      [base, 0.064, 0.401, 0.347],
      [bright, 0.073, 0.048, 0.578],
    ]) {
      const o = cylinder(top, color, r, length, -s * x)
      o.rotation.z = Math.PI / 2
    }
    const palm = new T.Vector3()
    return (wrist, fade) => {
      wrist.localToWorld(palm.set(0, -0.076, 0.016))
      support.worldToLocal(palm)
      foot.position.set(palm.x + 0.347 * s, 0, palm.z)
      const height = Math.max(0.091, palm.y)
      foot.scale.set(fade, fade, fade)
      upright.position.y = height * 0.307
      upright.scale.y = height * 0.614
      sleeve.position.y = height * 0.8
      sleeve.scale.y = height * 0.401
      collar.position.y = height * 0.61
      top.position.y = height
    }
  })
  return (yaw, motion, limbs) => {
    const amount = T.MathUtils.smoothstep(motion.rings + motion.stands, 0.42, 0.99)
    support.visible = amount > 0
    if (!support.visible) return
    support.rotation.y = yaw
    for (const [i, hand] of hands.entries()) hand(limbs[i].armRig.wrist, amount)
  }
}
