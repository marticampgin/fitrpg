import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import sharp from 'sharp'
import { roomIds } from '../client/src/places.js'

const browser = await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  await p.route('**/scenes.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await p.goto((process.env.PEPSTEP_URL || 'http://127.0.0.1:5173') + '/scenes.html')
  await fs.mkdir('client/public/pals', { recursive: true })
  for (const id of roomIds) {
    const pic = await p.evaluate(async (id) => {
      const { makeRoom } = await import('/src/world.js')
      const canvas = document.createElement('canvas')
      const room = makeRoom(canvas, id, 5)
      room.resize(756, 632)
      room.draw(1.59)
      const png = canvas.toDataURL()
      room.dispose()
      return png
    }, id)
    const raw = Buffer.from(pic.split(',')[1], 'base64')
    if (process.argv[2]) await fs.writeFile(process.argv[2] + '/' + id + '.png', raw)
    await sharp(raw)
      .resize(364)
      .webp({ quality: 90 })
      .toFile('client/public/pals/' + id + '.webp')
  }
} finally {
  await browser.close()
}
