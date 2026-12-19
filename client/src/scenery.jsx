import { useEffect, useState } from 'react'
import { useApp, Sheet, Motes, Icon, Button, Tabs } from './ui'
import { Stage, Aura } from './actor'
import { scenes, lightAt, techniques } from './techniques'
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
  const { u, send, modal, busy } = useApp()
  const [time, set] = useState(u.scene || 'auto')
  const [selected, choose] = useState(modal.track ?? u.signature ?? 0)
  const [demo, play] = useState(null)
  const light = useLight(time)
  const move = techniques[selected]
  const has = u.progress.attributes[selected] > 0
  return (
    <Sheet title="Campfire">
      <div className={'showcase trial ' + light}>
        <Motes />
        <Aura perk={u.perk} />
        <Stage player={u} preview={demo} />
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
      <div className="spread">
        <h3>Signature move</h3>
        <Icon id="art/heart" size={24} />
      </div>
      <div className="movesGrid">
        {techniques.map((m, i) => (
          <button
            key={m.id}
            aria-pressed={i === selected}
            onClick={() => {
              choose(i)
              play({ kind: m.id })
            }}
          >
            <Icon id={m.icon} size={36} />
            <strong>{m.name}</strong>
            <small>{tracks[i]}</small>
          </button>
        ))}
      </div>
      <small>
        {has
          ? move.description + ' Tap the heart in camp to play it.'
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
          onClick={() => send('camp', { scene: time, signature: has ? selected : u.signature })}
        >
          {has ? 'Save & equip' : 'Save light'}
        </Button>
      </div>
    </Sheet>
  )
}
