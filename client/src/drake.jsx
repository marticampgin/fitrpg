import { useEffect, useState } from 'react'

import { forms } from './evolution'
const motion = {
  idle: [
    [0, 1000],
    [1, 520],
    [0, 950],
    [2, 135],
    [3, 480],
    [0, 1150],
    [1, 480],
    [0, 250],
  ],
  soar: [
    [4, 115],
    [5, 90],
    [6, 140],
    [7, 105],
  ],
  sleep: [
    [8, 390],
    [9, 440],
    [10, 2300],
    [9, 680],
    [10, 2200],
    [11, 380],
  ],
  happy: [
    [12, 180],
    [13, 180],
    [14, 550],
    [15, 650],
    [13, 210],
    [12, 400],
  ],
}
export function Drake({ pose = 'idle', hue = 0, form = 0 }) {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    let i = 0,
      timer
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const frames = motion[pose]
    function tick() {
      clearTimeout(timer)
      if (document.hidden) return
      if (reduced.matches) {
        setFrame(frames[pose === 'idle' ? 0 : 2][0])
        return
      }
      const [sprite, ms] = frames[i++ % frames.length]
      setFrame(sprite)
      timer = setTimeout(tick, ms)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    reduced.addEventListener('change', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
      reduced.removeEventListener('change', tick)
    }
  }, [pose])
  return (
    <span
      aria-hidden
      data-form={forms[form].name}
      className={'drake ' + pose + (hue === 252 ? ' honey' : '')}
      style={{
        backgroundImage: 'url(/art/' + forms[form].image + '.webp)',
        '--col': frame % 4,
        '--row': Math.floor(frame / 4),
        '--hue': hue + 'deg',
      }}
    />
  )
}
