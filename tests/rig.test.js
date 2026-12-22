import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Matrix4 } from 'three'
import { makeToy } from '../client/src/toy.js'
import { durations, playback, sampleMotion, stillTime } from '../client/src/pal-motion.js'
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

test('The skater and the deck move continuously through every action and landing', (t) => {
  stubShadowCanvas(t)
  const previous = new Map()
  let mode, frame
  const inspect = {
    setRenderTarget() {},
    render(scene) {
      if (!scene.isScene) return
      scene.updateMatrixWorld(true)
      const pivot = scene.getObjectByName('torso').parent.parent
      for (const name of ['left-wrist', 'right-wrist', 'left-shoe', 'right-shoe', 'deck']) {
        const node = scene.getObjectByName(name)
        const before = previous.get(name)
        if (before) {
          const displacement = before.position.distanceTo(node.position)
          const rotation = before.rotation.angleTo(node.quaternion)
          const label = mode + ' frame ' + frame + ' ' + name
          assert.ok(displacement < 0.15, label + ' moved ' + displacement)
          assert.ok(rotation < 0.31, label + ' turned ' + rotation)
        }
        previous.set(name, { position: node.position.clone(), rotation: node.quaternion.clone() })
      }
      const snack = scene.getObjectByName('snack')
      if (snack.visible) {
        const center = pivot.worldToLocal(snack.getWorldPosition(new Vector3()))
        const paw = scene.getObjectByName('right-wrist').position
        assert.ok(center.distanceTo(paw) < 0.17 + 0.17 * snack.scale.x)
      }
    },
  }
  const toy = makeToy(null, { kind: 'raccoon', finish: 'pixel', gear: [...starter, 'wings'] }, inspect)
  t.after(() => toy.dispose())
  for (const [kind, duration] of Object.entries(durations)) {
    mode = kind
    previous.clear()
    for (frame = 0; frame <= Math.ceil(60 * duration); frame++)
      toy.pose(1.59 + frame / 60, mode, frame / 60, 0.166, duration)
  }
})

test('Interruptions preserve the displayed pose and reduced motion holds the requested frame', () => {
  for (const [from, duration] of Object.entries(durations)) {
    for (const to of Object.keys(durations)) {
      const sample = playback()
      const now = Math.round(duration * 581)
      const start = sample({ kind: from, at: 0 }, now)
      const action = { kind: to, at: now }
      const transition = sample(action, now)
      for (const key in start) {
        const delta = transition[key] - start[key]
        assert.ok(
          Math.abs(key === 'turn' ? delta - Math.round(delta) : delta) < 1e-8,
          from + ' to ' + to + ' jumped on ' + key,
        )
      }
      assert.deepEqual(sample(action, now + 950), sampleMotion(to, 0.95))
      assert.deepEqual(sample(action, now + 1011, true), sample(action, now + 9000, true))
    }
  }
})

function value(toy, part, key) {
  const result = []
  toy.scene.getObjectByName(part).traverse((node) => {
    if (node.isSkinnedMesh) result.push(node.morphTargetInfluences[node.morphTargetDictionary[key]])
  })
  assert.ok(
    result.length && result.every((v) => Number.isFinite(v) && v === result[0]),
    part + ' ' + key,
  )
  return result[0]
}

async function sourceAsset(file = 'riff') {
  const { readFile } = await import('node:fs/promises')
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const raw = await readFile(new URL('../client/public/models/' + file + '.glb', import.meta.url))
  const asset = await new GLTFLoader().parseAsync(
    raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length),
    '',
  )
  return asset
}

