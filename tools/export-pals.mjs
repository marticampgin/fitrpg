// Open the resulting GLB in Blender to inspect the articulated parts in a
// frozen pose. Gameplay motion and the screen-space ink pass stay in Three.
import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const target = process.argv[2]
if (!target) throw new Error('Provide an output .glb path')
const browser = await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  const base = process.env.PEPSTEP_URL || 'http://127.0.0.1:5173'
  await p.route('**/studio.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await p.goto(base + '/studio.html')
  const path =
    '/@fs/' + resolve('node_modules/three/examples/jsm/exporters/GLTFExporter.js').replaceAll('\\', '/')
  const bundle = await p.evaluate(async (path) => {
    const { makeToy } = await import('/src/toy.js')
    const { collections, trainingKits } = await import('/src/closet.js')
    const { GLTFExporter } = await import(path)
    const keep = []
    for (const [i, [kind, form]] of [
      ['raccoon', 'balanced'],
      ['cat', 'power'],
      ['raccoon', 'slim'],
      ['cat', 'agile'],
    ].entries()) {
      const [label, gear] = i ? trainingKits[i - 1] : collections[5]
      const rig = makeToy(
        null,
        { kind, body: { form, amount: 1 }, gear, finish: 'lowpoly' },
        {
          render(scene) {
            const root = scene.children.find((n) => n.isGroup)
            root.position.x = (i - 1.5) * 3.02
            root.name = kind + ' • ' + label
            root.traverse((node) => {
              if (node.isMesh && !Array.isArray(node.material)) {
                node.material.name = 'Swatch ' + node.material.color.getHexString()
              }
            })
            keep.push(root)
          },
        },
      )
      rig.pose(1.59)
    }
    const data = await new GLTFExporter().parseAsync(keep, {
      binary: true,
      onlyVisible: true,
      trs: true,
    })
    const reader = new FileReader()
    return new Promise((ok, fail) => {
      reader.onload = () => ok(reader.result.split(',')[1])
      reader.onerror = fail
      reader.readAsDataURL(new Blob([data]))
    })
  }, path)
  await writeFile(target, Buffer.from(bundle, 'base64'))
  console.log('Saved', target)
} finally {
  await browser.close()
}
