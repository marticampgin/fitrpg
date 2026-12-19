import { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { samplePose, durationOf } from './motion'
import { Mantle, insignia } from './regalia'
import { campExchange } from './trails'
import { fireside, temperament, thresholds } from './evolution'
import { techniques } from './techniques'
import { Drake } from './drake'
import { item } from './game'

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
function usePose(direction, action, portrait, wings) {
  const [pose, setPose] = useState(() => samplePose(direction, action?.kind, 0))
  useLayoutEffect(() => {
    if (portrait) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    let timer
    function play() {
      clearTimeout(timer)
      if (document.hidden) return
      const sample = samplePose(
        direction,
        action?.kind,
        Math.max(0, performance.now() - start),
        reduce.matches,
        wings,
      )
      setPose(sample)
      if (Number.isFinite(sample.next)) timer = setTimeout(play, Math.ceil(sample.next))
    }
    play()
    document.addEventListener('visibilitychange', play)
    reduce.addEventListener('change', play)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', play)
      reduce.removeEventListener('change', play)
    }
  }, [direction, action, portrait, wings])
  return pose
}
export function Character({ player, portrait = false, direction = 1, action }) {
  const { frame, angle, span, height, lift } = usePose(
    direction,
    action,
    portrait,
    player.look?.rank >= 3,
  )
  const { avatar, hair, skin, gear = {}, crests = {} } = player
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
      data-rank={player.look?.rank}
      data-path={player.look?.track}
      data-motion={action?.kind}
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
        style={{
          '--col': frame % 4,
          '--row': Math.floor(frame / 4),
          '--stroke': angle + 'deg',
          '--span': span,
          '--stretch': height,
          '--jump': -lift + '%',
        }}
      >
        {!portrait && <Mantle back frame={frame} avatar={avatar} look={player.look} />}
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
                style={insignia(avatar, frame, slot)}
              >
                {[...crests[gear[slot]].join('')].map((pixel, i) => (
                  <i key={i} style={{ opacity: Number(pixel) }} />
                ))}
              </div>
            ),
        )}
        {!portrait && <Mantle frame={frame} avatar={avatar} look={player.look} />}
        {gear.head && (
          <div className="crown" style={insignia(avatar, frame, 'head')}>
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
function sayings(u) {
  if (!u.workouts) return ['Well met!', 'Stay awhile.', 'To the next adventure!']
  const pin = u.workouts.find((w) => w.id === u.dragon?.favorite)
  const v = fireside(u)
  return [
    pin ? 'Remember ' + pin.name.slice(0, 20) + '?' : v.greeting,
    u.dragon.name + ' saved a spot.',
    v.memory?.length > 22
      ? 'Another page in our story!'
      : v.memory
        ? v.memory.replace(' · ', ', ') + '!'
        : 'Our story begins!',
  ]
}
export function Stage({ player, camp = false, celebrate = false, caption, onCompanion, preview }) {
  const vibe = temperament(player.workouts || [])
  const [direction, setDirection] = useState(1)
  const [action, setAction] = useState(
    celebrate ? { kind: ['forge', 'scout', 'settle'].includes(vibe.pose) ? vibe.pose : 'cheer' } : null,
  )
  const [line, setLine] = useState('')
  const [exchange, chat] = useState(null)
  const idleBeat = useRef(0)
  const [cast, setCast] = useState(null)
  const school = techniques.findIndex((t) => t.id === cast?.kind)
  const days = player.progress?.attributes[school] ?? 0
  const [pose, setPose] = useState(celebrate && player.dragon?.tier ? 'soar' : 'idle')
  useEffect(() => {
    if (!action || (!onCompanion && !celebrate)) return
    setPose(
      celebrate && player.dragon?.tier
        ? 'soar'
        : ['rest', 'veil', 'settle'].includes(action.kind)
          ? 'sleep'
          : ['cheer', 'flare', 'gale', 'scout'].includes(action.kind) && player.dragon?.tier
            ? 'soar'
            : 'happy',
    )
    const id = setTimeout(() => setPose('idle'), durationOf(action.kind))
    return () => clearTimeout(id)
  }, [action, !!onCompanion, player.dragon?.tier, celebrate])
  const drag = useRef(),
    ignoreClick = useRef(false),
    presses = useRef(0),
    timer = useRef(),
    lastMove = useRef(Date.now())
  const rotate = (d) => {
    lastMove.current = Date.now()
    chat(null)
    setLine('')
    setPose('idle')
    setCast(null)
    setAction(null)
    setDirection(((d % 8) + 8) % 8)
  }
  function react(kind, text) {
    lastMove.current = Date.now()
    chat(null)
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
        const beat = idleBeat.current++
        if (!player.gear.pet && beat % 3 === 0) {
          setPose('happy')
          chat({ lines: campExchange(player, vibe, beat / 3), reply: false })
        } else setAction({ kind: beat % 3 === 1 ? vibe.pose : 'rest' })
      }
    }, 11800)
    return () => clearInterval(interval)
  }, [camp, direction, vibe.pose, player])
  useEffect(() => {
    if (!exchange) return
    const id = setTimeout(() => {
      if (
        exchange.reply ||
        document.hidden ||
        document.querySelector('dialog') ||
        drag.current ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        chat(null)
        if (!exchange.reply) setPose('idle')
      } else {
        setAction({ kind: 'greet' })
        chat({ ...exchange, reply: true })
      }
    }, 2350)
    return () => clearTimeout(id)
  }, [exchange])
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
  const view = (
    <>
      <div className={'stage ' + (camp ? 'campStage' : '')} role="group" aria-label="Character view">
        {!celebrate && turn(1)}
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
            const i = presses.current++ % 4
            react(
              ['greet', vibe.pose, 'rest', 'cheer'][i],
              i === 1
                ? vibe.days
                  ? ['Watch my guard!', 'Up to the clouds!', 'Time to be still.', 'How’s this?'][
                      vibe.index
                    ]
                  : vibe.line
                : sayings(player)[[0, 0, 1, 2][i]],
            )
          }}
        >
          <Character player={player} direction={direction} action={action} />
        </button>
        {cast && (
          <div aria-hidden key={cast.id} className={'casting ' + cast.kind}>
            <div className="ripple" />
            <div className="slash" />
            {days >= thresholds[1] && (
              <span className="apparition">
                <span className="spriteFx" />
              </span>
            )}
            {days >= thresholds[3] && (
              <span className="nova">
                <span className="spriteFx" />
              </span>
            )}
            {Array.from({ length: 28 }, (_, i) => (
              <i
                key={i}
                style={{ '--theta': (360 * i) / 28 + 'deg', '--wait': (i % 7) * 0.055 + 's' }}
              />
            ))}
          </div>
        )}
        {!celebrate && turn(-1)}
        {celebrate && (
          <span className="rewardFx" aria-hidden>
            <span className="spriteFx" />
          </span>
        )}
        {celebrate && !player.gear.pet && (
          <div className="campDrake">
            <Drake hue={player.dragon.hue} form={player.dragon.form} pose={pose} />
          </div>
        )}
        {onCompanion && !player.gear.pet && (
          <button
            className="campDrake"
            aria-label={(camp ? 'Visit ' : 'Meet ') + player.dragon.name}
            onClick={onCompanion}
          >
            <Drake pose={pose} form={player.dragon.form} hue={player.dragon.hue} />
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
        {line && !caption && (
          <span role="status" className="speech">
            {line}
          </span>
        )}
        {exchange && (
          <>
            <span key={String(exchange.reply)} className="speech banter">
              <strong>{exchange.reply ? player.name : player.dragon.name}</strong>
              {exchange.lines[Number(exchange.reply)]}
            </span>
            <img aria-hidden alt="" className="kindred" src="/art/heart.webp" />
          </>
        )}
      </div>
      {caption && (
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
  if (!caption) return view
  return (
    <>
      <div className="showcase gallery">
        <Aura perk={player.perk} />
        {view}
      </div>
      <h2>{player.name}</h2>
      <strong role="status" className={line ? 'heroReply' : ''}>
        {line ? '“' + line + '”' : caption}
      </strong>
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
