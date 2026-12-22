import { useLayoutEffect, useRef } from 'react'
import { WebGLRenderer } from 'three'

// WebKit can count a discarded canvas against its context limit until GC,
// even after loseContext(). Share only the drawing surface, never the scene.
const characters = []
const rooms = []

export function useSurface(alpha) {
  const host = useRef(null)
  const canvas = useRef(null)
  const renderer = useRef(null)
  useLayoutEffect(() => {
    const pool = alpha ? characters : rooms
    let r = pool.pop()
    while (r?.getContext().isContextLost()) {
      r.dispose()
      r = pool.pop()
    }
    const c = r?.domElement ?? document.createElement('canvas')
    canvas.current = c
    host.current.append(c)
    if (!r) {
      const context = c.getContext('webgl2', { alpha, antialias: true, powerPreference: 'low-power' })
      if (context) r = new WebGLRenderer({ canvas: c, context, alpha, antialias: true })
    }
    renderer.current = r
    return () => {
      c.remove()
      renderer.current = null
      if (!r) return
      // Let the view remove observers, draw callbacks and model resources first.
      queueMicrotask(() => {
        const lost = r.getContext().isContextLost()
        if (lost || pool.length >= (alpha ? 4 : 2)) {
          r.dispose()
          if (!lost) r.forceContextLoss()
          return
        }
        r.renderLists.dispose()
        r.setRenderTarget(null)
        r.resetState()
        r.setSize(1, 1, false)
        r.clear()
        delete c.dataset.pose
        delete c.dataset.ready
        pool.push(r)
      })
    }
  }, [alpha])
  return { host, canvas, renderer }
}
