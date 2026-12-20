import { loadRiff } from './riff.js'
import { durations, playback, sampleMotion } from './pal-motion.js'
import { pixelGrid } from './ink.js'
import { makeToy } from './toy.js'
import { drawFlat } from './flat.js'
import { collections } from './closet.js'
import { WebGLRenderer } from 'three'

const early = new URLSearchParams(location.search).has('early')
if (!early) {
  const views = []
  let yaw = 0.253,
    pan,
    action = null,
    form = 'balanced',
    wings = false,
    index = 9,
    compare = 'Outfits',
    species = 'Raccoon',
    zoom = false,
    asset,
    clock = 1.59,
    previous = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduce.matches
  const box = document.createElement('header')
  box.innerHTML =
    '<h1>Riff / Motion studio</h1><p>Drag to turn all views · Tap to jump · Scrub to inspect the joints</p>'
  document.body.append(box)
  for (const [id, title] of [
    ['lowpoly', 'Street 3D'],
    ['pixel', 'Pixel arcade'],
    ['ink', 'Comic ink'],
  ]) {
    const section = document.createElement('section')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = id === 'pixel' ? pixelGrid(true) : 720
    canvas.id = id
    const caption = document.createElement('span')
    caption.textContent = title
    section.append(caption, canvas)
    document.body.append(section)
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
    views.push({ renderer, canvas, caption, title })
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
    if (!asset) return
    for (const [i, v] of views.entries()) {
      v.toy?.dispose()
      const [label, gear] =
        collections[
          compare === 'Outfits'
            ? i === 0
              ? index
              : [9, 10, 11].filter((n) => n !== index)[i - 1]
            : index
        ]
      const finish = compare === 'Finishes' ? v.canvas.id : 'lowpoly'
      v.caption.textContent =
        compare === 'Finishes' ? v.title : compare === 'Angles' ? ['Hero', 'Profile', 'Back'][i] : label
      const size = finish === 'pixel' ? pixelGrid(true) : 720
      v.renderer.setSize(size, size, false)
      v.canvas.style.imageRendering = finish === 'pixel' ? 'pixelated' : 'auto'
      v.toy = makeToy(
        v.canvas,
        {
          asset,
          kind: species === 'Raccoon' ? 'raccoon' : 'cat',
          gear: wings ? [...gear, 'wings'] : gear,
          finish,
          body: { form, amount: 1 },
        },
        v.renderer,
      )
      if (zoom) {
        const { camera } = v.toy
        camera.zoom = 1.9
        camera.translateY(1.02)
        camera.updateProjectionMatrix()
      }
    }
  }
  let sample = playback()
  function play(kind) {
    action = { kind, at: clock * 1000 }
    if (paused) seek(0.4)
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
  const bar = document.createElement('div')
  bar.className = 'transport'
  const toggle = document.createElement('button')
  toggle.textContent = paused ? 'Play' : 'Pause'
  function pause(state) {
    paused = state
    toggle.textContent = paused ? 'Play' : 'Pause'
  }
  toggle.onclick = () => pause(!paused)
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1'
  slider.step = '0.001'
  slider.setAttribute('aria-label', 'Motion timeline')
  const time = document.createElement('output')
  function seek(t) {
    pause(true)
    sample = playback()
    const sec = t * (durations[action?.kind] || 4)
    if (action) action.at = 1590
    clock = 1.59 + sec
  }
  slider.oninput = () => seek(+slider.value)
  const looks = document.createElement('select')
  looks.setAttribute('aria-label', 'Outfit')
  for (const [i, [name]] of collections.entries()) looks.add(new Option(name, i))
  looks.value = index
  looks.onchange = () => {
    index = +looks.value
    rebuild()
  }
  bar.append(toggle, slider, time, looks)
  tools.append(bar)
  const kinds = controls(
    ['Raccoon', 'Cat'],
    (name, b) => {
      kinds.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      species = name
      rebuild()
    },
    tools,
  )
  kinds.firstChild.setAttribute('aria-pressed', 'true')
  const modes = controls(
    ['Outfits', 'Angles', 'Finishes'],
    (name, b) => {
      modes.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      compare = name
      rebuild()
    },
    tools,
  )
  modes.firstChild.setAttribute('aria-pressed', 'true')
  controls(
    ['Front', 'Side', 'Back', 'Face'],
    (name, b) => {
      if (name === 'Face') {
        zoom = !zoom
        b.setAttribute('aria-pressed', String(zoom))
        rebuild()
      } else yaw = { Front: 0, Side: Math.PI / 2, Back: Math.PI }[name]
    },
    tools,
  )
  controls(
    ['idle', ...Object.keys(durations)],
    (kind) => {
      if (kind === 'idle') action = null
      else play(kind)
    },
    tools,
  )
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
  function tick(t) {
    if (previous && !paused) clock += Math.min(0.08, (t - previous) / 1000)
    previous = t
    const mode = action?.kind || 'idle'
    const duration = durations[mode] || 4
    const sec = action ? Math.max(0, clock - action.at / 1000) : (clock - 1.59) % duration
    const frame = paused ? sampleMotion(mode, sec, duration) : sample(action, clock * 1000)
    for (const [i, v] of views.entries()) {
      const angle = yaw + (compare === 'Angles' ? (i * Math.PI) / 2 : 0)
      v.toy.pose(clock, mode, sec, angle, duration, frame)
    }
    slider.value = sec / duration
    time.value = mode + ' · ' + sec.toFixed(2) + ' s'
    if (action && !paused && sec >= duration) action = null
    requestAnimationFrame(tick)
  }
  loadRiff()
    .then((result) => {
      asset = result
      rebuild()
      requestAnimationFrame(tick)
    })
    .catch((err) => {
      box.querySelector('p').textContent = 'Riff could not load. ' + err.message
    })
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