test('Modular skins share a live skeleton, expressive joints, tailoring and safe movement', async (t) => {
  stubShadowCanvas(t)
  const { characters, extensions } = await import('../client/src/characters.js')
  const { modelKey } = await import('../client/src/skins.js')
  const { costumeLooks, outfitMove } = await import('../client/src/closet.js')
  assert.equal(modelKey('cat', ['loft', 'orbit']), '')
  assert.equal(
    modelKey('fox', ['loft', 'dinner_ivory', 'guards', 'moonboots']),
    'dinner/fox/knight/orbit',
  )
  const base = await sourceAsset()
  const files = new Map()
  const load = (key) => {
    if (!files.has(key)) files.set(key, sourceAsset(key))
    return files.get(key)
  }
  for (const [kind, profile] of Object.entries(characters)) {
    for (const [, gear] of costumeLooks) {
      const parts = await Promise.all(modelKey(kind, gear).split('/').map(load))
      const asset = { ...base, parts }
      const toy = makeToy(
        null,
        { kind, asset, gear, body: { form: 'power', amount: 1 } },
        {
          render(scene, camera) {
            scene.updateMatrixWorld(true)
            camera.updateMatrixWorld(true)
          },
        },
      )
      const node = (name) => toy.scene.getObjectByName(name)
      const move = outfitMove(gear).key
      const joints = []
      const skeletons = new Set()
      toy.scene.traverseVisible((o) => {
        if (o.isSkinnedMesh) skeletons.add(o.skeleton)
        if (o.isBone) joints.push(o)
      })
      assert.equal(skeletons.size, 1, kind)
      assert.ok(joints.length > 36)
      assert.ok(node(profile.head).visible)
      for (const group of Object.values(extensions))
        for (const [id, names] of Object.entries(group)) {
          if (!gear.includes(id)) continue
          for (const name of names) assert.ok(node(name)?.visible, name)
        }
      for (let i = 0; i < 17; i++) {
        const s = (i * durations[move]) / 16
        toy.pose(1.59 + s, move, s, i * 0.38)
        assert.ok(
          joints.every((o) => o.matrixWorld.elements.every(Number.isFinite)),
          kind + ' ' + move,
        )
        if (move === 'tie' && i === 5) assert.ok(value(toy, 'Dinner', 'Straighten') > 0.9)
      }
      toy.pose(2.18, 'idle', 0, 0)
      assert.ok(value(toy, (profile.lids || profile.head + 'Lids') + 'L', 'Blink') > 0.92, kind)
      if (move === 'tie') assert.equal(value(toy, 'Dinner', 'Straighten'), 0)
      toy.dispose()
    }
  }
})

test('Riff GLB shares mesh data but keeps expressions, wardrobe, actions and bones local', async (t) => {
  stubShadowCanvas(t)
  const { streetLook } = await import('../client/src/closet.js')
  const asset = await sourceAsset()
  for (const name of ['Nod', 'Scout', 'Sidebeat']) {
    const clip = asset.animations.find((c) => c.name === name)
    assert.ok(clip.tracks.some((t) => t.name === 'Skull.quaternion'))
    assert.ok(Math.abs(clip.duration - durations[name]) < 0.001)
  }
  const renderer = {
    render(scene, camera) {
      camera.updateMatrixWorld(true)
      scene.updateMatrixWorld(true)
    },
  }
  const create = (gear) => makeToy(null, { kind: 'raccoon', asset, gear, finish: 'lowpoly' }, renderer)
  const a = create(streetLook),
    b = create(['loft', 'alpine', 'hood'])
  t.after(() => {
    a.dispose()
    b.dispose()
  })
  const get = (toy, name) => toy.scene.getObjectByName(name)
  assert.ok(get(a, 'Windbreaker').visible && !get(b, 'Windbreaker').visible)
  assert.ok(get(b, 'Hood').visible && !get(a, 'Hood').visible)
  assert.ok(get(b, 'Paws').visible && !get(a, 'Paws').visible)
  assert.equal(get(a, 'Sleeves').children[0].geometry, get(b, 'Sleeves').children[0].geometry)
  const color = (toy) =>
    get(toy, 'Sleeves')
      .children.find((o) => o.material.name === 'Shell')
      .material.color.getHex()
  assert.notEqual(color(a), color(b))
  b.pose(1.59)
  const first = get(b, 'Skull').matrixWorld.clone()
  a.pose(1.59, 'hello', 1.22)
  assert.ok(value(a, 'Smile', 'Open') > 0.55)
  assert.equal(value(b, 'Smile', 'Open'), 0)
  for (const [name, duration] of Object.entries(durations)) {
    for (let i = 0; i < 17; i++) {
      const time = (duration * i) / 16
      a.pose(1.59 + time, name, time, time)
      a.scene.traverseVisible((node) => {
        if (node.isBone)
          assert.ok(node.matrixWorld.elements.every(Number.isFinite), name + ' ' + node.name)
      })
      for (const [side, label] of [
        ['L', 'left'],
        ['R', 'right'],
      ]) {
        for (const [bone, target] of [
          ['Foot', 'shoe'],
          ['Paw', 'wrist'],
        ]) {
          const at = get(a, bone + side).getWorldPosition(new Vector3())
          assert.ok(at.distanceTo(get(a, label + '-' + target).getWorldPosition(new Vector3())) < 1e-5)
        }
      }
    }
  }
  assert.ok(get(b, 'Skull').matrixWorld.equals(first))
  a.pose(1.59)
  assert.ok(get(a, 'Skull').matrixWorld.equals(first))
})

