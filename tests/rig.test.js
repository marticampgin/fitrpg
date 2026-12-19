import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Matrix4 } from 'three'
import { makeToy } from '../client/src/toy.js'
import { starter } from '../client/src/closet.js'

// Inspect real mesh transforms before rasterization. Only the ground-shadow
// texture needs a 2D context for the raccoon.
test('Both wing roots stay fixed against the back across poses, turns and builds', (t) => {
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
  let samples = 0
  const point = new Vector3()
  const clip = new Matrix4()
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
      scene.traverseVisible((obj) => {
        if (!obj.isMesh || obj.material.transparent) return
        clip
          .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
          .multiply(obj.matrixWorld)
        const vertices = obj.geometry.attributes.position
        for (let i = 0; i < vertices.count; i++) {
          point.fromBufferAttribute(vertices, i).applyMatrix4(clip)
          furthest = Math.max(furthest, Math.abs(point.x), Math.abs(point.y))
        }
      })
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
