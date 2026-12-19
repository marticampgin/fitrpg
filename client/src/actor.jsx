import { useEffect, useRef, useState } from 'react'
import { techniques } from './techniques'
import { Drake } from './drake'
import { item, shift, trackOf } from './game'

const directions = [
  'Front',
  'Front left',
  'Left',
  'Back left',
  'Back',
  'Back right',
  'Right',
  'Front right',
]
// Each frame has a hold in milliseconds. Use a held pose for reduced motion.
const clips = {
  flare: [
    [0, 110],
    [13, 250],
    [15, 1080],
    [0, 240],
  ],
  gale: [
    [13, 210],
    [14, 600],
    [13, 170],
    [0, 150],
    [10, 540],
    [11, 115],
  ],
  veil: [
    [13, 195],
    [12, 1940],
    [13, 180],
    [0, 140],
  ],
  greet: [
    [0, 140],
    [8, 125],
    [9, 270],
    [10, 580],
    [9, 180],
    [11, 160],
    [0, 200],
  ],
  cheer: [
    [13, 170],
    [14, 310],
    [13, 115],
    [15, 860],
    [0, 250],
  ],
  rest: [
    [13, 180],
    [12, 2450],
    [13, 160],
  ],
  idle: [
    [1, 630],
    [7, 230],
    [1, 420],
    [5, 390],
    [6, 140],
    [5, 270],
    [1, 480],
    [7, 240],
    [1, 360],
    [5, 190],
    [1, 360],
  ],
}
const hues = {
  black: 'brightness(.35) saturate(.35)',
  gold: 'sepia(1) brightness(1.45) saturate(2)',
  copper: 'sepia(1) saturate(4) hue-rotate(-30deg)',
  silver: 'saturate(.08) brightness(1.72)',
}
function layerStyle(player, slot) {
  const key = player.gear?.[slot],
    hue = player.dyes?.[key] ?? item(key)?.hue
  if (hue == null) return
  return 'grayscale(1) sepia(1) saturate(5) hue-rotate(' + (hue - 45) + 'deg) brightness(1.07)'
}
function usePose(direction, action, portrait) {
  const [frame, setFrame] = useState(1)
  useEffect(() => {
    if (portrait) return
    let timer,
      index = 0
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const side = Math.min(direction, 8 - direction)
    const base =
      side === 1
        ? clips.idle
        : [
            [side, 2900],
            [side === 0 ? 1 : side - 1, 520],
            [side, 1600],
          ]
    function play() {
      clearTimeout(timer)
      if (document.hidden) return
      if (reduce.matches) {
        setFrame(
          ['rest', 'veil'].includes(action?.kind)
            ? 12
            : ['cheer', 'flare', 'gale'].includes(action?.kind)
              ? 15
              : action?.kind === 'greet'
                ? 9
                : side,
        )
        if (action) timer = setTimeout(() => setFrame(side), 1800)
        return
      }
      const intro = clips[action?.kind] || []
      const [f, ms] = index < intro.length ? intro[index] : base[(index - intro.length) % base.length]
      setFrame(f)
      index++
      timer = setTimeout(play, ms)
    }
    play()
    document.addEventListener('visibilitychange', play)
    reduce.addEventListener('change', play)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', play)
      reduce.removeEventListener('change', play)
    }
  }, [direction, action, portrait])
  return portrait ? 1 : frame
}
export function Character({ player, portrait = false, direction = 1, action }) {
  const frame = usePose(direction, action, portrait)
  const { avatar, hair, skin, gear = {}, crests = {} } = player
  const poseTop = [23, 23, 11, 15][frame - 12] ?? 2
  function layer(key, filter = '') {
    return (
      <span
        key={key}
        className={'cel ' + key}
        style={{ filter, backgroundImage: 'url(/art/' + avatar + '-' + key + '.webp)' }}
      />
    )
  }
  return (
    <div
      data-frame={frame}
      data-facing={directions[direction]}
      className={portrait ? 'portrait' : 'character'}
    >
      <div
        className={
          'figure ' +
          avatar +
          'Figure' +
          (direction > 4 ? ' mirrored' : '') +
          (frame === 14 ? ' airborne' : '')
        }
        style={{ '--col': frame % 4, '--row': Math.floor(frame / 4) }}
      >
        {layer('base')}
        {['armor', 'cape'].map((slot) => gear[slot] && layer(slot, layerStyle(player, slot)))}
        {skin > 0 &&
          layer(
            'face',
            ['', 'brightness(.74) saturate(1.1)', 'brightness(.51)', 'brightness(1.28) saturate(.8)'][
              skin
            ],
          )}
        {hues[hair] && layer('hair', hues[hair])}
        {['cape', 'armor'].map(
          (slot) =>
            crests[gear[slot]] && (
              <div
                className={'crest ' + slot + 'Mark'}
                key={slot}
                aria-hidden
                style={{
                  left: (slot === 'armor' ? 35 : frame === 4 ? 49 : 66) + '%',
                  top: poseTop + (slot === 'armor' ? 24 : 34) + '%',
                }}
              >
                {[...crests[gear[slot]].join('')].map((pixel, i) => (
                  <i key={i} style={{ opacity: Number(pixel) }} />
                ))}
              </div>
            ),
        )}
        {gear.head && (
          <div
            className="crown"
            style={{ left: frame === 12 || frame === 13 ? '33%' : '39%', top: poseTop - 5 + '%' }}
          >
            <img src="/crown.webp" alt="" />
          </div>
        )}
      </div>
      {!portrait && gear.pet && (
        <div className={'pet ' + gear.pet}>
          <img src={'/' + gear.pet + '.webp'} alt="" />
        </div>
      )}
    </div>
  )
}
export function mood(u) {
  if (!u.progress?.days) return 'Curious'
  const days = Object.keys(u.progress.xpByDay).sort()
  if (days.at(-1) < shift(u.today, -6)) return 'Glad to be back'
  if (days.at(-1) !== u.today) return 'Resting'
  const latest = u.workouts.find((w) => w.date === u.today)
  return ['Resolute', 'Adventurous', 'Serene'][trackOf(latest.items[0])]
}
function sayings(u) {
  const pin = u.workouts?.find((w) => w.id === u.dragon?.favorite)
  const w = pin || u.workouts?.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
  const move = w?.items[0]
  if (!move) return ['Good to see you.', 'The fire’s warm. Stay awhile.', 'Where to first?']
  const count = move.reps.reduce((a, b) => a + b, 0)
  const memory = move.km
    ? move.km + ' km behind us!'
    : count
      ? count + ' reps! We did it.'
      : move.name === 'Yoga'
        ? 'Still feeling that tree pose.'
        : 'We’ve earned this view.'
  const rest =
    u.gear?.pet || u.dragon
      ? 'Room for three by the fire.'
      : u.progress.focus === 'Winddancer'
        ? 'I hear the river.'
        : 'A moment by the fire.'
  return [
    pin
      ? 'Remember ' + pin.name.slice(0, 20) + '?'
      : mood(u) === 'Glad to be back'
        ? 'I kept the fire lit.'
        : memory,
    rest,
    'Only ' + (u.progress.target - u.progress.xp) + ' XP to level ' + (u.progress.level + 1) + '!',
  ]
}
export function Stage({
  player,
  camp = false,
  celebrate = false,
  controls = false,
  onCompanion,
  preview,
}) {
  const [direction, setDirection] = useState(1)
  const [action, setAction] = useState(celebrate ? { kind: 'cheer' } : null)
  const [line, setLine] = useState('')
  const [cast, setCast] = useState(null)
  const [pose, setPose] = useState('idle')
  useEffect(() => {
    if (!action || !onCompanion) return
    setPose(
      ['rest', 'veil'].includes(action.kind)
        ? 'sleep'
        : ['cheer', 'flare', 'gale'].includes(action.kind) && player.dragon?.tier
          ? 'soar'
          : 'happy',
    )
    const id = setTimeout(() => setPose('idle'), action.kind === 'rest' ? 2920 : 1820)
    return () => clearTimeout(id)
  }, [action, !!onCompanion, player.dragon?.tier])
  const drag = useRef(),
    ignoreClick = useRef(false),
    presses = useRef(0),
    timer = useRef(),
    lastMove = useRef(Date.now())
  const rotate = (d) => {
    lastMove.current = Date.now()
    setLine('')
    setPose('idle')
    setCast(null)
    setAction(null)
    setDirection(((d % 8) + 8) % 8)
  }
  function react(kind, text) {
    lastMove.current = Date.now()
    setDirection(1)
    setAction({ kind })
    setCast(techniques.some((t) => t.id === kind) ? { kind, id: Date.now() } : null)
    setLine(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setLine(''), 2850)
  }
  useEffect(() => {
    if (preview) react(preview.kind, '')
  }, [preview])
  useEffect(() => {
    if (!cast) return
    const id = setTimeout(() => setCast(null), 2600)
    return () => clearTimeout(id)
  }, [cast])
  useEffect(() => {
    if (!camp) return () => clearTimeout(timer.current)
    const interval = setInterval(() => {
      if (
        Date.now() - lastMove.current > 9800 &&
        !document.hidden &&
        !document.querySelector('dialog') &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        direction === 1 &&
        !drag.current
      ) {
        setAction({ kind: Math.random() < 0.58 ? 'greet' : 'rest' })
      }
    }, 11800)
    return () => clearInterval(interval)
  }, [camp, direction])
  useEffect(() => () => clearTimeout(timer.current), [])
  function turn(dir) {
    return (
      <button
        type="button"
        className={'turn ' + (dir > 0 ? 'west' : 'east')}
        onClick={() => rotate(direction + dir)}
        aria-label={'Rotate ' + (dir > 0 ? 'left' : 'right')}
      >
        <img alt="" src="/art/arrow.webp" />
      </button>
    )
  }
  return (
    <>
      <div className={'stage ' + (camp ? 'campStage' : '')} role="group" aria-label="Character view">
        {turn(1)}
        <button
          type="button"
          className="actor"
          aria-label={'Greet ' + player.name + ', ' + directions[direction] + ' view. Drag to rotate'}
          onPointerDown={(e) => {
            ignoreClick.current = false
            drag.current = { start: e.clientX, dir: direction, moved: false }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const steps = Math.round(
              (d.start - e.clientX) / Math.max(28, e.currentTarget.offsetWidth / 6),
            )
            if (d.moved || steps) {
              d.moved = true
              rotate(d.dir + steps)
            }
          }}
          onPointerCancel={() => (drag.current = null)}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onPointerUp={() => {
            ignoreClick.current = drag.current?.moved
            drag.current = null
          }}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault()
              rotate(direction + (e.key === 'ArrowLeft' ? 1 : -1))
            }
          }}
          onClick={(e) => {
            const moved = ignoreClick.current
            ignoreClick.current = false
            if (moved && e.detail) return
            const i = presses.current++ % 3
            react(['greet', 'rest', 'cheer'][i], sayings(player)[i])
          }}
        >
          <Character player={player} direction={direction} action={action} />
        </button>
        {cast && (
          <div aria-hidden key={cast.id} className={'casting ' + cast.kind}>
            <div className="ripple" />
            <div className="slash" />
            {Array.from({ length: 28 }, (_, i) => (
              <i
                key={i}
                style={{ '--theta': (360 * i) / 28 + 'deg', '--wait': (i % 7) * 0.055 + 's' }}
              />
            ))}
          </div>
        )}
        {turn(-1)}
        {onCompanion && !player.gear.pet && (
          <button
            className="campDrake"
            aria-label={'Visit ' + player.dragon.name}
            onClick={onCompanion}
          >
            <Drake pose={pose} hue={player.dragon.hue} />
          </button>
        )}
        {camp && direction === 1 && !line && (
          <button
            type="button"
            className="heart"
            aria-label={
              player.signature == null
                ? 'Wave to your hero'
                : 'Perform ' + techniques[player.signature].name
            }
            onClick={() =>
              react(
                techniques[player.signature]?.id || 'greet',
                techniques[player.signature]?.name || 'Hello there!',
              )
            }
          >
            <img src="/art/heart.webp" alt="" />
          </button>
        )}
        {line && (
          <span role="status" className="speech">
            {line}
          </span>
        )}
      </div>
      {controls && (
        <div className="emotes" role="group" aria-label="Character actions">
          {['Wave', 'Rest', 'Cheer'].map((label, i) => (
            <button
              key={label}
              type="button"
              className="pixel"
              onClick={() => react(['greet', 'rest', 'cheer'][i], sayings(player)[i])}
            >
              <img src={['/art/heart.webp', '/art/tent.webp', '/art/star.webp'][i]} alt="" />
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
export function Aura({ perk }) {
  if (!perk) return null
  return (
    <div key={perk} aria-hidden className={'aura ' + perk}>
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            '--x': ((i * 37) % 100) + '%',
            '--t': -i * 0.87 + 's',
            '--s': 3 + ((i * 3) % 7) + 's',
          }}
        />
      ))}
    </div>
  )
}
