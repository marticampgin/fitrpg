// Run alongside npm run dev. Render item details and full portraits from the game models.
import { chromium } from 'playwright'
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
  const snaps = await p.evaluate(async () => {
    const { makeToy } = await import('/src/toy.js')
    const { species, streetLook, starter, goods, mix, collections } = await import('/src/closet.js')
    const asset = await (await import('/src/riff.js')).loadRiff()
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
      pants: ['Cargos', 'Pockets', 'Shorts', 'Wide'],
      feet: ['Runners', 'Courts', 'Hikers'],
      wrists: ['Sweatbands'],
    }
    const c = document.createElement('canvas')
    c.width = c.height = 704
    const pics = {}
    const groups = [
      ...Object.keys(species).map((kind) => [
        kind,
        kind,
        ['raccoon', 'cat'].includes(kind) ? streetLook : starter,
      ]),
      ...goods
        .filter((g) => g.section < 3)
        .map((g) => [
          g.id,
          'raccoon',
          mix(streetLook, g.slot === 'wrists' ? ['jersey', g.id] : [g.id]),
        ]),
      ...collections.map(([, gear], i) => [
        'set' + i,
        ['raccoon', 'frog', 'shark', 'ghost', 'pup', 'raccoon', 'tiger', 'wolf', 'cat'][i] || 'raccoon',
        gear,
      ]),
    ]
    for (const [id, kind, gear] of groups) {
      const slot = goods.find((g) => g.id === id)?.slot
      const targets = id === 'pack' ? ['Daypack'] : details[slot]
      const m = makeToy(c, {
        kind,
        asset,
        gear: targets ? gear.filter((id) => id !== 'deck') : gear,
        finish: ['raccoon', 'cat'].includes(kind) ? 'lowpoly' : 'pixel',
      })
      const yaw =
        slot === 'feet'
          ? 1.45
          : slot === 'wrists'
            ? 1.23
            : id === 'wings' || id === 'pack'
              ? 2.96
              : 0.166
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
          const v = node.geometry.attributes.position
          for (let i = 0; i < v.count; i++) {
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
  })
  for (const [name, img] of Object.entries(snaps)) {
    const raw = Buffer.from(img.split(',')[1], 'base64')

    const crop = {
      hat: [172, 21, 316],
      ears: [172, 21, 316],
      eyes: [172, 21, 316],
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
