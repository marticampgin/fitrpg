import { loadRiff } from './riff.js'
import { relayMoves } from './club.js'
import { forecasts } from './forecast.js'
import { entry } from './game.js'
import { projectFocus, trainingFocus } from './physique.js'
import { personalities, runway, skills } from './identity.js'
import { recentTemperament } from './evolution.js'
import { spiritFor } from './pal-story.js'
import { durations, playback, sampleMotion, stillTime, express } from './pal-motion.js'
import { pixelGrid } from './ink.js'
import { makeToy } from './toy.js'
import {
  collections,
  featuredLooks,
  costumeLooks,
  moves,
  species as roster,
  mix,
  designs,
  good,
  buildFor,
} from './closet.js'
import { colorsFor, separateColors } from './palette.js'
import { collectionsByLabel } from './fashion.js'
import { WebGLRenderer } from 'three'

{
  const views = []
  const speciesIds = Object.keys(roster)
  const modesList = ['Outfits', 'Pals', 'Angles', 'Finishes', 'Progress']
  const params = new URLSearchParams(location.search)
  const initialMotion = params.get('motion')
  let repeat = params.get('loop') === '1'
  let bare = params.get('fit') === 'body'
  const initialLook = collections.find((look) => look[0] === params.get('look'))
  let yaw = 0.253,
    pan,
    action = null,
    form = 'balanced',
    wings = params.get('wings') === '1',
    index = collections.indexOf(initialLook || featuredLooks[0]),
    compare = modesList.includes(params.get('view')) ? params.get('view') : 'Outfits',
    species = speciesIds.includes(params.get('pal')) ? params.get('pal') : 'raccoon',
    framing = 'Full',
    speed = 1,
    dirty = true,
    revision = 0,
    clock = 1.59,
    previous = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduce.matches
  const box = document.createElement('header')
  box.innerHTML =
    '<h1><a href="/">Pepstep</a> Motion studio</h1><p>Drag to turn · Tap to jump · Scrub to inspect</p>'
  const guide = box.querySelector('p').textContent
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
  function syncLocation() {
    const growth = compare === 'Progress',
      piece = items.value
    const selected = collections[index]

    const url = new URL(location.href)
    url.searchParams.set('pal', species)
    url.searchParams.set('look', selected[0])
    url.searchParams.set('view', compare)
    for (const [k, v] of [
      ['track', growth && !practice.value && discipline.value !== '0' && discipline.value],
      ['practice', growth && practice.value],
      ['piece', piece],
      ['swatch', piece && colors.selectedIndex > 0 && colors.value],
      ['wings', wings && '1'],
      ['fit', growth && bare && 'body'],
      ['loop', repeat && '1'],
      ['motion', motion.value !== 'idle' && motion.value],
    ]) {
      if (v) url.searchParams.set(k, v)
      else url.searchParams.delete(k)
    }
    history.replaceState(null, '', url)
  }
  async function rebuild() {
    const current = ++revision
    dirty = true
    const growth = compare === 'Progress'
    builds.hidden = growth
    practiceTools.hidden = !growth
    wingControl.hidden = growth && bare
    items.hidden = growth && bare
    colors.hidden = items.hidden || !colors.options.length
    wingControl.firstChild.setAttribute('aria-pressed', String(wings))
    const piece = items.value
    const override = piece && (colors.value || piece)
    const selected = collections[index]
    const group = collectionsByLabel.includes(selected)
      ? collectionsByLabel
      : costumeLooks.includes(selected)
        ? costumeLooks
        : featuredLooks
    const looks = views.map((v, i) => {
      const [label, original] =
        compare === 'Outfits' && i ? group.filter((look) => look !== selected)[i - 1] : selected
      const outfit = separateColors(original)
      let gear = piece ? mix(outfit, [override]) : outfit
      if (wings) gear = mix(gear, ['wings'])
      if (growth && bare) gear = ['loft', 'shorts', 'runner']
      const kind =
        compare === 'Pals' ? speciesIds[(speciesIds.indexOf(species) + i) % speciesIds.length] : species
      return { gear, label: compare === 'Pals' ? roster[kind] : label, kind }
    })
    let assets
    try {
      assets = await Promise.all(looks.map(({ gear, kind }) => loadRiff(kind, gear)))
    } catch (err) {
      if (current === revision)
        box.querySelector('p').textContent = 'Could not load this look. ' + err.message
      return
    }
    if (current !== revision) return
    box.querySelector('p').textContent = guide
    syncLocation()
    dirty = true
    for (const [i, v] of views.entries()) {
      v.toy?.dispose()
      const { gear, label, kind } = looks[i]
      const days = [0, 30, 365][i]
      const counts = [0, 0, 0]
      counts[+discipline.value] = days
      const recent = counts.map((n) => Math.min(n, 8))
      v.style = growth ? spiritFor(counts, recentTemperament(recent, Math.min(days, 8))) : null
      v.sample = playback()
      const focus =
        growth && practice.value
          ? projectFocus(trainingFocus(), entry(practice.value), days)
          : undefined
      const finish = compare === 'Finishes' ? v.canvas.id : 'lowpoly'
      v.caption.textContent = growth
        ? days
          ? days + ' training days'
          : 'Starting build'
        : compare === 'Finishes'
          ? v.title
          : compare === 'Angles'
            ? ['Selected angle', '+90°', '+180°'][i]
            : label
      const size = finish === 'pixel' ? pixelGrid(true) : 720
      v.renderer.setSize(size, size, false)
      v.canvas.style.imageRendering = finish === 'pixel' ? 'pixelated' : 'auto'
      v.toy = makeToy(
        v.canvas,
        {
          asset: assets[i],
          kind,
          gear,
          finish,
          body: growth ? buildFor('auto', counts, focus) : { form, amount: 1 },
        },
        v.renderer,
      )
      const { camera, scene } = v.toy
      v.home = camera.clone()
      const skull = scene.getObjectByName('Skull')
      const waist = scene.getObjectByName('Chest')
      const left = scene.getObjectByName('FootL')
      const right = scene.getObjectByName('FootR')
      const other = camera.position.clone()
      const target = camera.position.clone()
      v.frame = () => {
        if (framing === 'Full') return
        const face = framing === 'Face',
          legs = framing === 'Legs',
          feet = framing === 'Shoes'
        if (feet) {
          left.getWorldPosition(target)
          right.getWorldPosition(other)
          target.lerp(other, 0.5)
        } else (face ? skull : waist).getWorldPosition(target)
        const x = target.x * (face || feet ? 1 : 0.6)
        const y = feet ? target.y + 0.09 : legs ? target.y * 0.55 : target.y + (face ? 0.083 : 0.39)
        camera.position.set(x, y + 0.36, 9)
        camera.lookAt(x, y, 0)
        camera.zoom = feet
          ? Math.min(1.98, 3.74 / (1.1 + 2 * Math.abs(other.x - target.x)))
          : face
            ? 2.36
            : legs
              ? 1.95
              : 1.75
        camera.updateProjectionMatrix()
      }
    }
  }
  function play(kind) {
    dirty = true
    motion.value = kind
    action = kind === 'idle' ? null : { kind, at: clock * 1000 }
    if (paused) seek(action ? stillTime(kind) / durations[kind] : 0)
    syncLocation()
  }
  function controls(labels, choose, parent) {
    const block = document.createElement('div')
    for (const name of labels) {
      const b = document.createElement('button')
      b.textContent = name
      const index = block.childElementCount
      b.onclick = () => choose(name, b, index)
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
  toggle.onclick = () => {
    if (paused && !action && motion.value !== 'idle') {
      pause(false)
      play(motion.value)
    } else pause(!paused)
  }
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '0'
  slider.max = '1'
  slider.step = '0.001'
  slider.setAttribute('aria-label', 'Motion timeline')
  const time = document.createElement('output')
  function seek(t) {
    pause(true)
    for (const v of views) v.sample = playback()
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
  const motion = document.createElement('select')
  motion.setAttribute('aria-label', 'Movement')
  const groups = {
    Everyday: {
      idle: 'Idle',
      hello: 'High five',
      jump: 'Jump',
      spin: 'Spin',
      eat: 'Snack',
      rest: 'Rest',
      nuzzle: 'Nuzzle',
      sit: 'Take a seat',
      bounce: 'Dribble',
      record: 'Victory jump',
    },
    Personalities: Object.fromEntries(
      Object.entries(personalities).map(([id, [key, label]]) => [key, roster[id] + ' · ' + label]),
    ),
    'Training tricks': {
      flex: 'Power pose',
      run: 'Quick feet',
      stretch: 'Stretch',
      ...Object.fromEntries([...skills, ...moves].map((m) => [m.key, m.label])),
    },
    'Club relay': Object.fromEntries(relayMoves.slice(1, 3).map((m) => [m.key, m.title])),
    'Outfit gestures': Object.fromEntries(runway.map((m) => [m.key, m.label])),
  }
  for (const [name, entries] of Object.entries(groups)) {
    const group = document.createElement('optgroup')
    group.label = name
    for (const [key, label] of Object.entries(entries)) group.append(new Option(label, key))
    motion.append(group)
  }
  for (const key of Object.keys(durations))
    if (!motion.querySelector('option[value="' + key + '"]')) motion.add(new Option(key, key))
  if (Object.hasOwn(durations, initialMotion)) motion.value = initialMotion
  motion.onchange = () => play(motion.value)
  const loop = document.createElement('button')
  loop.textContent = 'Loop'
  loop.setAttribute('aria-pressed', String(repeat))
  loop.onclick = () => {
    repeat = !repeat
    loop.setAttribute('aria-pressed', String(repeat))
    if (repeat && !action) play(motion.value)
    else syncLocation()
  }
  const restart = document.createElement('button')
  restart.textContent = 'Replay'
  restart.onclick = () => {
    pause(false)
    play(motion.value)
  }
  bar.append(toggle, slider, time, rate, motion, restart, loop)
  tools.append(bar)
  const items = document.createElement('select')
  items.setAttribute('aria-label', 'Inspect piece')
  items.add(new Option('Outfit as worn', ''))
  for (const g of designs
    .filter((g) => g.section === 1 || g.section === 2)
    .sort((a, b) => a.slot.localeCompare(b.slot)))
    items.add(new Option(g.name, g.id))
  const colors = document.createElement('select')
  colors.setAttribute('aria-label', 'Inspect color')
  function setColors() {
    colors.replaceChildren()
    const options = colorsFor(items.value)
    for (const c of options) colors.add(new Option(c.label, c.id))
    colors.hidden = !options.length
    if (items.value && good(items.value).slot === 'back') wings = false
  }
  items.onchange = () => {
    setColors()
    rebuild()
  }
  if (Array.from(items.options).some((o) => o.value === params.get('piece')))
    items.value = params.get('piece')
  setColors()
  if (Array.from(colors.options).some((o) => o.value === params.get('swatch')))
    colors.value = params.get('swatch')
  colors.onchange = rebuild
  const discipline = document.createElement('select')
  discipline.setAttribute('aria-label', 'Preview training')
  for (const [i, name] of ['Strength', 'Endurance', 'Agility'].entries())
    discipline.add(new Option(name, i))
  const practice = document.createElement('select')
  practice.setAttribute('aria-label', 'Practice')
  const preset = params.get('practice')
  const setPractice = (target) => {
    practice.replaceChildren(new Option('All exercises', ''))
    for (const name of forecasts[+discipline.value]) practice.add(new Option(name, name))
    if (forecasts[+discipline.value].includes(target)) practice.value = target
  }
  const track = forecasts.findIndex((list) => list.includes(preset))
  if (track >= 0) discipline.value = String(track)
  else if (['1', '2'].includes(params.get('track'))) discipline.value = params.get('track')
  setPractice(preset)
  discipline.onchange = () => {
    setPractice()
    rebuild()
  }
  practice.onchange = rebuild
  const practiceTools = document.createElement('div')
  const kit = document.createElement('button')
  const updateFit = () => {
    kit.textContent = bare ? 'My outfit' : 'Show build'
    kit.setAttribute('aria-pressed', String(bare))
  }
  updateFit()
  kit.onclick = () => {
    bare = !bare
    updateFit()
    rebuild()
  }
  practiceTools.append(discipline, practice, kit)
  const choices = document.createElement('div')
  choices.className = 'choices'
  choices.append(looks, items, colors, practiceTools)
  tools.append(choices)
  const kinds = controls(
    speciesIds.map((id) => (id === 'cat' ? 'Cat' : roster[id])),
    (_, b, i) => {
      kinds.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      species = speciesIds[i]
      rebuild()
    },
    tools,
  )
  kinds.children[speciesIds.indexOf(species)].setAttribute('aria-pressed', 'true')
  const modes = controls(
    modesList,
    (name, b) => {
      modes.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      compare = name
      rebuild()
    },
    tools,
  )
  modes.children[modesList.indexOf(compare)].setAttribute('aria-pressed', 'true')
  controls(
    ['Front', 'Side', 'Back'],
    (name) => {
      yaw = { Front: 0, Side: Math.PI / 2, Back: Math.PI }[name]
      dirty = true
    },
    tools,
  )
  const focus = controls(
    ['Full', 'Face', 'Torso', 'Legs', 'Shoes'],
    (name, b) => {
      focus.querySelector('[aria-pressed]')?.removeAttribute('aria-pressed')
      b.setAttribute('aria-pressed', 'true')
      framing = name
      for (const v of views) {
        if (!v.toy) continue
        const { camera } = v.toy
        camera.copy(v.home)
        camera.updateProjectionMatrix()
      }
      dirty = true
    },
    tools,
  )
  focus.firstChild.setAttribute('aria-pressed', 'true')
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
  const wingControl = controls(
    ['wings'],
    (_, b) => {
      wings = !wings
      if (wings && items.value && good(items.value).slot === 'back') {
        items.value = ''
        colors.hidden = true
      }
      b.setAttribute('aria-pressed', String(wings))
      rebuild()
    },
    tools,
  )
  function tick(t) {
    if (previous && !paused) clock += speed * Math.min(0.08, (t - previous) / 1000)
    previous = t
    if (!views[0].toy || (paused && !dirty)) {
      requestAnimationFrame(tick)
      return
    }
    dirty = false
    const mode = action?.kind || 'idle'
    const duration = durations[mode] || 4
    const sec = action ? Math.max(0, clock - action.at / 1000) : (clock - 1.59) % duration
    for (const [i, v] of views.entries()) {
      const still = paused ? sampleMotion(mode, sec, duration, 0, v.style?.practice[mode]) : null
      const frame = paused
        ? v.style
          ? express(still, v.style, clock)
          : still
        : v.sample(action, clock * 1000, false, v.style)
      const angle = yaw + (compare === 'Angles' ? (i * Math.PI) / 2 : 0)
      v.toy.pose(clock, mode, sec, angle, duration, frame, v.frame)
    }
    slider.value = sec / duration
    time.value = Math.min(sec, duration).toFixed(2) + ' / ' + duration.toFixed(2) + 's'
    if (action && !paused && sec >= duration) action = repeat ? { kind: mode, at: clock * 1000 } : null
    requestAnimationFrame(tick)
  }
  rebuild().then(() => {
    if (motion.value !== 'idle') play(motion.value)
  })
  requestAnimationFrame(tick)
}
