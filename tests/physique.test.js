import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { buildFor, bodyChannels } from '../client/src/physique.js'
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
  assert.deepEqual(pal.body, buildFor('auto', [1, 1, 1]))
  for (const [track, name] of ['Squats', 'Run', 'Yoga'].entries()) {
    const view = forecast({ ...profile, progress, pal }, track, 365, false)
    const log = workouts.concat(
      Array.from({ length: 365 }, (_, i) => ({
        date: shift(today, i + 1),
        items: [entry(name)],
      })),
    )
    assert.deepEqual(view.pal, palProfile(profile, progression({ ...profile, workouts: log })))
    assert.equal(view.mood.index, track)
  }
  assert.deepEqual(progress.attributes, [1, 1, 1])
  assert.equal(workouts.length, 3)
})

// Measure the deformed cross section in the moving bone's local frame.
// Include the bone scale and keep the shoulder and knee out of the samples.
function radius(toy, part, bone, from, to) {
  const joint = toy.scene.getObjectByName(bone)
  const inverse = joint.matrixWorld.clone().invert()
  const scale = joint.getWorldScale(new Vector3()).x
  const point = new Vector3()
  let size = 0
  toy.scene.getObjectByName(part).traverseVisible((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const pos = mesh.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      if (pos.getX(i) < 0 || pos.getY(i) < from || pos.getY(i) > to) continue
      mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
      size = Math.max(size, Math.hypot(point.x, point.z) * scale)
    }
  })
  assert.ok(size > 0, part + ' ' + bone)
  return size
}

test('The actual GLB develops muscle, jersey fit, runner stance and agility in both pals', async (t) => {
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
  const raw = await readFile(new URL('../client/public/models/riff.glb', import.meta.url))
  const asset = await new GLTFLoader().parseAsync(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
    '',
  )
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
