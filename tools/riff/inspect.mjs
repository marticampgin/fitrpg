// Run with the local Vite server. The optional fourth argument points to
// uncommitted .glb exports, letting artists fit a design before publishing it.
import { chromium, webkit } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const [
  kind = 'fox',
  ids = 'dinner,pleats,oxford',
  file = 'data/fitting.png',
  dir = 'client/public/models',
  action = 'idle',
  frame = 'all',
  form = 'balanced',
] = process.argv.slice(2)
const browser = process.env.WEBKIT
  ? await webkit.launch()
  : await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  const base = process.env.PEPSTEP_URL || 'http://127.0.0.1:5173'
  const exports = new Set(await fs.readdir(dir))
  p.on('pageerror', (err) => console.error(err))
  await p.route('**/models/*.glb', async (r) => {
    const name = path.basename(new URL(r.request().url()).pathname)
    const source = exports.has(name) ? dir : 'client/public/models'
    await r.fulfill({ contentType: 'model/gltf-binary', path: path.resolve(source, name) })
  })
  await p.route('**/fitting.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await p.goto(base + '/fitting.html')
  const result = await p.evaluate(
    async ({ kind, gear, frame, action, form }) => {
      const { makeToy } = await import('/src/toy.js')
      const { loadRiff } = await import('/src/skins.js')
      const { durations } = await import('/src/pal-motion.js')
      const asset = await loadRiff(kind, gear)
      const c = document.createElement('canvas')
      c.width = c.height = 864
      const m = makeToy(c, { kind, asset, gear, finish: 'lowpoly', body: { form, amount: 1 } })
      const sheet = document.createElement('canvas')
      sheet.width = 1440
      sheet.height = 960
      const g = sheet.getContext('2d')
      const points = [0, 0.47, 1.56, -0.63, 2.38, 3.1416]
      for (const [i, yaw] of points.entries()) {
        const x = (i % 3) * 480,
          y = i < 3 ? 0 : 480
        const bg = g.createRadialGradient(x + 240, y + 240, 23, x + 240, y + 240, 345)
        bg.addColorStop(0, ['#ce9378', '#769d97', '#ad8099'][i % 3])
        bg.addColorStop(1, ['#452732', '#273345', '#3d2533'][i % 3])
        g.fillStyle = bg
        g.fillRect(x, y, 480, 480)
        const sec = (durations[action] || 3) * [0.34, 0.49, 0.59, 0.22, 0.71, 0.91][i]
        if (frame !== 'all') {
          const [h, zoom] = { head: [2.78, 1.98], torso: [1.78, 1.96], legs: [0.775, 1.89] }[frame]
          m.camera.position.set(0, h + 0.38, 9)
          m.camera.lookAt(0, h, 0)
          m.camera.zoom = zoom
          m.camera.updateProjectionMatrix()
        }
        m.pose(1.59 + sec, action, sec, yaw)
        g.drawImage(c, x, y, 480, 480)
      }
      m.dispose()
      return sheet.toDataURL().split(',')[1]
    },
    { kind, gear: ['loft', ...ids.split(',').filter(Boolean)], frame, action, form },
  )
  await fs.mkdir(path.dirname(file), { recursive: true })
  await sharp(Buffer.from(result, 'base64')).toFile(file)
  console.log(path.resolve(file))
} finally {
  await browser.close()
}