test('Both faces blink over rigid irises, wink during a salute and ease through a smile', async (t) => {
  stubShadowCanvas(t)
  const asset = await sourceAsset()
  for (const kind of ['raccoon', 'cat']) {
    const m = makeToy(
      null,
      { asset, kind, gear: ['loft', 'peak', 'runner', 'apex'] },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => m.dispose())
    const eyes = kind === 'cat' ? 'FelineLids' : 'Lids',
      mouth = kind === 'cat' ? 'Grin' : 'Smile'
    m.pose(2.175)
    assert.ok(value(m, eyes + 'L', 'Blink') > 0.97 && value(m, eyes + 'R', 'Blink') > 0.97)
    assert.equal(
      m.scene.getObjectByName('GazeL').getWorldScale(new Vector3()).y.toFixed(5),
      m.scene.getObjectByName('Skull').getWorldScale(new Vector3()).y.toFixed(5),
    )
    m.pose(2.175, 'Nod', 0.86)
    assert.equal(value(m, eyes + 'L', 'Blink'), 1)
    assert.equal(value(m, eyes + 'R', 'Blink'), 0)
    let prev = 0
    for (let i = 0; i < 130; i++) {
      m.pose(i / 60, 'hello', i / 60)
      const now = value(m, mouth, 'Open')
      assert.ok(Math.abs(now - prev) < 0.105, 'continuous smile')
      if (i === 46) assert.ok(now > 0.55)
      prev = now
    }
    assert.equal(prev, 0)
  }
})

test('Bent garment loops keep their volume and sleeve rotation stays continuous on release', async (t) => {
  stubShadowCanvas(t)
  const { Quaternion } = await import('three')
  const asset = await sourceAsset()
  for (const [part, top, form] of [
    ['Windbreaker', 'apex', 'balanced'],
    ['Hood', 'hood', 'power'],
    ['Shirt', 'turq', 'slim'],
    ['Varsity', 'varsity', 'agile'],
    ['Jersey', 'jersey', 'power'],
    ['Gilet', 'gilet', 'balanced'],
  ]) {
    const m = makeToy(
      null,
      { asset, kind: 'raccoon', gear: ['loft', 'runner', 'loose', top], body: { form, amount: 1 } },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => m.dispose())
    const node = (n) => m.scene.getObjectByName(n)
    const scale = (n) => node(n).getWorldScale(new Vector3())
    const rot = (n) => node(n).getWorldQuaternion(new Quaternion()).normalize()
    m.pose(0)
    const arm = scale('ElbowR').x,
      leg = scale('KneeL').x
    let prior = rot('SleeveR')
    for (let i = 0; i <= 130; i++) {
      m.pose(i / 60, 'Nod', i / 60)
      const current = rot('SleeveR')
      assert.ok(prior.angleTo(current) < 0.31, part + ' wrist jump at ' + i)
      prior = current
      assert.ok(Math.abs(scale('ElbowR').z - arm) < 0.00001)
    }
    m.pose(0.7, 'hello', 0.7)
    assert.ok(value(m, part, 'ReachR') > value(m, part, 'ReachL'))
    m.pose(1.7, 'rest', 1.7)
    assert.ok(value(m, part, 'Gather') > 0.8)
    assert.ok(Math.abs(scale('KneeL').z - leg) < 0.00001)
    m.pose(1.51)
    assert.equal(value(m, part, 'Gather'), 0)
  }
})

