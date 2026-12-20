import { loadRiff } from './riff.js'
import { durations, playback, sampleMotion } from './pal-motion.js'
import { pixelGrid } from './ink.js'
import { makeToy } from './toy.js'
import { drawFlat } from './flat.js'
import { collections, featuredLooks, mix } from './closet.js'
import { WebGLRenderer } from 'three'

const early = new URLSearchParams(location.search).has('early')
if (!early) {
  const views = []
  let yaw = 0.253,
    pan,
    action = null,
    form = 'balanced',
    wings = false,
    index = collections.indexOf(featuredLooks[0]),
    compare = 'Outfits',
    species = 'Raccoon',
    framing = 'Full',
    speed = 1,
    dirty = true,
    asset,
    clock = 1.59,
    previous = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduce.matches
  const box = document.createElement('header')
  box.innerHTML =
    '<h1>Riff / Motion studio</h1><p>Drag to turn all views · Tap to jump · Slow down or scrub to inspect a pose</p>'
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
      if (pan) dirty = true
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
    dirty = true
    for (const [i, v] of views.entries()) {
      v.toy?.dispose()
      const selected = collections[index]
      const [label, gear] =
        compare === 'Outfits' && i ? featuredLooks.filter((look) => look !== selected)[i - 1] : selected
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
          gear: wings ? mix(gear, ['wings']) : gear,
          finish,
          body: { form, amount: 1 },
        },
        v.renderer,
      )
      const { camera, scene } = v.toy
      const skull = scene.getObjectByName('Skull')
      const waist = scene.getObjectByName('Chest')
      const target = camera.position.clone()
      v.frame = () => {
        if (framing === 'Full') return
        const face = framing === 'Face',
          legs = framing === 'Legs'
        ;(face ? skull : waist).getWorldPosition(target)
        const x = target.x * (face ? 1 : 0.6)
        const y = legs ? target.y * 0.55 : target.y + (face ? 0.083 : 0.39)
        camera.position.set(x, y + 0.36, 9)
        camera.lookAt(x, y, 0)
        camera.zoom = face ? 2.36 : legs ? 1.95 : 1.75
        camera.updateProjectionMatrix()
      }
    }
  }
  let sample = playback()
  function play(kind) {
    dirty = true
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
    dirty = true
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
  const rate = document.createElement('select')
  rate.setAttribute('aria-label', 'Playback speed')
  for (const n of [1, 0.5, 0.25]) rate.add(new Option(n + '× speed', n))
  rate.onchange = () => {
    speed = +rate.value
  }
  bar.append(toggle, slider, time, rate, looks)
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
    ['Front', 'Side', 'Back'],
    (name) => {
      yaw = { Front: 0, Side: Math.PI / 2, Back: Math.PI }[name]
      dirty = true
    },
    tools,
  )
  const focus = controls(
    ['Full', 'Face', 'Torso', 'Legs'],
    (name, b) => {
      focus.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      framing = name
      for (const v of views) {
        if (!v.toy) continue
        const { camera } = v.toy
        camera.zoom = 1
        camera.position.set(0, 2.16, 9)
        camera.lookAt(0, 1.78, 0)
        camera.updateProjectionMatrix()
      }
      dirty = true
    },
    tools,
  )
  focus.firstChild.setAttribute('aria-pressed', 'true')
  controls(
    ['idle', ...Object.keys(durations)],
    (kind) => {
      dirty = true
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
    if (previous && !paused) clock += speed * Math.min(0.08, (t - previous) / 1000)
    previous = t
    if (paused && !dirty) {
      requestAnimationFrame(tick)
      return
    }
    dirty = false
    const mode = action?.kind || 'idle'
    const duration = durations[mode] || 4
    const sec = action ? Math.max(0, clock - action.at / 1000) : (clock - 1.59) % duration
    const frame = paused ? sampleMotion(mode, sec, duration) : sample(action, clock * 1000)
    for (const [i, v] of views.entries()) {
      const angle = yaw + (compare === 'Angles' ? (i * Math.PI) / 2 : 0)
      v.toy.pose(clock, mode, sec, angle, duration, frame, v.frame)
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
