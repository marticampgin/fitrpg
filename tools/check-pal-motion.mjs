// Run alongside npm run dev. The empty page uses the same Vite modules
// as the app without a second animation loop or a dependency on demo data.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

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
    async ({ street, cat, wardrobe, pieces, selected, costumes, showcase, only }) => {
      const { makeToy } = await import('/src/toy.js')
      const {
        starter,
        streetLook,
        trainingKits,
        specialties,
        featuredLooks,
        costumeLooks,
        outfitMove,
        mix,
        designs,
        buildFor,
      } = await import('/src/closet.js')
      const { loadRiff } = await import('/src/skins.js')
      const { durations, sampleMotion } = await import('/src/pal-motion.js')
      const { personality, runway } = await import('/src/identity.js')
      const { lengths } = await import('/src/choreography.js')
      const { collectionsByLabel } = await import('/src/fashion.js')
      const { pixelGrid } = await import('/src/ink.js')
      const c = document.createElement('canvas'),
        N = pixelGrid(true)
      c.width = c.height = N
      const pixels = new Uint8Array(N * N * 4),
        covered = new Uint8Array(N * N),
        queue = new Int32Array(N * N)
      const stats = { frames: 0, edge: [], detached: [], errors: [], small: [] }
      // Capture the exact readback that triggered the check. A later render
      // of the same pose may miss a transient GPU or attachment issue.
      const evidence = {}
      function record(issue, id) {
        stats[issue].push(id)
        if (evidence[issue]) return
        const shot = document.createElement('canvas')
        shot.width = shot.height = N
        const ctx = shot.getContext('2d')
        const frame = ctx.createImageData(N, N)
        for (let y = 0; y < N; y++) {
          const row = (N - 1 - y) * N * 4
          frame.data.set(pixels.subarray(row, row + N * 4), y * N * 4)
        }
        ctx.putImageData(frame, 0, 0)
        evidence[issue] = shot.toDataURL().split(',')[1]
      }
      // Use the shop's design list so the scan grows with the wardrobe.
      const [court, trail, campus] = featuredLooks.map(([, ids]) => ids)
      const cuts = designs.filter((g) => g.section === 1 || g.section === 2)
      const profiles = [
        [0, 0, 0],
        [365, 0, 0],
        [3, 365, 7],
        [30, 15, 365],
        [180, 120, 90],
      ]
      const cases = showcase
        ? [
            ...collectionsByLabel.map(([, gear], i) => [profiles[i % profiles.length], gear]),
            [profiles[3], mix(campus, ['aloha', 'circuits', 'chrono', 'sunveil', 'slides', 'optics'])],
            [
              profiles[4],
              mix(trail, ['agent', 'hakama', 'stompers', 'bands', 'chains', 'aviators', 'pitlid']),
            ],
          ]
        : costumes
          ? [
              ...costumeLooks.map(([, gear], i) => [profiles[i], gear]),
              [profiles[3], mix(campus, ['knight', 'moonboots', 'phones', 'jetpack'])],
              [profiles[4], mix(trail, ['dinner', 'guards', 'bands', 'oxford', 'shades'])],
              [profiles[1], mix(streetLook, ['spacesuit', 'pleats', 'sabatons', 'crown', 'wings'])],
            ]
          : pieces
            ? cuts.map(({ id }, i) => [
                profiles[(i + (cat ? 2 : 0)) % profiles.length],
                mix([streetLook, trail, court, campus][i % 4], [id]),
              ])
            : wardrobe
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
                    ['power', [...trainingKits[0][1], 'wings'], 'cat'],
                    ['slim', trainingKits[1][1], 'raccoon'],
                    ['agile', trainingKits[2][1], 'cat'],
                    [
                      'balanced',
                      mix(starter, ['knit', 'cargo', 'gum', 'hood', 'phones', 'wings']),
                      'raccoon',
                    ],
                    ['slim', mix(starter, ['denim', 'gum', 'hood']), 'cat'],
                  ]
      const samples = pieces || costumes || showcase ? 20 : 90
      for (const [form, gear, kind = selected || (cat ? 'cat' : 'raccoon')] of cases) {
        const m = makeToy(c, {
          kind,
          asset: street ? await loadRiff(kind, gear) : null,
          finish: street ? 'lowpoly' : 'pixel',
          body: Array.isArray(form) ? buildFor('auto', form) : { form, amount: 1 },
          gear,
        })
        const halo = gear.includes('halo') ? m.scene.getObjectByName('Halo') : null
        const joints = []
        if (street)
          m.scene.traverse((n) => {
            if (n.isBone) joints.push(n)
          })
        const gl = c.getContext('webgl2')
        for (const [mode, d] of Object.entries(durations)) {
          if (only && !only.includes(mode)) continue
          const special = outfitMove(gear)?.key
          if (['oath', 'tie', 'bound', ...runway.map((m) => m.key)].includes(mode) && special !== mode)
            continue
          if (showcase) {
            if (
              ![
                'jump',
                'run',
                'stretch',
                'flex',
                'rest',
                'sit',
                'bounce',
                'pull',
                'muscle',
                'box',
                'invert',
                'record',
                ...specialties.map((s) => s.key),
                personality(kind).key,
                special,
              ].includes(mode)
            )
              continue
          } else if (lengths[mode] && mode !== special && !only?.includes(mode)) continue
          if (!street && ['Nod', 'Scout', 'Sidebeat', 'nuzzle'].includes(mode)) continue
          for (let i = 0; i < samples; i++) {
            const sec = (d * i) / samples
            const yaw = 0.166 + (Math.PI * 2 * (i % 23)) / (pieces ? samples : 23)
            const practice = Array.isArray(form) ? Math.max(...form) / (Math.max(...form) + 24) : 0
            m.pose(1.59 + sec, mode, sec, yaw, d, sampleMotion(mode, sec, d, 0, practice))
            if (joints.some((n) => n.matrixWorld.elements.some((e) => !Number.isFinite(e))))
              throw Error('Invalid bone pose in ' + kind + ' ' + mode)
            gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
            const id = [kind, form, gear.join('+'), mode, +sec.toFixed(3), +yaw.toFixed(2)]
            if (gl.getError() !== 0) record('errors', id)
            let edge = 0,
              total = 0
            for (let q = 0; q < covered.length; q++) {
              covered[q] = pixels[q * 4 + 3] > 245 ? 1 : 0
              if (covered[q]) {
                total++
                if (q < N || q >= N * (N - 1) || q % N === 0 || q % N === N - 1) edge++
              }
            }
            if (edge) record('edge', id)
            if (total < 4500) record('small', id)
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
            // Only the halo is allowed to hover above the head. All other
            // accessories must stay connected, including during a spin.
            if (sizes.length > 1) {
              // Check the actual projected torus, even when the head is low
              // in a resting pose. A generic height cutoff could hide other gaps.
              const stray = sizes.slice(1)
              if (halo?.visible) {
                const pos = halo.geometry.attributes.position
                const v = halo.position.clone()
                for (let k = 0; k < pos.count; k++) {
                  v.fromBufferAttribute(pos, k).applyMatrix4(halo.matrixWorld).project(m.camera)
                  const i = stray.findIndex(
                    ([, x, y]) => Math.hypot(((v.x + 1) * N) / 2 - x, ((v.y + 1) * N) / 2 - y) < 8,
                  )
                  if (i >= 0) {
                    stray.splice(i, 1)
                    break
                  }
                }
              }
              // The ball leaves the hand on purpose. The feet of the
              // parallel bars extend before the paws make contact.
              const props = ['Basketball', 'Training rails', 'Ottoman']
              for (const name of props) {
                if (!stray.length) break
                const object = m.scene.getObjectByName(name)
                if (!object?.visible) continue
                const v = object.position.clone()
                object.traverseVisible((node) => {
                  if (!node.isMesh) return
                  const pos = node.geometry.attributes.position
                  for (let k = 0; k < pos.count && stray.length; k++) {
                    v.fromBufferAttribute(pos, k).applyMatrix4(node.matrixWorld).project(m.camera)
                    const i = stray.findIndex(
                      ([, x, y]) => Math.hypot(((v.x + 1) * N) / 2 - x, ((v.y + 1) * N) / 2 - y) < 5,
                    )
                    if (i >= 0) stray.splice(i, 1)
                  }
                })
              }
              if (stray.length) record('detached', [...id, stray])
            }
            stats.frames++
          }
        }
        m.dispose()
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      }
      return { ...stats, evidence }
    },
    {
      street: process.argv.some(
        (arg) =>
          arg.startsWith('--kind=') ||
          ['--street', '--cat', '--wardrobe', '--pieces', '--costumes', '--showcase'].includes(arg),
      ),
      selected: process.argv.find((arg) => arg.startsWith('--kind='))?.slice(7),
      only: process.argv
        .find((arg) => arg.startsWith('--only='))
        ?.slice(7)
        .split(','),
      showcase: process.argv.includes('--showcase'),
      costumes: process.argv.includes('--costumes'),
      pieces: process.argv.includes('--pieces'),
      wardrobe: process.argv.includes('--wardrobe'),
      cat: process.argv.includes('--cat'),
    },
  )
  const { frames, evidence, ...issues } = result
  console.log('Scanned', frames, 'frames')
  for (const [name, failures] of Object.entries(issues)) {
    if (!failures.length) continue
    const [kind, , , mode] = failures[0]
    const file = `test-results/pal-motion/${browser.browserType().name()}-${kind}-${mode}-${name}.png`
    await mkdir('test-results/pal-motion', { recursive: true })
    await writeFile(file, Buffer.from(evidence[name], 'base64'))
    console.log(name, failures.length, JSON.stringify(failures.slice(0, 3)), file)
  }
  assert.deepEqual(errors, [])
  for (const [name, failures] of Object.entries(issues))
    assert.equal(failures.length, 0, name + ' ' + JSON.stringify(failures.slice(0, 6)))
} finally {
  await browser.close()
}