test('Street pieces fit both species, including sleeve layers, pack straps and shoe swaps', async (t) => {
  stubShadowCanvas(t)
  const asset = await sourceAsset()
  const { mix, streetLook, compatible, cost, featuredLooks } = await import('../client/src/closet.js')
  for (const [, gear] of featuredLooks) assert.equal(cost(gear, []), 0)
  for (const kind of ['raccoon', 'cat']) {
    for (const [top, legs, shoes, sleeved] of [
      ['jersey', 'shorts', 'hikers', false],
      ['varsity', 'loose', 'courts', true],
      ['gilet', 'wide', 'runner', true],
      ['turq', 'wide', 'courts', false],
      ['hood', 'shorts', 'hikers', true],
    ]) {
      const gear = mix(streetLook, [top, legs, shoes, 'pack', 'bands', 'readers', 'bucket'])
      assert.ok(compatible(gear))
      assert.ok(!mix(gear, ['wings']).includes('pack'))
      const m = makeToy(
        null,
        { asset, kind, gear },
        { render: (scene) => scene.updateMatrixWorld(true) },
      )
      const part = (name) => m.scene.getObjectByName(name)
      m.pose(1.59)
      for (const name of ['Bucket', 'Readers', 'Daypack', 'Sweatbands']) assert.ok(part(name).visible)
      assert.ok(!part('Flight').visible && !part('Peak').visible && !part('Paws').visible)
      assert.equal(part('Forearms').visible, !sleeved)
      assert.equal(value(m, 'Sweatbands', 'Cuffed') > 0, sleeved)
      assert.equal(value(m, 'Daypack', 'Cinched') === 0, top === 'gilet')
      assert.deepEqual(
        ['Cargos', 'Shorts', 'Wide'].filter((n) => part(n).visible),
        [{ loose: 'Cargos', shorts: 'Shorts', wide: 'Wide' }[legs]],
      )
      assert.deepEqual(
        ['Runners', 'Courts', 'Hikers'].filter((n) => part(n).visible),
        [{ runner: 'Runners', courts: 'Courts', hikers: 'Hikers' }[shoes]],
      )
      m.pose(0.7, 'hello', 0.7)
      assert.ok(value(m, 'Daypack', 'ReachR') > value(m, 'Daypack', 'ReachL'))
      for (const name of ['Readers', 'Bucket', 'Sweatbands']) {
        part(name).traverse((node) => {
          if (node.isSkinnedMesh)
            assert.equal(node.material.vertexColors, !!node.geometry.attributes.color, name)
        })
      }
      m.dispose()
    }
  }
})

test('Pocketed paws and skater heels travel smoothly through releases and interruptions', async (t) => {
  stubShadowCanvas(t)
  const { Quaternion } = await import('three')
  const { streetLook } = await import('../client/src/closet.js')
  const asset = await sourceAsset()
  for (const [kind, gear] of [
    ['raccoon', streetLook],
    ['cat', starter],
  ]) {
    const toy = makeToy(
      null,
      { asset, kind, gear },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => toy.dispose())
    const joint = (name) => toy.scene.getObjectByName(name)
    const rotation = (name) => joint(name).getWorldQuaternion(new Quaternion()).normalize()
    const foot = (side) => joint('Foot' + side).getWorldPosition(new Vector3())
    for (const clip of ['pull', 'muscle', 'spar', 'record', 'wash', 'rest']) {
      const length = durations[clip]
      for (const start of [0, length - 0.8]) {
        toy.pose(1.59 + start, clip, start)
        const hands = { L: rotation('PawL'), R: rotation('PawR') }
        const feet = { L: foot('L'), R: foot('R') }
        for (let i = 1; i <= 48; i++) {
          const time = start + i / 60
          toy.pose(1.59 + time, clip, time)
          for (const side of ['L', 'R']) {
            const hand = rotation('Paw' + side)
            const ankle = foot(side)
            const label = kind + ' ' + clip + ' ' + side + ' at ' + time
            assert.ok(hand.angleTo(hands[side]) < 0.34, 'paw flipped: ' + label)
            assert.ok(ankle.distanceTo(feet[side]) < 0.1, 'foot popped: ' + label)
            hands[side] = hand
            feet[side] = ankle
          }
        }
      }
    }
    for (const [from, to, start = stillTime(from)] of [
      ['drive', 'stretch', durations.drive * 0.67],
      ['invert', 'launch'],
      ['flipstand', 'eat'],
      ['Scout', 'Nod'],
      ['rest', 'Nod'],
    ]) {
      const sample = playback()
      const prev = { kind: from, at: -1000 * start }
      const next = { kind: to, at: 0 }
      toy.pose(1.59, from, start, 0, durations[from], sample(prev, 0))
      let prior = [rotation('SleeveL'), rotation('SleeveR')]
      let priorFoot = foot('R')
      for (let i = 0; i <= 37; i++) {
        const s = i / 60
        toy.pose(1.59 + s, to, s, 0, durations[to], sample(next, 1000 * s))
        const sleeves = [rotation('SleeveL'), rotation('SleeveR')]
        const ankle = foot('R')
        const label = kind + ' ' + from + ' to ' + to + ' at ' + i
        assert.ok(
          sleeves.every((q, j) => q.angleTo(prior[j]) < 0.5),
          'sleeve snapped: ' + label,
        )
        assert.ok(ankle.distanceTo(priorFoot) < 0.32, 'rushed landing: ' + label)
        prior = sleeves
        priorFoot = ankle
      }
    }
  }
})

