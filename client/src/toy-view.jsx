import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { WebGLRenderer } from 'three'
import { betweenBuilds } from './build-history.js'
import { rooms } from './places.js'
import { RoomView } from './room-view'
import { personality } from './identity.js'
import { durations, playback, stillTime, sampleMotion, express } from './pal-motion'
import { pixelGrid } from './ink'
import { loadSkins, modelKey, cachedSkins } from './skins'
import { designOf } from './palette.js'
import { makeToy } from './toy'
import { good, streetLook as starter, hasStreetRig, isSkater } from './closet'
import { Heart, Star, Snowflake, Sparkle, Flower } from 'lucide-react'

const particles = { hearts: Heart, stars: Star, petals: Flower, flurry: Snowflake, glitter: Sparkle }
export function Scape({ gear = starter, children, className = '', trophies = 0, paused = false }) {
  const place = gear.find((id) => good(id)?.slot === 'place') || 'park'
  const fx = gear.filter((id) => good(id)?.slot === 'fx')
  return (
    <div className={'scape ' + place + ' ' + className} data-place={place}>
      {rooms[place] && (
        <RoomView key={place + '-' + trophies} place={place} trophies={trophies} paused={paused} />
      )}
      <div
        className={
          'weather ' + (gear.includes('dusk') ? 'dusk' : gear.includes('sunrays') ? 'sunrays' : '')
        }
      />
      {fx.map((id, k) => {
        const Icon = particles[id]
        return (
          <div key={id} className={'floaties ' + id} aria-hidden>
            {Array.from({ length: Math.max(4, 10 - fx.length) }, (_, i) => {
              const offset = i * 887 + k * 47
              return (
                <i
                  key={i}
                  style={{
                    left: (offset % 2 ? 70 : 2) + (offset % 28) + '%',
                    animationDelay: -(offset % 123) / 10 + 's',
                    animationDuration: 6 + (i % 4) + 's',
                    width: 10 + (offset % 10) + 'px',
                  }}
                >
                  {Icon && <Icon strokeWidth={2} fill="currentColor" size="100%" />}
                </i>
              )
            })}
          </div>
        )
      })}
      {children}
    </div>
  )
}
const homeAngle = 0.253
function faceFront(yaw, facing) {
  const turn = 2 * Math.PI
  return facing + Math.round((yaw - facing) / turn) * turn
}
export const move = (kind) => ({ kind, at: performance.now() })
export function Toy({
  pal,
  action,
  habit = 'hello',
  spirit,
  growth,
  freeze,
  environment,
  passive = false,
  paused = false,
  interactive = true,
  facing = homeAngle,
  ambientOffset,
  portraitKey,
  onPortrait,
  onPreview,
}) {
  const ref = useRef(),
    model = useRef(),
    renderer = useRef(),
    renderSize = useRef(0),
    angle = useRef({ value: facing, target: facing }),
    pan = useRef(null)
  const anim = useRef(null),
    touch = useRef(0)
  const [sample] = useState(playback)
  const portraitFrame = useRef(null)
  useLayoutEffect(() => {
    portraitFrame.current = portraitKey ? onPortrait : null
    angle.current.target = facing
    ref.current.dispatchEvent(new Event('redraw'))
  }, [portraitKey, facing])
  const expression = useRef(spirit)
  const stillFrame = useRef(freeze)
  const morph = useRef(null)
  useLayoutEffect(() => {
    expression.current = spirit
    stillFrame.current = freeze
    ref.current.dispatchEvent(new Event('redraw'))
  }, [spirit, freeze])
  const [fallback, fail] = useState(false)
  const requested = pal || { kind: 'raccoon', name: 'Riff', gear: starter }
  const [loaded, setLoaded] = useState()
  const files = modelKey(requested.kind, requested.gear)
  const source = loaded?.files === files ? loaded.asset : cachedSkins(files)
  const loading = hasStreetRig(requested.kind) && source === undefined && !fallback
  // Leave the last dressed rig on stage while a new clothing file is in flight.
  // Never reuse a previous player's look outside the fitting room.
  const previous = useRef(null)
  const retained = loading && onPreview && previous.current
  const look = retained ? retained.look : requested
  const asset = retained ? retained.asset : source
  const pending = loading && !retained
  const street = hasStreetRig(look.kind)
  const portrait = fallback || (street && asset === null)
  const state = loading ? 'loading' : portrait ? 'portrait' : street && asset ? 'street' : 'classic'
  useLayoutEffect(() => {
    if (onPreview && asset && !loading) previous.current = { look, asset }
    if (portrait) previous.current = null
  })
  useLayoutEffect(() => {
    onPreview?.(fallback ? 'basic' : state)
  }, [state, onPreview, fallback])
  const queued = useRef(null)
  useEffect(() => {
    if (!loading) return
    let alive = true
    loadSkins(files).then(
      (value) => {
        if (alive) setLoaded({ files, asset: value })
      },
      () => {
        if (alive) setLoaded({ files, asset: null })
      },
    )
    return () => {
      alive = false
    }
  }, [files, loading])
  const outfit = look.gear.join('.')
  // Only rebuild when the cut changes. The deck and halo are separate
  // props outside the Blender material slots, so retain their full IDs.
  const cuts =
    street && asset
      ? look.gear
          .map((id) => {
            const cut = designOf(id)
            return cut === 'deck' || cut === 'halo' ? id : cut
          })
          .sort()
          .join('.')
      : outfit
  const key =
    (street && asset ? '' : JSON.stringify(look.body)) +
    '/' +
    look.kind +
    '/' +
    look.finish +
    '/' +
    cuts +
    (street && asset ? '/street' : '')
  useLayoutEffect(() => {
    const c = ref.current
    const context = c.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    })
    if (!context) {
      fail(true)
      return
    }
    const r = new WebGLRenderer({ canvas: c, context, alpha: true, antialias: true })
    renderer.current = r
    return () => {
      r.dispose()
      r.forceContextLoss()
      renderer.current = null
    }
  }, [])
  useLayoutEffect(() => {
    const c = ref.current,
      r = renderer.current
    if (!r) return
    const resize = () => {
      // Resolve the ink shader on its native grid. CSS enlarges whole
      // pixels once instead of resampling through a second irregular grid.
      const size =
        look.finish === 'pixel'
          ? pixelGrid(isSkater(look.kind))
          : Math.min(1152, Math.max(384, Math.round(c.clientWidth * Math.max(2, devicePixelRatio))))
      renderSize.current = size
      if (c.width !== size || c.height !== size) c.dispatchEvent(new Event('redraw'))
    }
    const ro = new ResizeObserver(resize)
    ro.observe(c)
    resize()
    return () => ro.disconnect()
  }, [look.kind, look.finish])
  useLayoutEffect(() => {
    if (!renderer.current || pending || portrait) return
    const toy = makeToy(ref.current, { ...look, asset }, renderer.current)
    model.current = toy
    if (queued.current) {
      anim.current = move(queued.current.kind)
      queued.current = null
    }
    return () => {
      toy.dispose()
      model.current = null
    }
  }, [key, pending, portrait])
  useLayoutEffect(() => {
    if (!model.current?.setBody) return
    morph.current =
      growth && !matchMedia('(prefers-reduced-motion: reduce)').matches
        ? { growth, start: performance.now(), target: look.body }
        : null
    if (!morph.current) model.current.setBody(look.body)
    ref.current.dispatchEvent(new Event('redraw'))
    return () => {
      morph.current = null
    }
  }, [look.body, growth, key, pending, portrait])
  useLayoutEffect(() => {
    if (!model.current?.recolor) return
    model.current.recolor(look.gear, look.features)
    ref.current.dispatchEvent(new Event('redraw'))
  }, [outfit, look.features])
  useLayoutEffect(() => {
    queued.current = null
    if (action?.view === 'reset') {
      pan.current = null
      angle.current.target = faceFront(angle.current.target, facing)
      touch.current = 0
    }
    if (!action || action.view === 'reset') {
      anim.current = null
      return
    }
    if (action.view === 'turn') {
      angle.current.target += Math.PI
      return
    }
    // Orient the preview consistently for cold and cached outfits. Queue
    // only the gesture so its duration starts when the new rig is ready.
    if (action.view !== 'keep') {
      const offset = action.view === 'back' ? Math.PI : 0
      angle.current.target = faceFront(angle.current.target - offset, facing) + offset
    }
    if (retained || !model.current) queued.current = action
    else anim.current = action
  }, [action])
  useLayoutEffect(() => {
    if (!model.current) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const signature = personality(look.kind)
    const tempo = signature.tempo * (spirit?.tempo || 1)
    const routine =
      street && asset
        ? [
            signature.key,
            habit,
            environment || 'nuzzle',
            habit,
            'rest',
            signature.key,
            environment || 'hello',
          ]
        : [habit, 'hello', 'rest']
    let id,
      exporting = false,
      last = 0,
      dirty = true,
      hidden = false,
      next = performance.now() + 6800 / tempo,
      count = 0
    const view = new IntersectionObserver((entries) => {
      hidden = !entries[0].isIntersecting
      if (!hidden) wake()
    })
    view.observe(ref.current)
    function drawFrame({ kind, seconds }) {
      const style = expression.current
      const time = 1.59 + seconds
      const frame = sampleMotion(kind, seconds, durations[kind], 0, style?.practice[kind])
      model.current.pose(
        time,
        kind,
        seconds,
        angle.current.value,
        durations[kind],
        style ? express(frame, style, time) : frame,
      )
    }
    let photoFrame
    function tick(now) {
      id = null
      if (document.hidden || hidden || exporting || !model.current) return
      // Resizing clears WebGL. Resize and draw in the same frame so rotation
      // or a changing Safari toolbar never presents an empty canvas.
      const size = renderSize.current
      if (size && (canvas.width !== size || canvas.height !== size)) {
        renderer.current.setSize(size, size, false)
        dirty = true
      }
      if (stillFrame.current) {
        ref.current.dataset.pose = stillFrame.current.kind
        drawFrame(stillFrame.current)
        return
      }
      const a = angle.current
      const still = reduce.matches
      const ms = last ? now - last : 1000 / 60
      const moving = pan.current || anim.current || Math.abs(a.target - a.value) > 0.002
      if (dirty || moving || !passive || ms >= 32 || !last || still) {
        dirty = false
        last = now
        if (now > next && !pan.current && !passive && !paused && !still) {
          if (!anim.current && Math.abs(Math.sin(a.target / 2)) < 0.24)
            anim.current = move(routine[count++ % routine.length])
          next = now + (11400 + 6200 * Math.random()) / tempo
        }
        const change = morph.current
        if (change) {
          const t = still ? 1 : Math.max(0, (now - change.start) / 780)
          model.current.setBody(t < 1 ? betweenBuilds(change.growth, t) : change.target)
          if (t >= 1) morph.current = null
        }
        const ac = anim.current
        const elapsed = ac ? (now - ac.at) / 1000 : 0
        const duration = durations[ac?.kind] || 3
        if (!still && elapsed > duration) anim.current = null
        a.value += (a.target - a.value) * (still ? 1 : 1 - Math.exp(-Math.min(ms, 60) * 0.024))
        const kind = anim.current?.kind || 'idle'
        ref.current.dataset.pose = kind
        // Offset breathing, gaze and ear twitches without moving the beat of a shared action.
        const time = still ? 1 : now / 1000 + (ambientOffset ?? 0)
        const seconds = still ? stillTime(kind) : Math.max(0, elapsed)
        const portrait = portraitFrame.current && !anim.current
        const frame = sample(anim.current, now, still, expression.current)
        model.current.pose(
          time,
          kind,
          seconds,
          a.value,
          duration,
          portrait ? { ...frame, photo: true } : frame,
        )
        if (ambientOffset != null) photoFrame = { time, kind, seconds, yaw: a.value, duration, frame }
        if (portrait) {
          portraitFrame.current(canvas)
          portraitFrame.current = null
        }
      }
      if (!paused && !still) id = requestAnimationFrame(tick)
    }
    function wake() {
      dirty = true
      if (id == null) id = requestAnimationFrame(tick)
    }
    const canvas = ref.current
    const compose = () => {
      const toy = model.current
      if (!toy) return
      const size = canvas.width
      if (look.finish !== 'pixel' && size < 1152) toy.renderer.setSize(1152, 1152, false)
      if (stillFrame.current) drawFrame(stillFrame.current)
      else if (photoFrame) {
        // Keep the exact pose and intentional winks, even if the shutter caught a blink.
        const { time, kind, seconds, yaw, duration, frame } = photoFrame
        toy.pose(time, kind, seconds, yaw, duration, { ...frame, photo: true })
      } else toy.redraw()
      queueMicrotask(() => {
        if (model.current !== toy) return
        if (canvas.width !== size) toy.renderer.setSize(size, size, false)
        wake()
      })
    }
    // Movie frames use the same camera and rig as the preview, but a
    // fixed sample clock. An expensive GPU readback cannot skip a pose.
    let originalWidth
    const capture = (e) => {
      if (!e.detail) {
        exporting = false
        if (originalWidth && model.current)
          model.current.renderer.setSize(originalWidth, originalWidth, false)
        originalWidth = undefined
        wake()
        return
      }
      if (!model.current) return
      if (look.finish !== 'pixel' && canvas.width < 720) {
        originalWidth = canvas.width
        model.current.renderer.setSize(720, 720, false)
      }
      exporting = true
      drawFrame(e.detail)
      e.detail.ready = true
    }
    canvas.addEventListener('storyframe', capture)
    canvas.addEventListener('compose', compose)
    canvas.addEventListener('redraw', wake)
    document.addEventListener('visibilitychange', wake)
    reduce.addEventListener('change', wake)
    // Paint the first pose before the loading portrait leaves the screen.
    if (!canvas.dataset.pose) tick(performance.now())
    else wake()
    return () => {
      cancelAnimationFrame(id)
      view.disconnect()
      canvas.removeEventListener('storyframe', capture)
      canvas.removeEventListener('compose', compose)
      canvas.removeEventListener('redraw', wake)
      document.removeEventListener('visibilitychange', wake)
      reduce.removeEventListener('change', wake)
    }
  }, [
    key,
    pending,
    portrait,
    paused,
    passive,
    habit,
    action,
    sample,
    environment,
    spirit?.tempo,
    ambientOffset,
  ])
  const redraw = () => ref.current.dispatchEvent(new Event('redraw'))
  function greet(zone) {
    const cycle = ['hello', personality(look.kind).key, habit, 'jump', 'rest']
    const reaction = street && asset && (zone < 0.37 ? 'nuzzle' : zone > 0.78 ? 'jump' : null)
    anim.current = move(reaction || cycle[touch.current++ % cycle.length])
    angle.current.target = faceFront(angle.current.target, facing)
    redraw()
  }
  const props =
    interactive && !portrait
      ? {
          tabIndex: 0,
          role: 'button',
          'aria-label': 'Play with ' + look.name + '. Drag to rotate.',
          onPointerDown: (e) => {
            pan.current = { x: e.clientX, from: angle.current.target, moved: false }
            e.currentTarget.setPointerCapture(e.pointerId)
          },
          onPointerMove: (e) => {
            const drag = pan.current
            if (!drag) return
            if (Math.abs(e.clientX - drag.x) > 5 || drag.moved) {
              drag.moved = true
              angle.current.target =
                drag.from + ((e.clientX - drag.x) * Math.PI * 2) / e.currentTarget.clientWidth
              redraw()
            }
          },
          onPointerUp: (e) => {
            if (pan.current && !pan.current.moved) {
              const box = e.currentTarget.getBoundingClientRect()
              greet((e.clientY - box.top) / box.height)
            }
            pan.current = null
          },
          onPointerCancel: () => {
            pan.current = null
          },
          onKeyDown: (e) => {
            if (['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(e.key)) {
              e.preventDefault()
              if (e.key.startsWith('Arrow')) {
                angle.current.target += e.key === 'ArrowRight' ? 0.635 : -0.635
                redraw()
              } else greet()
            }
          },
          onClick: (e) => {
            if (!e.detail) greet()
          },
        }
      : { 'aria-hidden': true }
  return (
    <div
      className="petModel"
      data-kind={look.kind}
      data-coat={look.features?.coat}
      data-pattern={look.features?.pattern}
      data-mark={look.features?.mark}
      data-eyes={look.features?.eyes}
      data-rig={state}
      aria-busy={loading}
      data-build={look.body?.form}
      data-growth={
        look.body?.power == null
          ? undefined
          : [look.body.power, look.body.endurance, look.body.agile].map((v) => v.toFixed(7)).join(',')
      }
      data-finish={look.finish}
    >
      <canvas ref={ref} {...props} hidden={portrait} style={pending ? { opacity: 0 } : undefined} />
      {asset === null && !fallback && (
        <button className="retryModel" onClick={() => setLoaded(undefined)}>
          Retry 3D
        </button>
      )}
      {(portrait || pending) && <img src={'/pals/' + look.kind + '.webp'} alt={look.name} />}
    </div>
  )
}
