import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Ray, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildFor, bodyChannels, focusRegions, trainingFocus } from '../client/src/physique.js'
import { characters } from '../client/src/characters.js'
import { forecast } from '../client/src/forecast.js'
import { entry, progression, shift } from '../client/src/game.js'
import { palProfile } from '../client/src/closet.js'
import { makeToy } from '../client/src/toy.js'
import { stillTime } from '../client/src/pal-motion.js'

test('Each training date nudges its own channel even after years of mixed training', () => {
  const attributes = [0, 0, 0]
  let prev = buildFor('auto', attributes)
  assert.ok(prev.lean > 0 && !prev.power && !prev.agile && !prev.endurance)
  for (const days of [1, 7, 14, 30, 90, 365, 366, 1825, 3650, 10000, 10001]) {
    for (const [track, key] of ['power', 'endurance', 'agile'].entries()) {
      attributes[track] = days
      const next = buildFor('auto', attributes)
      assert.ok(next[key] > prev[key] && next[key] < 1)
      for (const other of ['power', 'endurance', 'agile'])
        if (other !== key) assert.equal(next[other], prev[other])
      assert.ok(Object.values(bodyChannels(next)).every((v) => v >= 0 && v <= 1))
      prev = next
    }
    assert.equal(prev.form, 'balanced')
  }
})

test('Long previews match logged dates across rest, duplicates, mixed days and course changes', () => {
  const today = '2026-07-14'
  const workouts = [
    { date: '2021-09-10', items: [entry('Run'), entry('Yoga')] },
    { date: '2021-09-10', items: [entry('Run')] },
    { date: '2023-12-01', items: [entry('Squats')] },
  ]
  const profile = { purchased: [], workouts, today, build: 'auto' }
  const progress = progression(profile)
  const pal = palProfile(profile, progress)
  assert.deepEqual(pal.body, buildFor('auto', [1, 1, 1], trainingFocus(workouts)))
  for (const [track, name] of ['Squats', 'Run', 'Yoga'].entries()) {
    const view = forecast({ ...profile, progress, pal }, track, 365, false)
    const log = workouts.concat(
      Array.from({ length: 365 }, (_, i) => ({
        date: shift(today, i + 1),
        items: [entry(name)],
      })),
    )
    const projected = { ...profile, workouts: log }
    assert.deepEqual(view.pal, palProfile(projected, progression(projected)))
    assert.equal(view.mood.index, track)
  }
  assert.deepEqual(progress.attributes, [1, 1, 1])
  assert.equal(workouts.length, 3)
})

// Measure the deformed cross section in the moving bone's local frame.
// Include the bone scale and keep the shoulder and knee out of the samples.
function radius(toy, part, bone, from, to, metric = (v) => Math.hypot(v.x, v.z)) {
  const joint = toy.scene.getObjectByName(bone)
  const inverse = joint.matrixWorld.clone().invert()
  const scale = joint.getWorldScale(new Vector3())
  const point = new Vector3()
  let size = 0
  toy.scene.getObjectByName(part).traverseVisible((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const pos = mesh.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      if (pos.getX(i) < 0 || pos.getY(i) < from || pos.getY(i) > to) continue
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
      size = Math.max(size, metric(point.multiply(scale)))
    }
  })
  assert.ok(size > 0, part + ' ' + bone)
  return size
}

function shadowCanvas(t) {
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

async function loadAsset(id = 'riff') {
  const raw = await readFile(new URL('../client/public/models/' + id + '.glb', import.meta.url))
  return new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length), '')
}