test('Jump has a short flight with a windup, landing compression and a stable reduced-motion pose', () => {
  const jump = (time) => sampleMotion('jump', time)
  const peak = durations.jump / 2
  const apex = jump(peak)
  assert.ok(apex.spring > 0.99 && apex.tuck > 0.95)
  assert.deepEqual(playback()({ kind: 'jump', at: 0 }, 1200, true), apex)
  for (const time of [peak - 0.4, peak + 0.4]) {
    assert.equal(jump(time).spring, 0)
    assert.ok(jump(time).push > 0.7)
  }
  for (const offset of [-0.12, 0.12]) {
    const height = jump(peak + offset).spring
    assert.ok(height > 0.68 && height < 0.8, 'The jump must keep moving through the upper arc')
  }
  assert.equal(jump(peak + 0.26).spring, 0)
})

test('Evolving specialties and crew moves keep sleeves, hands and feet continuous at 60 Hz with and without a deck', async (t) => {
  stubShadowCanvas(t)
  const { Quaternion } = await import('three')
  const { streetLook, evolvingMoves } = await import('../client/src/closet.js')
  const { relayMoves } = await import('../client/src/club.js')
  const { buildFor } = await import('../client/src/physique.js')
  const asset = await sourceAsset()
  for (const [kind, gear] of [
    ['raccoon', streetLook],
    ['cat', starter],
  ]) {
    const toy = makeToy(
      null,
      { asset, kind, gear },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => toy.dispose())
    const nodes = ['PawL', 'PawR', 'SleeveL', 'SleeveR', 'ElbowL', 'ElbowR', 'FootL', 'FootR'].map(
      (name) => toy.scene.getObjectByName(name),
    )
    for (const practice of [0, 1]) {
      const dates = practice ? 365 : 12
      toy.setBody(
        buildFor('auto', [dates, dates, dates], {
          back: dates,
          chest: dates,
          arms: dates,
          legs: dates,
        }),
      )
      for (const { key } of [...evolvingMoves, ...relayMoves.slice(1, 3)]) {
        const prev = new Map()
        const planted = new Map()
        for (let i = 0; i <= Math.ceil(durations[key] * 60); i++) {
          const t = i / 60
          const frame = sampleMotion(key, t, durations[key], 0, practice)
          toy.pose(1.59 + t, key, t, 0.24, durations[key], frame)
          for (const node of nodes) {
            const q = node.getWorldQuaternion(new Quaternion()).normalize()
            const p = node.getWorldPosition(new Vector3())
            const last = prev.get(node)
            const where = [kind, practice, key, node.name, i].join(' ')
            if (
              !gear.includes('deck') &&
              node.name.startsWith('Foot') &&
              !frame.popUp &&
              !frame['step' + node.name.at(-1)]
            ) {
              if (!i) planted.set(node, p)
              assert.ok(planted.get(node).distanceTo(p) < 1e-5, 'support foot slid at ' + where)
            }
            if (last) {
              assert.ok(last.p.distanceTo(p) < 0.082, 'joint jumped at ' + where)
              assert.ok(last.q.angleTo(q) < 0.31, 'joint snapped at ' + where)
            }
            prev.set(node, { p, q })
          }
        }
      }
    }
  }
})

test('Interrupting either peak of Double flex releases the rear sleeve smoothly into Liftoff', async (t) => {
  stubShadowCanvas(t)
  const { Quaternion } = await import('three')
  const toy = makeToy(
    null,
    { asset: await sourceAsset(), kind: 'cat', gear: starter, body: { form: 'power', amount: 1 } },
    { render: (scene) => scene.updateMatrixWorld(true) },
  )
  t.after(() => toy.dispose())
  const sleeve = toy.scene.getObjectByName('SleeveL')
  for (const phase of [0.405, 0.63, 0.69, 0.72]) {
    const sample = playback()
    const first = { kind: 'rally', at: -phase * durations.rally * 1000 }
    const next = { kind: 'launch', at: 0 }
    let previous
    for (let i = -1; i <= 34; i++) {
      const move = i < 0 ? first : next
      const now = Math.max(0, i / 60) * 1000
      const frame = sample(move, now, false, { lead: 0, confidence: 1, practice: { rally: 1 } })
      toy.pose(1.59 + now / 1000, move.kind, (now - move.at) / 1000, 0.23, durations[move.kind], frame)
      const q = sleeve.getWorldQuaternion(new Quaternion()).normalize()
      if (previous)
        assert.ok(previous.angleTo(q) < 0.32, 'Sleeve turned too quickly at ' + phase + ' frame ' + i)
      previous = q
    }
  }
})

