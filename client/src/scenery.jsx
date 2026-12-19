import { useEffect, useState } from 'react'
import { useApp, Sheet, Motes, Icon, Button, Tabs } from './ui'
import { Stage, Aura } from './actor'
import { scenes, lightAt, techniques } from './techniques'
import { thresholds } from './evolution'
import { tracks } from './game'

export function useLight(setting = 'auto') {
  const [hour, set] = useState(() => new Date().getHours())
  useEffect(() => {
    if (setting !== 'auto') return
    const tick = () => set(new Date().getHours())
    const interval = setInterval(tick, 60000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [setting])
  return lightAt(setting, hour)
}
export function Scenery() {
  const { u, send, modal, busy, open } = useApp()
  const [time, set] = useState(u.scene || 'auto')
  const [selected, choose] = useState(modal.track ?? u.signature ?? 0)
  const defaultMove = u.look.rank
    ? u.look.track
    : u.progress.attributes.indexOf(Math.max(...u.progress.attributes))
  const [auto, follow] = useState(u.autoMove && modal.track == null)
  const [demo, play] = useState(() => (modal.play ? { kind: techniques[selected].id } : null))
  const light = useLight(time)
  const move = techniques[selected]
  const days = u.progress.attributes[selected]
  const has = days > 0
  return (
    <Sheet title="Campfire">
      <div className={'showcase trial ' + light}>
        <Motes />
        <Aura perk={u.perk} />
        <Stage player={u} preview={demo} onCompanion={() => open('companion')} />
      </div>
      <div className="spread">
        <h3>Camp light</h3>
        <span>{time === 'auto' ? 'Device time' : scenes[time]}</span>
      </div>
      <Tabs
        options={Object.values(scenes)}
        value={Object.keys(scenes).indexOf(time)}
        set={(i) => set(Object.keys(scenes)[i])}
      />
      <div className="spread signatureLine">
        <h3>Signature move</h3>
        <button
          className="link"
          aria-pressed={auto}
          disabled={!u.progress.days}
          aria-label="Follow outfit"
          onClick={() => {
            if (!auto) {
              choose(defaultMove)
              play({ kind: techniques[defaultMove].id })
            }
            follow(!auto)
          }}
        >
          {auto ? '✓ ' : ''}Follow outfit
        </button>
      </div>
      <div className="movesGrid">
        {techniques.map((m, i) => (
          <button
            key={m.id}
            aria-pressed={i === selected}
            onClick={() => {
              choose(i)
              follow(false)
              play({ kind: m.id })
            }}
          >
            <Icon id={m.icon} size={36} />
            <strong>{m.name}</strong>
            <small>{tracks[i]}</small>
            <small className="goldText">
              {u.progress.attributes[i] >= thresholds[1]
                ? m.spirit
                : u.progress.attributes[i]
                  ? 'Learned'
                  : 'Locked'}
            </small>
          </button>
        ))}
      </div>
      <small>
        {has
          ? days >= thresholds[1]
            ? move.spirit + ' joins your move. Tap the heart in camp to play it.'
            : move.description +
              ' Unlock ' +
              move.spirit +
              ' at ' +
              thresholds[1] +
              ' ' +
              tracks[selected] +
              ' days.'
          : 'Preview only. Earn one ' + tracks[selected].toLowerCase() + ' point to equip this move.'}
      </small>
      <div className="pair">
        <Button
          plain
          small
          onClick={() => {
            play({ kind: move.id })
            document.querySelector('dialog')?.scrollTo(0, 0)
          }}
        >
          Preview move
        </Button>
        <Button
          small
          disabled={busy || (!has && time === u.scene)}
          onClick={() =>
            send('camp', {
              scene: time,
              signature: auto ? null : has ? selected : u.autoMove ? null : u.signature,
            })
          }
        >
          {has ? (auto ? 'Save settings' : 'Save & equip') : 'Save light'}
        </Button>
      </div>
    </Sheet>
  )
}