test('The actual GLB develops muscle, jersey fit, runner stance and agility in both pals', async (t) => {
  shadowCanvas(t)
  const asset = await loadAsset()
  for (const kind of ['raccoon', 'cat']) {
    function measure(days) {
      const gear = ['loft', 'jersey', 'shorts', 'runner']
      const toy = makeToy(
        null,
        { asset, kind, gear, body: buildFor('auto', days) },
        {
          render: (scene) => scene.updateMatrixWorld(true),
        },
      )
      const node = (name) => toy.scene.getObjectByName(name)
      const biceps = () => radius(toy, 'Forearms', 'ArmR', 2.08, 2.228)
      toy.pose(1.59)
      const arm = biceps()
      const elbow = radius(toy, 'Forearms', 'ElbowR', 1.91, 1.96)
      const chest = radius(toy, 'Jersey', 'Chest', 2.21, 2.33)
      const waist = radius(toy, 'Jersey', 'Chest', 1.64, 1.86)
      const calf = radius(toy, 'Shorts', 'ShinR', 0.7, 0.81)
      const stance = node('right-shoe').position.clone().sub(node('left-shoe').position)
      const skull = node('Skull').getWorldScale(new Vector3())
      const foot = node('FootL').getWorldScale(new Vector3())
      assert.ok(skull.distanceTo(foot) < 1e-6)
      for (const time of [stillTime('flex'), 2.43]) {
        toy.pose(1.59 + time, 'flex', time)
        assert.ok(biceps() > arm * 1.05)
        assert.ok(node('dumbbell').visible)
      }
      toy.pose(1.59)
      assert.ok(Math.abs(biceps() - arm) < 1e-6)
      assert.ok(!node('dumbbell').visible)
      // Seeking a history date reuses this skeleton. Compare a round trip
      // with the initial pose to catch accumulated scale or stale weights.
      const bones = ['Skull', 'Chest', 'ThighL', 'FootR', 'PawL', 'ElbowR']
      const pose = () => bones.map((id) => node(id).matrixWorld.clone())
      const originalPose = pose()
      toy.setBody(buildFor('auto', [30, 365, 180]))
      toy.pose(1.59)
      assert.notDeepEqual(pose(), originalPose)
      toy.setBody(buildFor('auto', days))
      toy.pose(1.59)
      assert.deepEqual(pose(), originalPose)
      assert.ok(Math.abs(biceps() - arm) < 1e-6)
      assert.ok(Math.abs(radius(toy, 'Shorts', 'ShinR', 0.7, 0.81) - calf) < 1e-6)
      toy.dispose()
      return { arm, elbow, chest, waist, calf, stance }
    }
    const [start, month, year, veteran] = [0, 30, 365, 3650].map((days) => measure([days, 0, 0]))
    assert.ok(start.arm < month.arm && month.arm < year.arm && year.arm < veteran.arm)
    // The muscle grows more than the joint and the jersey tapers at the waist.
    assert.ok(year.arm / year.elbow > start.arm / start.elbow + 0.2)
    assert.ok(year.chest / year.waist > start.chest / start.waist + 0.06)
    const runner = measure([0, 365, 0])
    const agile = measure([0, 0, 365])
    const all = measure([365, 365, 365])
    assert.ok(runner.calf > start.calf && runner.stance.z > 0.35)
    assert.ok(runner.stance.x < start.stance.x && agile.stance.x > start.stance.x)
    assert.ok(all.calf > runner.calf && all.arm >= year.arm && all.stance.z > 0.35)
  }
})