test('Street arms clear the chest on Quick feet and sleeves turn smoothly through takeoff', async (t) => {
  stubShadowCanvas(t)
  const { Quaternion } = await import('three')
  const { streetLook, mix } = await import('../client/src/closet.js')
  const asset = await sourceAsset()
  for (const [kind, form, top] of [
    ['raccoon', 'balanced', 'apex'],
    ['raccoon', 'power', 'gilet'],
    ['cat', 'slim', 'hood'],
    ['fox', 'balanced', 'dinner'],
    ['turtle', 'slim', 'spacesuit'],
    ['wolf', 'power', 'knight'],
  ]) {
    const gear = mix(streetLook, [top])
    const { modelKey } = await import('../client/src/skins.js')
    const parts = await Promise.all(modelKey(kind, gear).split('/').filter(Boolean).map(sourceAsset))
    const m = makeToy(
      null,
      { asset: { ...asset, parts }, kind, gear, body: { form, amount: 1 } },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => m.dispose())
    const node = (name) => m.scene.getObjectByName(name)
    for (const clip of ['run', 'jump', 'spin', 'bound']) {
      const previous = {}
      const planted = { L: 0, R: 0 }
      for (let i = 0; i <= Math.ceil(60 * durations[clip]); i++) {
        const sec = i / 60
        m.pose(1.59 + sec, clip, sec, 0.2)
        const chest = node('Chest').matrixWorld.clone().invert()
        for (const [side, sign, shoe] of [
          ['L', -1, 'left-shoe'],
          ['R', 1, 'right-shoe'],
        ]) {
          const q = node('Sleeve' + side)
            .getWorldQuaternion(new Quaternion())
            .normalize()
          const frame = [kind, top, clip, side, i].join(' ')
          if (previous[side]) assert.ok(previous[side].angleTo(q) < 0.31, 'sleeve snapped at ' + frame)
          previous[side] = q
          if (clip !== 'run' || sec < 0.51 || sec > durations.run - 0.51) continue
          // Measure in the rotated, build-scaled torso frame. The jacket is
          // wider than it is deep, and the hands must stay on their own side.
          for (const part of ['Paw', 'Elbow']) {
            const p = node(part + side)
              .getWorldPosition(new Vector3())
              .applyMatrix4(chest)
            assert.ok(
              sign * p.x > 0 && Math.hypot(p.x, p.z * 1.24) > 0.83,
              part + ' crossed the jacket at ' + frame,
            )
          }
          const foot = node(shoe).position
          if (Math.abs(foot.y - 0.245) < 1e-5) {
            assert.ok(Math.abs(foot.z - 0.015) < 1e-5, 'sliding shoe at ' + frame)
            planted[side]++
          }
        }
      }
      if (clip === 'run') assert.ok(planted.L > 40 && planted.R > 40, 'each shoe should take weight')
    }
  }
})

test('All eight faces keep the iris between sclera and moving lids', async (t) => {
  stubShadowCanvas(t)
  const { streetLook } = await import('../client/src/closet.js')
  const { characters } = await import('../client/src/characters.js')
  const base = await sourceAsset()
  const pigments = {
    raccoon: ['Iris'],
    cat: ['Petrol', 'Mint'],
    fox: ['FoxIris'],
    wolf: ['WolfIris', 'WolfSnow'],
    dog: ['DogIris'],
    shark: ['SharkSun', 'SharkFoam'],
    turtle: ['TurtleAmber'],
    monkey: ['MonkeyJade'],
  }
  for (const [kind, profile] of Object.entries(characters)) {
    const [irisName, whiteName = 'Light'] = pigments[kind]
    const asset = profile.builtIn ? base : { ...base, parts: [await sourceAsset(kind)] }
    const m = makeToy(
      null,
      { asset, kind, gear: streetLook },
      { render: (scene) => scene.updateMatrixWorld(true) },
    )
    t.after(() => m.dispose())
    const node = (name) => m.scene.getObjectByName(name)
    const head = node(profile.head)
    const lids = profile.lids || profile.head + 'Lids'
    const layer = (group, material) => group.children.find((mesh) => mesh.material.name === material)
    for (const [clip, sec] of [
      ['idle', 1.48],
      ['idle', 2.175],
      ['Nod', 0.86],
      ['run', 1.31],
      ['eat', 0.885],
    ]) {
      m.pose(sec, clip, sec, 0.4)
      // Project the skinned vertices onto the socket normal in skull
      // space. Glancing sideways must not pull the iris toward the lid.
      const skull = node('Skull').matrixWorld.clone().invert()
      function depths(mesh) {
        const local = skull.clone().multiply(mesh.matrixWorld)
        const v = new Vector3()
        return Array.from({ length: mesh.geometry.attributes.position.count }, (_, i) => {
          mesh.getVertexPosition(i, v).applyMatrix4(local)
          return v.z + 0.447 * Math.abs(v.x) + 0.324 * v.y
        })
      }
      // The shark also uses the sclera color on the lower jaw. Only
      // sample vertices in the white eye panels above the cheek seam.
      const whites = layer(head, whiteName)
      const white = depths(whites).find((_, i) => whites.geometry.attributes.position.getY(i) > 3.2)
      const iris = depths(layer(head, irisName))
      const light = depths(layer(head, 'Spark'))
      const lid = ['L', 'R'].flatMap((s) => node(lids + s).children.flatMap(depths))
      assert.ok(Math.min(...iris) > white && Math.max(...iris) < Math.min(...light))
      assert.ok(
        Math.max(...light) < Math.min(...lid) && Math.max(...lid) - white < 0.019,
        [kind, clip, white, Math.max(...light), Math.min(...lid), Math.max(...lid)].join(' '),
      )
    }
  }
})

