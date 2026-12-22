import { useLayoutEffect, useRef } from 'react'
import { useSurface } from './surfaces'
import { rooms } from './places.js'

export function RoomView({ place, trophies = 0, paused = false }) {
  const { host: layer, canvas: element, renderer } = useSurface(false)
  const suspended = useRef(paused)
  useLayoutEffect(() => {
    suspended.current = paused
    if (!paused) element.current.dispatchEvent(new Event('resume'))
  }, [paused])
  useLayoutEffect(() => {
    const canvas = element.current
    canvas.setAttribute('aria-hidden', 'true')
    const host = canvas.parentElement
    let destroyed = false,
      dispose
    import('./world.js')
      .then(({ makeRoom }) => {
        if (destroyed || !renderer.current) return
        const model = makeRoom(canvas, place, trophies, renderer.current)
        let frame,
          last = 0,
          angle = 0,
          target = 0,
          clock = 1.59,
          visible = true
        const reduce = matchMedia('(prefers-reduced-motion: reduce)')
        const paint = () => model.draw(clock, angle)
        const refresh = () => {
          if (frame == null && !document.hidden && visible && !suspended.current)
            frame = requestAnimationFrame(tick)
        }
        function tick(now) {
          frame = null
          if (document.hidden || !visible || suspended.current) return
          const elapsed = Math.min(100, now - last)
          if (elapsed >= 1000 / 26 || !last) {
            if (!reduce.matches) {
              clock += elapsed / 1000
              angle += (target - angle) * (1 - Math.exp(-elapsed * 0.006))
            } else angle = 0
            paint()
            last = now
          }
          if (!reduce.matches && (model.animated || Math.abs(angle - target) > 0.002)) refresh()
        }
        const move = (e) => {
          if (reduce.matches) return
          const bounds = host.getBoundingClientRect()
          target = ((e.clientX - bounds.left) / bounds.width - 0.5) * 1.69
          refresh()
        }
        const leave = () => {
          target = 0
          refresh()
        }
        const size = new ResizeObserver(() => {
          const w = host.clientWidth,
            h = host.clientHeight
          if (!w || !h) return
          model.resize(w, h, Math.min(devicePixelRatio, 2, 1450 / Math.max(w, h)))
          paint()
          canvas.dataset.ready = 'true'
        })
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          refresh()
        })
        observer.observe(canvas)
        size.observe(host)
        host.addEventListener('pointermove', move)
        host.addEventListener('pointerleave', leave)
        host.addEventListener('pointerup', leave)
        function capture() {
          const w = host.clientWidth,
            h = host.clientHeight
          if (!w || !h) return
          model.resize(w, h, 1440 / w)
          paint()
          queueMicrotask(() => {
            if (destroyed) return
            model.resize(w, h, Math.min(devicePixelRatio, 2, 1450 / Math.max(w, h)))
            paint()
          })
        }
        canvas.addEventListener('compose', capture)
        canvas.addEventListener('resume', refresh)
        document.addEventListener('visibilitychange', refresh)
        reduce.addEventListener('change', refresh)
        dispose = () => {
          cancelAnimationFrame(frame)
          size.disconnect()
          observer.disconnect()
          host.removeEventListener('pointermove', move)
          host.removeEventListener('pointerleave', leave)
          host.removeEventListener('pointerup', leave)
          canvas.removeEventListener('compose', capture)
          canvas.removeEventListener('resume', refresh)
          document.removeEventListener('visibilitychange', refresh)
          reduce.removeEventListener('change', refresh)
          model.dispose()
        }
      })
      .catch(() => {
        if (!destroyed) canvas.dataset.ready = 'false'
      })
    return () => {
      destroyed = true
      dispose?.()
    }
  }, [place, trophies])
  return (
    <div
      className="roomLayer"
      ref={layer}
      style={{ backgroundColor: rooms[place].accent, backgroundImage: 'url(/pals/' + place + '.webp)' }}
    />
  )
}
