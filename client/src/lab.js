import { makeToy } from './toy.js'
import { drawFlat } from './flat.js'
import { starter } from './closet.js'
import { WebGLRenderer } from 'three'

const early = new URLSearchParams(location.search).has('early')
if (!early) {
  const views = []
  let yaw = 0.166,
    pan,
    mode = 'idle',
    start = 0,
    form = 'balanced',
    wings = false
  const box = document.createElement('header')
  box.innerHTML = '<h1>Riff / Motion studio</h1><p>Drag any model to turn all three. Tap to jump.</p>'
  document.body.append(box)
  for (const [id, title] of [
    ['pixel', 'Pixel arcade'],
    ['ink', 'Comic ink'],
    ['lowpoly', 'Low-poly 3D'],
  ]) {
    const section = document.createElement('section')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 720
    canvas.id = id
    section.append(title, canvas)
    document.body.append(section)
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    views.push({ renderer, canvas })
    canvas.onpointerdown = (e) => {
      pan = { x: e.clientX, yaw }
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (pan) yaw = pan.yaw + ((e.clientX - pan.x) * Math.PI * 2) / canvas.clientWidth
    }
    canvas.onpointercancel = () => {
      pan = null
    }
    canvas.onpointerup = (e) => {
      if (pan && Math.abs(e.clientX - pan.x) < 6) play('jump')
      pan = null
    }
  }
  function rebuild() {
    for (const v of views) {
      v.toy?.dispose()
      v.toy = makeToy(
        v.canvas,
        {
          kind: 'raccoon',
          gear: wings ? [...starter, 'wings'] : starter,
          finish: v.canvas.id,
          body: { form, amount: 1 },
        },
        v.renderer,
      )
    }
  }
  const actions = {
    hello: 2.08,
    jump: 2.55,
    spin: 2.48,
    run: 3.75,
    flex: 3.7,
    stretch: 4.15,
    rest: 5,
    eat: 2.38,
  }
  function play(next) {
    mode = next
    start = performance.now()
  }
  function controls(labels, choose, parent) {
    const block = document.createElement('div')
    for (const name of labels) {
      const b = document.createElement('button')
      b.textContent = name
      b.onclick = () => choose(name, b)
      block.append(b)
    }
    parent.append(block)
    return block
  }
  const tools = document.createElement('footer')
  document.body.append(tools)
  controls(Object.keys(actions), play, tools)
  const builds = controls(
    ['balanced', 'slim', 'power', 'agile'],
    (name, b) => {
      builds.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      form = name
      rebuild()
    },
    tools,
  )
  builds.firstChild.setAttribute('aria-pressed', 'true')
  controls(
    ['wings'],
    (_, b) => {
      wings = !wings
      b.setAttribute('aria-pressed', String(wings))
      rebuild()
    },
    tools,
  )
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let last = 0
  function tick(t) {
    if (t - last > 32 || pan) {
      last = t
      const duration = actions[mode] || 1,
        sec = (t - start) / 1000
      for (const v of views)
        v.toy.pose(
          reduce.matches ? 1 : t / 1000,
          sec > duration ? 'idle' : mode,
          reduce.matches ? 0.66 : Math.max(sec, 0),
          yaw,
          duration,
        )
    }
    requestAnimationFrame(tick)
  }
  rebuild()
  requestAnimationFrame(tick)
} else
  for (const [id, title] of [
    ['retro', 'Street arcade'],
    ['toy', 'Pocket athletes'],
    ['cafe', 'Sketch café'],
  ]) {
    const s = document.createElement('section')
    s.innerHTML =
      '<b>' +
      title +
      '</b><canvas id="' +
      id +
      '" width="480" height="480"></canvas><p>Tap to jump or drag to turn</p><button>Run</button><button>Jump</button><button>Rest</button><button>Hat</button>'
    document.body.append(s)
    const canvas = s.querySelector('canvas')
    let start = 0,
      mode = 'idle',
      yaw = 0,
      last,
      hat = true,
      toy,
      origin
    const setup = () => {
      if (id === 'toy') {
        toy?.dispose()
        toy = makeToy(canvas, { gear: [...(hat ? ['band'] : []), 'turq', 'sneaks'], kind: 'panda' })
      }
    }
    setup()
    canvas.onpointerdown = (e) => {
      origin = last = e.clientX
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = (e) => {
      if (last != null) {
        yaw += (e.clientX - last) * 0.016
        last = e.clientX
      }
    }
    canvas.onpointerup = (e) => {
      last = null
      if (Math.abs(e.clientX - origin) < 6) {
        mode = 'jump'
        start = performance.now()
      }
    }
    canvas.onpointercancel = () => (last = null)
    s.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (i === 3) {
            hat = !hat
            setup()
          } else {
            mode = ['run', 'jump', 'rest'][i]
            start = performance.now()
          }
        }),
    )
    function tick(t) {
      const sec = (t - start) / 1000
      if (sec > 3) mode = 'idle'
      if (toy) toy.pose(t / 1000, mode, sec, yaw)
      else drawFlat(canvas, { mode, t: t / 1000, yaw, hat, pixel: id === 'retro' })
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