test('All cargo panels, flaps, snaps and reflective tabs follow the same thigh as the pouch', async (t) => {
  stubShadowCanvas(t)
  const { streetLook } = await import('../client/src/closet.js')
  const asset = await sourceAsset()
  const m = makeToy(
    null,
    { asset, kind: 'raccoon', gear: streetLook },
    { render: (scene) => scene.updateMatrixWorld(true) },
  )
  t.after(() => m.dispose())
  const pockets = m.scene.getObjectByName('Pockets')
  assert.ok(pockets.visible)
  for (const name of ['Twill', 'Flap', 'Zip', 'Welt', 'Tape']) {
    const mesh = pockets.children.find((part) => part.material.name === name)
    const { position, skinWeight, skinIndex } = mesh.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      const side = position.getX(i) < 0 ? 'L' : 'R'
      assert.equal(mesh.skeleton.bones[skinIndex.getX(i)].name, 'Thigh' + side, name)
      assert.equal(skinWeight.getX(i), 1, name)
    }
  }
})

test('The fingertips sit inside the pocket between its cloth back and the raised welt', async (t) => {
  stubShadowCanvas(t)
  const { Ray } = await import('three')
  const asset = await sourceAsset()
  const formal = await sourceAsset('dinner')
  const ray = new Ray(new Vector3(), new Vector3(0, 0, -1))
  const hit = new Vector3()
  for (const [top, part] of [
    ['apex', 'Windbreaker'],
    ['varsity', 'Varsity'],
    ['hood', 'Hood'],
    ['gilet', 'Gilet'],
    ['dinner', 'Dinner'],
  ]) {
    for (const [kind, body] of [
      ['raccoon', { form: 'power', amount: 1 }],
      ['cat', { power: 0, lean: 1, agile: 0, endurance: 1 }],
    ]) {
      const m = makeToy(
        null,
        {
          asset: top === 'dinner' ? { ...asset, parts: [formal] } : asset,
          kind,
          gear: ['loft', top, 'loose', 'runner', 'bands', 'pack'],
          body,
        },
        { render: (scene) => scene.updateMatrixWorld(true) },
      )
      const node = (name) => m.scene.getObjectByName(name)
      const garment = node(part)
      const fingers = node('Body').children.find((mesh) => mesh.material.name === 'Coal')
      const pos = fingers.geometry.attributes.position
      // Include the first frames of two releases. The fingers must
      // slide beneath the fabric until they clear the pocket edge.
      for (const [clip, sec] of [
        ['idle', 0.2],
        ['idle', 3.8],
        ['idle', 5.45],
        ['jump', 0.072],
        ['hello', 0.05],
      ]) {
        m.pose(sec, clip, sec, sec)
        const chest = node('Chest').matrixWorld.clone().invert()
        const inChest = (mesh, i) =>
          mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld).applyMatrix4(chest)
        // Sample a vertex on the tip of each of the three curled digits.
        const tips = []
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          if (pos.getY(i) < 1.186 && !tips.some((tip) => Math.abs(x - tip.x) < 0.03))
            tips.push({ x, p: inChest(fingers, i), cover: -Infinity, liner: -Infinity })
        }
        assert.equal(tips.length, 6)
        for (const mesh of garment.children) {
          const { attributes, index, morphAttributes } = mesh.geometry
          const vertices = Array.from({ length: attributes.position.count }, (_, i) => inChest(mesh, i))
          for (let j = 0; j < index.count; j += 3) {
            const ids = [index.getX(j), index.getX(j + 1), index.getX(j + 2)]
            const [a, b, c] = ids.map((i) => vertices[i])
            if (Math.min(a.y, b.y, c.y) > 0.41 || Math.max(a.z, b.z, c.z) < 0.1) continue
            const key = mesh.morphTargetDictionary[a.x < 0 ? 'PocketL' : 'PocketR']
            const layer = ids.some((i) => morphAttributes.position[key].getZ(i) > 0.001)
              ? 'cover'
              : 'liner'
            if (layer === 'liner' && !['Shell', 'Fold', 'Barathea'].includes(mesh.material.name))
              continue
            for (const tip of tips) {
              ray.origin.set(tip.p.x, tip.p.y, 1)
              if (ray.intersectTriangle(a, b, c, false, hit)) tip[layer] = Math.max(tip[layer], hit.z)
            }
          }
        }
        for (const { p, cover, liner } of tips) {
          assert.ok(
            cover > p.z && p.z > liner && liner > 0,
            [kind, top, clip, sec, p.x, p.y, p.z, cover, liner].join(' '),
          )
        }
      }
      m.dispose()
    }
  }
})

