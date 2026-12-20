import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { makeToy } from '../client/src/toy.js'
import { durations } from '../client/src/pal-motion.js'

const footwear = [
  ['runner', 'Runners', 0],
  ['courts', 'Courts', 0.7],
  ['hikers', 'Hikers', 1],
  ['oxford', 'Oxford', 0],
  ['sabatons', 'KnightBoots', 1],
  ['moonboots', 'OrbitBoots', 1],
  [null, 'Paws', 0],
]

async function fittings(t) {
  // Only the shadow texture needs a canvas. Use actual skinning for every
  // measurement, including angled soles and a fully bent ankle.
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
  const [base, ...parts] = await Promise.all(
    ['riff', 'dinner', 'knight', 'orbit'].map(async (name) => {
      const raw = await readFile(new URL('../client/public/models/' + name + '.glb', import.meta.url))
      return new GLTFLoader().parseAsync(
        raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
        '',
      )
    }),
  )
  const asset = { ...base, parts }
  return (kind, form, pants, shoes, ride = false) =>
    makeToy(
      null,
      {
        kind,
        asset,
        gear: ['loft', 'apex', pants, shoes, ride && 'deck'].filter(Boolean),
        body: { form, amount: 1 },
      },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
}

function vertices(group, height, inspect) {
  const point = new Vector3()
  group.traverseVisible((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const position = mesh.geometry.attributes.position
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) > height) continue
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld)
      inspect(point, position.getX(i) < 0 ? 0 : 1)
    }
  })
}

test('Both soles meet the floor in a squat and at rest and clear it together in midair', async (t) => {
  const create = await fittings(t)
  for (const [id, name] of footwear) {
    const toy = create('raccoon', 'power', 'loose', id)
    const sole = toy.scene.getObjectByName(name)
    const pivot = toy.scene.getObjectByName('left-shoe').parent
    for (const clip of ['jump', 'rest', 'run', 'spin', 'bound']) {
      for (let i = 0; i <= 24; i++) {
        const time = (durations[clip] * i) / 24
        toy.pose(1.59 + time, clip, time, 0.11 * i)
        const inverse = pivot.matrixWorld.clone().invert()
        const bottoms = [Infinity, Infinity]
        vertices(sole, 0.26, (v, side) => {
          bottoms[side] = Math.min(bottoms[side], v.applyMatrix4(inverse).y)
        })
        for (const y of bottoms) {
          const label = [name, clip, i, y].join(' ')
          assert.ok(Number.isFinite(y) && y >= -0.001, label)
          if (clip === 'rest' || i === 0 || i === 24) assert.ok(y < 0.008, label)
          if ((clip === 'jump' || clip === 'spin' || clip === 'bound') && i === 12)
            assert.ok(y > 0.4, label)
        }
      }
    }
    toy.dispose()
  }
})

test('Ankle rings stay inside every shoe and the jeans roll up over higher collars', async (t) => {
  const create = await fittings(t)
  for (const [pants, name] of [
    ['loose', 'Cargos'],
    ['wide', 'Wide'],
    ['shorts', 'Shorts'],
    ['denim', 'Taper'],
    ['pleats', 'Pleats'],
    ['guards', 'KnightLegs'],
    ['moonpants', 'OrbitLegs'],
  ]) {
    for (const [id, shoe, roll] of footwear) {
      const toy = create('cat', 'slim', pants, id)
      const get = (n) => toy.scene.getObjectByName(n)
      const legs = get(name)
      assert.ok(legs.visible && get(shoe).visible)
      if (name === 'Wide') {
        for (const mesh of legs.children)
          assert.equal(mesh.morphTargetInfluences[mesh.morphTargetDictionary.Roll], roll)
      }
      for (const [clip, time] of [
        ['run', 1.67],
        ['rest', 0.44],
        ['jump', 0.84],
      ]) {
        toy.pose(1.59 + time, clip, time, 0.7)
        const feet = ['FootL', 'FootR'].map((joint) => get(joint).matrixWorld.clone().invert())
        const samples = [0, 0]
        vertices(legs, 0.31, (v, side) => {
          samples[side]++
          v.applyMatrix4(feet[side])
          assert.ok(Math.hypot(v.x, v.z) < 0.13 && v.y > 0 && v.y < 0.06, name + ' ' + shoe)
        })
        assert.ok(samples.every((n) => n > 6))
      }
      toy.dispose()
    }
  }
})

test('Deck contact transfers between shoes throughout the Quick feet handover', async (t) => {
  const create = await fittings(t)
  for (const [id, name] of footwear) {
    const toy = create('raccoon', 'balanced', 'wide', id, true)
    const sole = toy.scene.getObjectByName(name)
    const deck = toy.scene.getObjectByName('deck')
    const { length, width, thickness, kick, offset } = deck.userData.top
    function measure(clip, time) {
      toy.pose(1.59 + time, clip, time, 0.41)
      const inverse = deck.matrixWorld.clone().invert()
      const gaps = [Infinity, Infinity]
      // Check the curved upper face of the deck in its own local frame.
      vertices(sole, 0.04, (v, side) => {
        v.applyMatrix4(inverse)
        const u = v.x / length
        const r2 = u * u + (v.z / width) ** 2
        if (r2 > 1) return
        const height = offset + thickness * (Math.sqrt(1 - r2) + kick * u ** 8)
        gaps[side] = Math.min(gaps[side], v.y - height)
      })
      return gaps
    }
    assert.ok(Math.abs(measure('idle', 0)[1]) < 0.009, name)
    assert.ok(Math.abs(measure('run', 1.22)[0]) < 0.009, name)
    for (const move of ['jump', 'bound'])
      for (const gap of measure(move, durations[move] / 2)) assert.ok(Math.abs(gap) < 0.009, name)
    // Both feet can leave the grip tape during a transfer, especially at
    // 0.375 and 3.375 seconds. Sample the full transition at either end.
    for (let frame = 0; frame <= 24; frame++) {
      for (const time of [frame / 48, durations.run - frame / 48]) {
        const gaps = measure('run', time)
        const support = frame >= 16 ? gaps[0] : Math.min(...gaps)
        assert.ok(Math.abs(support) < 0.009, name + ' at ' + time + 's, gap ' + support)
      }
    }
    toy.dispose()
  }
})
