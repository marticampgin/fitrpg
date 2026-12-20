// Run alongside npm run dev. Render item details and full portraits from the game models.
import { chromium } from 'playwright'
import { skinByDesign } from '../client/src/characters.js'
import { designOf } from '../client/src/palette.js'
import { species, good } from '../client/src/closet.js'
import fs from 'node:fs/promises'
import sharp from 'sharp'
const browser = await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  const base = process.env.PEPSTEP_URL || 'http://127.0.0.1:5173'
  await p.route('**/thumbnails.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await p.goto(base + '/thumbnails.html')
  await fs.mkdir('client/public/pals', { recursive: true })
  const snaps = await p.evaluate(async (filter) => {
    const { makeToy } = await import('/src/toy.js')
    const { species, streetLook, goods, mix, collections, costumeLooks } =
      await import('/src/closet.js')
    const { designOf } = await import('/src/palette.js')
    const { collectionsByLabel } = await import('/src/fashion.js')
    const { loadRiff } = await import('/src/skins.js')
    const { extensions, skinByDesign } = await import('/src/characters.js')
    const costumes = Object.assign({}, ...Object.values(extensions))
    const portraits = {
      fox: ['dinner', 'pleats', 'oxford'],
      wolf: ['hood', 'loose', 'hikers'],
      dog: ['varsity', 'wide', 'courts'],
      shark: ['jersey_night', 'shorts', 'courts'],
      turtle: ['gilet', 'wide', 'hikers'],
      monkey: ['apex_alpine', 'shorts_night', 'runner'],
    }
    const details = {
      shirt: [
        'Windbreaker',
        'Shirt',
        'Hood',
        'Sleeves',
        'Jersey',
        'Gilet',
        'Thermal',
        'Varsity',
        'VarsityArms',
      ],
      pants: ['Cargos', 'Pockets', 'Shorts', 'Wide', 'Taper'],
      feet: ['Runners', 'Courts', 'Hikers'],
      wrists: ['Sweatbands'],
      ride: ['deck'],
    }
    const c = document.createElement('canvas')
    c.width = c.height = 704
    const pics = {}
    const groups = [
      ...Object.keys(species).map((kind) => [kind, kind, portraits[kind] || streetLook]),
      ...goods
        .filter((g) => g.section < 3)
        .map((g) => [
          g.id,
          'raccoon',
          mix(streetLook, g.slot === 'wrists' ? ['jersey', g.id] : [g.id]),
        ]),
      ...collections.map(([, gear], i) => [
        'set' + i,
        ['wolf', 'cat', 'dog', 'shark', 'fox', 'turtle', 'raccoon', 'monkey'][
          collectionsByLabel.indexOf(collections[i])
        ] ||
          ['fox', 'wolf', 'shark'][costumeLooks.indexOf(collections[i])] ||
          ([1, 3, 5, 8, 11, 14].includes(i) ? 'cat' : 'raccoon'),
        gear,
      ]),
    ]
    for (const [id, kind, gear] of groups) {
      const design = designOf(id)
      if (filter.length && !filter.includes(id) && !filter.includes(skinByDesign.get(design))) continue
      const slot = goods.find((g) => g.id === id)?.slot
      const targets =
        costumes[design] ||
        (design === 'pack' ? ['Daypack'] : design === 'wings' ? ['Flight'] : details[slot])
      const m = makeToy(c, {
        kind,
        asset: await loadRiff(kind, gear),
        gear: ['eyes', 'ears', 'halo'].includes(slot)
          ? gear.filter((id) => designOf(id) !== 'peak')
          : gear,
        finish: 'lowpoly',
      })
      const yaw =
        slot === 'feet'
          ? 1.59
          : slot === 'wrists'
            ? 1.23
            : ['pack', 'jetpack', 'sunveil'].includes(design)
              ? 2.96
              : 0.166
      if (['hat', 'ears', 'eyes', 'halo'].includes(slot))
        m.scene.getObjectByName('Plume').visible = false
      m.pose(1.59, 'idle', 0, yaw)
      if (targets) {
        const { scene, camera } = m
        scene.updateMatrixWorld(true)
        const point = camera.position.clone()
        const min = point.clone().setScalar(Infinity),
          max = point.clone().setScalar(-Infinity)
        scene.traverseVisible((node) => {
          if (!node.isMesh) return
          let visible = false
          for (let part = node; part; part = part.parent) {
            if (['head', 'forearm', 'neck'].includes(part.name)) break
            if (targets.includes(part.name)) {
              visible = true
              break
            }
          }
          // Sleeveless tops and shorts include exposed fur in the game.
          if (!visible || node.material.name === 'Cocoa') {
            node.layers.disableAll()
            return
          }
          // Display a single shoe and keep the integrated legs and
          // sock liners out of the flat-lay. Never edit shared asset geometry.
          const v = node.geometry.attributes.position
          const oneSide = slot === 'feet' || slot === 'wrists'
          const hem = { boardshorts: 0.86, shorts: 0.96, loose: 0.5, wide: 0.455, denim: 0.46 }[design]
          const keep = (i) => (!oneSide || v.getX(i) < 0) && (!hem || v.getY(i) >= hem)
          if (oneSide || hem) {
            const index = node.geometry.index.array
            const selected = []
            for (let i = 0; i < index.length; i += 3) {
              if (keep(index[i]) && keep(index[i + 1]) && keep(index[i + 2]))
                selected.push(index[i], index[i + 1], index[i + 2])
            }
            if (!selected.length) {
              node.layers.disableAll()
              return
            }
            node.geometry = node.geometry.clone()
            node.geometry.setIndex(selected)
          }
          for (let i = 0; i < v.count; i++) {
            if (!keep(i)) continue
            node
              .getVertexPosition(i, point)
              .applyMatrix4(node.matrixWorld)
              .applyMatrix4(camera.matrixWorldInverse)
            min.min(point)
            max.max(point)
          }
        })
        const extent = max.clone().sub(min)
        const center = min.clone().lerp(max, 0.5)
        camera.translateX(center.x)
        camera.translateY(center.y)
        camera.zoom = 3.64 / Math.max(extent.x, extent.y)
        camera.updateProjectionMatrix()
        m.pose(1.59, 'idle', 0, yaw)
      }
      pics[id] = c.toDataURL()
      m.dispose()
      const gl = c.getContext('webgl2')
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    }
    return pics
  }, process.argv.slice(2))
  for (const [name, img] of Object.entries(snaps)) {
    const raw = Buffer.from(img.split(',')[1], 'base64')

    const crop =
      !skinByDesign.has(designOf(name)) &&
      {
        hat: [158, 10, 388],
        ears: [158, 10, 388],
        eyes: [158, 10, 388],
        halo: [158, 10, 388],
      }[good(name)?.slot]
    const pic = sharp(raw)
    if (crop) {
      const [left, top, width] = crop
      pic.extract({ left, top, width, height: width })
    }
    await pic
      .resize(Object.hasOwn(species, name) ? 436 : 240)
      .webp({ quality: 91 })
      .toFile('client/public/pals/' + name + '.webp')
  }
  console.log('Rendered', Object.keys(snaps).length, 'portraits')
} finally {
  await browser.close()
}