test('The welt and digits release on the active side, then recover together', async (t) => {
  stubShadowCanvas(t)
  const asset = await sourceAsset()
  const m = makeToy(
    null,
    { asset, kind: 'raccoon', gear: ['loft', 'varsity'] },
    { render: (scene) => scene.updateMatrixWorld(true) },
  )
  t.after(() => m.dispose())
  for (const [clip, sec, left, right] of [
    ['idle', 0, 1, 1],
    ['Nod', 0.86, 1, 0],
    ['run', 1.25, 0, 0],
    ['hello', 0.91, 1, 0],
    ['jump', 0.84, 0, 0],
    ['Scout', 1.22, 1, 1],
  ]) {
    m.pose(sec, clip, sec)
    for (const panel of ['Body', 'Varsity']) {
      assert.equal(value(m, panel, 'PocketL'), left)
      assert.equal(value(m, panel, 'PocketR'), right)
    }
  }
})

test('Changing the hat, shell and shoe colors in place preserves the pose and other materials', async (t) => {
  stubShadowCanvas(t)
  const asset = await sourceAsset()
  const { streetLook, mix } = await import('../client/src/closet.js')
  const toy = makeToy(
    null,
    { asset, kind: 'raccoon', gear: streetLook },
    {
      render(scene) {
        scene.updateMatrixWorld(true)
      },
    },
  )
  t.after(() => toy.dispose())
  const node = (name) => toy.scene.getObjectByName(name)
  const slot = (part, fabric) => node(part).children.find((o) => o.material.name === fabric).material
  const body = slot('Windbreaker', 'Shell')
  const peak = slot('Peak', 'Shell')
  const sole = slot('Runners', 'Sole')
  const start = [body, peak, sole].map((s) => s.color.getHexString())
  toy.pose(1.59, 'run', 0.75)
  const paw = node('PawR').matrixWorld.clone()
  const iris = slot('Head', 'Iris')
  const mask = slot('Head', 'Cocoa')
  const original = [iris, mask].map((m) => m.color.getHexString())
  toy.recolor(streetLook, { coat: 'frost', eyes: 'leaf', pattern: 'blaze', mark: 'scar' })
  assert.equal(iris.color.getHexString(), '34aa87')
  assert.equal(mask.color.getHexString(), '465470')
  assert.deepEqual(
    [body, peak, sole].map((s) => s.color.getHexString()),
    start,
  )
  toy.recolor(mix(streetLook, ['apex_alpine', 'peak_alpine', 'gum']))
  assert.deepEqual(
    [iris, mask].map((m) => m.color.getHexString()),
    original,
  )
  assert.notEqual(body.color.getHexString(), start[0])
  assert.notEqual(peak.color.getHexString(), start[1])
  assert.notEqual(sole.color.getHexString(), start[2])
  toy.recolor(mix(streetLook, ['apex_alpine']))
  assert.equal(peak.color.getHexString(), start[1])
  assert.equal(sole.color.getHexString(), start[2])
  assert.equal(body.color.getHexString(), '186763')
  toy.recolor(streetLook)
  assert.deepEqual(
    [body, peak, sole].map((s) => s.color.getHexString()),
    start,
  )
  assert.deepEqual(node('PawR').matrixWorld, paw)
  assert.equal(slot('Windbreaker', 'Shell'), body)
})