test('Equal training days develop the targeted mesh region on every street rig', async (t) => {
  shadowCanvas(t)
  const asset = await loadAsset()
  const gear = ['loft', 'shorts', 'runner']
  let sharedSkin
  for (const [kind, { builtIn }] of Object.entries(characters)) {
    const parts = builtIn ? [] : [await loadAsset(kind)]
    const toy = makeToy(
      null,
      { asset: { ...asset, parts }, kind, gear, body: buildFor('auto') },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    const skin = toy.scene.getObjectByName('Forearms')
    sharedSkin ??= skin.geometry
    assert.equal(skin.geometry, sharedSkin)
    const sample = () => ({
      arms: radius(toy, 'Forearms', 'ArmR', 2.08, 2.2),
      shoulders: radius(toy, 'Forearms', 'Chest', 2.28, 2.48, (v) => v.x),
      chest: radius(toy, 'Body', 'Chest', 2.18, 2.31, (v) => v.z),
      back: radius(toy, 'Body', 'Chest', 2.08, 2.22, (v) => -v.z),
      core: radius(toy, 'Body', 'Chest', 1.9, 1.98, (v) => v.z),
      legs: radius(toy, 'Shorts', 'ThighR', 1.1, 1.46, (v) => v.x),
    })
    toy.pose(1.59)
    const start = sample()
    let previous = start
    for (const days of [30, 365, 10000]) {
      const byRegion = {}
      for (const key of focusRegions) {
        toy.setBody(buildFor('auto', [days, 0, 0], { [key]: days }))
        toy.pose(1.59)
        byRegion[key] = sample()
        assert.ok(byRegion[key][key] > previous[key], kind + ' ' + key)
      }
      for (const key of focusRegions) {
        for (const other of focusRegions) {
          if (other !== key) assert.ok(byRegion[key][key] > byRegion[other][key], kind + ' ' + key)
        }
      }
      previous = Object.fromEntries(focusRegions.map((k) => [k, byRegion[k][k]]))
    }
    // Keep the discipline totals fixed and change only the legs. A stale
    // four-channel setBody guard used to swallow this wardrobe update.
    const focus = { chest: 180 }
    const days = [180, 0, 0]
    toy.setBody(buildFor('auto', days, focus))
    toy.pose(1.59)
    const upper = sample()
    toy.setBody(buildFor('auto', days, { ...focus, legs: 180 }))
    toy.pose(1.59)
    assert.ok(sample().legs > upper.legs)
    toy.pose(2.84, 'flex', 1.25)
    assert.ok(skin.morphTargetInfluences[skin.morphTargetDictionary.RaiseR] > 0)
    toy.setBody(buildFor('auto'))
    toy.pose(1.59)
    assert.deepEqual(sample(), start)
    toy.dispose()
  }
  assert.notEqual(asset.scene.getObjectByName('Forearms').geometry, sharedSkin)
})

test('Relaxed fingers stay outside expanding hems and thigh pockets', async (t) => {
  shadowCanvas(t)
  const asset = await loadAsset()
  const tech = await loadAsset('tech')
  const ray = new Ray(new Vector3(), new Vector3(-1, 0, 0))
  const hit = new Vector3()
  for (const [bottom, part] of [
    ['shorts', 'Shorts'],
    ['loose', 'Pockets'],
    ['circuits', 'Circuits'],
  ]) {
    const toy = makeToy(
      null,
      {
        asset: bottom === 'circuits' ? { ...asset, parts: [tech] } : asset,
        kind: 'raccoon',
        gear: ['loft', bottom, 'runner'],
      },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    const node = (name) => toy.scene.getObjectByName(name)
    for (const focus of [null, 'legs', 'core', 'chest']) {
      toy.setBody(focus ? buildFor('auto', [10000, 0, 0], { [focus]: 10000 }) : buildFor('auto'))
      // Test each side near the closest part of its idle weight transfer.
      for (const [side, time, sign] of [
        ['L', 5.18, -1],
        ['R', 3.74, 1],
      ]) {
        toy.pose(time)
        const inverse = node('Thigh' + side)
          .matrixWorld.clone()
          .invert()
        function points(mesh) {
          return Array.from({ length: mesh.geometry.attributes.position.count }, (_, i) => {
            const v = mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld)
            v.applyMatrix4(inverse)
            v.x *= sign
            return v
          })
        }
        const fingers = node('Body')
          .children.filter((mesh) => ['Coal', 'Espresso'].includes(mesh.material.name))
          .flatMap(points)
          .filter((p) => p.x > 0)
        let hits = 0
        node(part).traverseVisible((mesh) => {
          if (!mesh.isSkinnedMesh) return
          const vertices = points(mesh)
          const indices = mesh.geometry.index.array
          for (let i = 0; i < indices.length; i += 3) {
            const a = vertices[indices[i]]
            const b = vertices[indices[i + 1]]
            const c = vertices[indices[i + 2]]
            if (Math.max(a.x, b.x, c.x) < 0.1) continue
            for (const p of fingers) {
              ray.origin.set(2, p.y, p.z)
              if (!ray.intersectTriangle(a, b, c, false, hit)) continue
              hits++
              assert.ok(p.x > hit.x, [bottom, focus, side, p.x, hit.x].join(' '))
            }
          }
        })
        assert.ok(hits > 0)
      }
    }
    toy.dispose()
  }
})
