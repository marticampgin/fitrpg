// Run alongside npm run dev. The empty page uses the same Vite modules
// as the app without a second animation loop or a dependency on demo data.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'

const browser = process.argv.includes('--webkit')
  ? await webkit.launch()
  : await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  const base = process.env.PEPSTEP_URL || 'http://127.0.0.1:5173'
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await p.route('**/motion-probe.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Motion check</title>' }),
  )
  await p.goto(base + '/motion-probe.html')
  const result = await p.evaluate(
    async ({ street, cat, wardrobe }) => {
      const { makeToy } = await import('/src/toy.js')
      const { starter, streetLook, trainingKits, featuredLooks, mix } = await import('/src/closet.js')
      const asset = street ? await (await import('/src/riff.js')).loadRiff() : null
      const { durations } = await import('/src/pal-motion.js')
      const { pixelGrid } = await import('/src/ink.js')
      const c = document.createElement('canvas'),
        N = pixelGrid(true)
      c.width = c.height = N
      const pixels = new Uint8Array(N * N * 4),
        covered = new Uint8Array(N * N),
        queue = new Int32Array(N * N)
      const stats = { frames: 0, edge: [], detached: [], errors: [], small: [] }
      // Stick to outfits with one continuous silhouette. Floating cosmetics
      // such as the halo are intentionally excluded.
      const [court, trail, campus] = featuredLooks.map(([, ids]) => ids)
      for (const [form, gear, kind = cat ? 'cat' : 'raccoon'] of wardrobe
        ? [
            ['balanced', court],
            ['balanced', trail],
            ['balanced', campus],
            ['agile', mix(court, ['deck', 'pack', 'bucket', 'readers', 'wide'])],
            ['slim', mix(campus, ['hikers', 'shorts', 'bands', 'pack', 'peak'])],
            ['power', mix(trail, ['phones', 'readers', 'bands', 'courts', 'wide'])],
            ['power', mix(streetLook, ['pack', 'shorts', 'bands', 'hikers', 'readers'])],
            ['slim', mix(court, ['hood', 'bucket', 'pack', 'alpine'])],
            ['agile', mix(campus, ['wings', 'courts', 'bands', 'cobalt'])],
            ['balanced', mix(trail, ['turq', 'shades', 'shorts', 'bands'])],
          ]
        : street
          ? [
              ['balanced', streetLook],
              ['slim', ['loft', 'hood', 'peak', 'runner', 'loose', 'alpine']],
              ['power', [...streetLook, 'wings', 'shades', 'phones']],
              ['agile', [...starter, 'wings']],
              ['balanced', ['city', 'turq', 'denim', 'sneaks', 'phones', 'orchid']],
            ]
          : [
              ['balanced', starter],
              ['slim', []],
              ['power', [...starter, 'wings', 'shades', 'phones']],
              ['agile', ['deck', 'west', 'wings', 'track', 'sneaks']],
              ['power', [...trainingKits[0][1], 'wings'], 'tiger'],
              ['slim', trainingKits[1][1], 'wolf'],
              ['agile', trainingKits[2][1], 'cat'],
              ['balanced', mix(starter, ['knit', 'cargo', 'gum', 'hood', 'phones', 'wings']), 'wolf'],
              ['slim', mix(starter, ['denim', 'gum', 'hood']), 'cat'],
            ]) {
        const m = makeToy(c, {
          kind,
          asset,
          finish: street ? 'lowpoly' : 'pixel',
          body: { form, amount: 1 },
          gear,
        })
        const gl = c.getContext('webgl2')
        for (const [mode, d] of Object.entries(durations)) {
          if (!street && ['Nod', 'Scout', 'Sidebeat', 'nuzzle'].includes(mode)) continue
          for (let i = 0; i < 90; i++) {
            const sec = (d * i) / 90
            const yaw = 0.166 + (Math.PI * 2 * (i % 23)) / 23
            m.pose(1.59 + sec, mode, sec, yaw, d)
            gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
            const id = [kind, form, gear.join('+'), mode, +sec.toFixed(3), +yaw.toFixed(2)]
            if (gl.getError() !== 0) stats.errors.push(id)
            let edge = 0,
              total = 0
            for (let q = 0; q < covered.length; q++) {
              covered[q] = pixels[q * 4 + 3] > 245 ? 1 : 0
              if (covered[q]) {
                total++
                if (q < N || q >= N * (N - 1) || q % N === 0 || q % N === N - 1) edge++
              }
            }
            if (edge) stats.edge.push(id)
            if (total < 4500) stats.small.push(id)
            // Ignore the translucent shadow. Flood-fill eight neighbours so
            // even diagonal single-pixel connections count as touching.
            const sizes = []
            if (!edge)
              for (let q = 0; q < covered.length; q++) {
                if (!covered[q]) continue
                covered[q] = 0
                let size = 1
                queue[0] = q
                for (let j = 0; j < size; j++) {
                  const k = queue[j]
                  for (let dd = -N; dd <= N; dd += N)
                    for (let l = k + dd - 1; l <= k + dd + 1; l++)
                      if (covered[l]) {
                        queue[size++] = l
                        covered[l] = 0
                      }
                }
                if (size > 9) sizes.push([size, q % N, Math.floor(q / N)])
              }
            sizes.sort((a, b) => b[0] - a[0])
            if (sizes.length > 1) stats.detached.push([...id, sizes.slice(1)])
            stats.frames++
          }
        }
        m.dispose()
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      }
      return stats
    },
    {
      street: ['--street', '--cat', '--wardrobe'].some((arg) => process.argv.includes(arg)),
      wardrobe: process.argv.includes('--wardrobe'),
      cat: process.argv.includes('--cat'),
    },
  )
  const { frames, ...issues } = result
  console.log('Scanned', frames, 'frames')
  for (const [name, failures] of Object.entries(issues))
    if (failures.length) console.log(name, failures.length, JSON.stringify(failures.slice(0, 3)))
  assert.deepEqual(errors, [])
  for (const [name, failures] of Object.entries(issues))
    assert.equal(failures.length, 0, name + ' ' + JSON.stringify(failures.slice(0, 6)))
} finally {
  await browser.close()
}
