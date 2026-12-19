import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Matrix4 } from 'three'
import { makeToy } from '../client/src/toy.js'
import { starter } from '../client/src/closet.js'

// Only the ground-shadow texture needs a 2D context for the raccoon.
function stubShadowCanvas(t) {
  const original = globalThis.document
  globalThis.document = {
    createElement: () => ({
      getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} }),
    }),
  }
  t.after(() => {
    if (original) globalThis.document = original
    else delete globalThis.document
  })
}

// Measure only the visible meshes, excluding the translucent ground shadow.
function projectedBounds(root, camera) {
  const position = new Vector3()
  const transform = new Matrix4()

  const bounds = new Box3()
  root.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.material.transparent) return
    transform
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(mesh.matrixWorld)
    const points = mesh.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      bounds.expandByPoint(position.fromBufferAttribute(points, i).applyMatrix4(transform))
    }
  })
  return bounds
}

test('Pixel skater keeps the tall silhouette and head proportions through the idle cycle', (t) => {
  stubShadowCanvas(t)
  let frames = 0
  const inspect = {
    setRenderTarget(target) {
      if (target) assert.ok(target.width >= 320 && target.height >= 320)
    },
    render(scene, camera) {
      if (!scene.isScene) return // Ignore the final full-screen ink pass.
      camera.updateMatrixWorld(true)
      scene.updateMatrixWorld(true)
      const model = projectedBounds(scene, camera).getSize(new Vector3())
      const head = projectedBounds(scene.getObjectByName('head'), camera).getSize(new Vector3())
      const aspect = model.x / model.y
      const proportion = head.y / model.y
      // The reference is about 0.68 wide and the head takes up a quarter of its height.
      assert.ok(aspect > 0.61 && aspect < 0.75, 'Full width / height = ' + aspect)
      assert.ok(proportion > 0.22 && proportion < 0.3, 'Head height / full height = ' + proportion)
      frames++
    },
  }
  const toy = makeToy(null, { kind: 'raccoon', finish: 'pixel', gear: starter }, inspect)
  t.after(() => toy.dispose())
  for (let i = 0; i < 24; i++) toy.pose(i * 0.18, 'idle', 0, 0.166)
  assert.equal(frames, 24)
})

test('Both wing roots stay fixed against the back across poses, turns and builds', (t) => {
  stubShadowCanvas(t)
  let samples = 0
  const point = new Vector3()
  let furthest = 0
  const inspect = {
    render(scene, camera) {
      scene.updateMatrixWorld(true)
      camera.updateMatrixWorld(true)
      const torso = scene.getObjectByName('torso')
      for (const [name, x] of [
        ['wing-left', -0.41],
        ['wing-right', 0.41],
      ]) {
        const root = scene.getObjectByName(name)
        const actual = torso.worldToLocal(root.getWorldPosition(point))
        assert.ok(actual.distanceTo(new Vector3(x, 0.24, -0.402)) < 1e-6)
      }
      const { min, max } = projectedBounds(scene, camera)
      furthest = Math.max(furthest, -min.x, -min.y, max.x, max.y)
      samples++
    },
  }
  for (const form of ['balanced', 'power', 'slim', 'agile']) {
    const gear =
      form === 'slim'
        ? ['plaza', 'wings']
        : form === 'balanced'
          ? [...starter, 'wings']
          : [...starter, 'wings', 'halo', 'phones']
    const model = makeToy(
      null,
      { kind: 'raccoon', finish: 'lowpoly', gear, body: { form, amount: 1 } },
      inspect,
    )
    for (const mode of ['idle', 'jump', 'spin', 'eat', 'hello', 'run', 'stretch', 'flex', 'rest']) {
      for (let i = 0; i < 14; i++) {
        model.pose(i * 0.233, mode, 0.2 * i, (i * Math.PI) / 7)
      }
    }
    model.dispose()
  }
  assert.equal(samples, 504)
  assert.ok(furthest < 1, 'Visible clothing or limb outside frame at ' + furthest)
})
