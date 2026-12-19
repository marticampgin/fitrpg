import { techniques } from './techniques'
import { bonds } from './bond'
import { useState } from 'react'
import { Bar, Button, Icon, Link, Sheet, Tabs, useApp } from './ui'
import { Aura, Stage, mood } from './actor'
import { tracks, perks, trackOf, levelCost } from './game'
const symbols = ['sword', 'boot', 'lotus']
const disciplines = [
  'Strength, calisthenics and other activities',
  'Running, walking, cycling and other cardio',
  'Mobility, yoga and stretching',
]
const datestr = (date) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
function milestones(u) {
  let level = 1,
    xp = 0
  const days = [new Set(), new Set(), new Set()],
    log = []
  for (const date of Object.keys(u.progress.xpByDay).sort()) {
    const workouts = u.workouts.filter((w) => w.date === date)
    const moves = workouts.flatMap((w) => w.items)
    let entries = []
    for (let i = 0; i < 3; i++)
      if (moves.some((a) => trackOf(a) === i)) {
        days[i].add(date)
        const unlocked = perks.find((p) => p.track === i && p.need === days[i].size)
        if (unlocked) entries.push(unlocked.name + ' unlocked')
        if (days[i].size === 1)
          entries.push('First ' + tracks[i].toLowerCase() + ' point', techniques[i].name + ' learned')
      }
    xp += u.progress.xpByDay[date]
    while (xp >= levelCost(level)) {
      xp -= levelCost(level)
      level++
      entries.unshift('Level ' + level)
    }
    const bond = bonds.find((b) => b.days === log.length + 1)
    if (bond) entries.push(u.dragon.name + ' · ' + bond.name)
    if (!log.length) entries.push('Glacier plate earned')
    if (log.length === 4) entries.push('Sunken Gate cleared')
    log.push({
      date,
      entries,
      names: workouts.map((w) => w.name).join(' · '),
      xp: u.progress.xpByDay[date],
    })
  }
  return log.reverse()
}
function History({ u }) {
  const { open } = useApp()
  const [only, setOnly] = useState(true)
  const [limit, more] = useState(12)
  const log = milestones(u).filter((e) => !only || e.entries.length)
  return (
    <>
      <div className="spread">
        <h3>Chronicle</h3>
        <button className="link" onClick={() => setOnly(!only)}>
          {only ? 'All training days' : 'Milestones only'}
        </button>
      </div>
      {!log.length && <p>Your first entry will appear after you save a workout.</p>}
      <div className="chronicle">
        {log.slice(0, limit).map((e) => (
          <button key={e.date} onClick={() => open('day', { date: e.date })}>
            <Icon id={e.entries.length ? 'art/star' : 'art/dumbbell'} size={28} />
            <div>
              <small>{datestr(e.date)}</small>
              {e.entries.map((x) => (
                <strong key={x}>{x}</strong>
              ))}
              <p>{e.names}</p>
            </div>
            <b>+{e.xp} XP</b>
          </button>
        ))}
      </div>
      {log.length > limit && (
        <Button plain onClick={() => more(limit + 12)}>
          Earlier entries
        </Button>
      )}
    </>
  )
}
function Attributes({ u, track, setTrack, setTab }) {
  const { open } = useApp()
  const p = u.progress
  const sessions = u.workouts
    .filter((w) => w.items.some((a) => trackOf(a) === track))
    .sort((a, b) => b.date.localeCompare(a.date))
  const latest = sessions[0]
  const points = p.attributes[track]
  const next = perks.find((x) => x.track === track && x.need > points)
  return (
    <>
      <div className="spread">
        <h3>Growth</h3>
        <span>{p.days} training days</span>
      </div>
      <Bar val={p.xp} max={p.target} gold />
      <div className="spread">
        <small>
          {p.xp} / {p.target.toLocaleString()} XP
        </small>
        <span className="goldText">Lv. {p.level + 1}</span>
      </div>
      <div className="traitList">
        {tracks.map((label, i) => {
          let value = p.attributes[i],
            threshold = perks.find((k) => k.track === i && k.need > value)?.need ?? 12
          return (
            <button aria-pressed={i === track} key={label} onClick={() => setTrack(i)}>
              <Icon id={symbols[i]} size={36} />
              <strong>{label}</strong>
              {value}
              <Bar val={value} max={threshold} />
            </button>
          )
        })}
      </div>
      <p>
        {disciplines[track]} earn one {tracks[track].toLowerCase()} point per active day.
      </p>
      <button className="techSelect" onClick={() => open('scenery', { track })}>
        <Icon id={symbols[track]} size={30} />
        <span>
          <strong>{techniques[track].name}</strong>
          <small>
            {!points
              ? 'Learn at 1 point'
              : u.signature === track
                ? 'Equipped · tap the heart in camp'
                : 'Learned · equip at the campfire'}
          </small>
        </span>
        <img className="east" width="13" src="/art/arrow.webp" alt="" />
      </button>
      {latest && (
        <button className="lastSession" onClick={() => open('day', { date: latest.date })}>
          <small>
            {datestr(latest.date)} · {latest.name}
          </small>
          <Icon id="art/journal" size={22} />
        </button>
      )}
      <div className="spread">
        <h3>
          {next
            ? next.need -
              points +
              ' more ' +
              (next.need - points === 1 ? 'day' : 'days') +
              ' for ' +
              next.name
            : 'Both perks unlocked'}
        </h3>
        <Link onClick={() => setTab(1)}>Perks</Link>
      </div>
      <small>These game traits track participation. See Training for performance records.</small>
    </>
  )
}
export function Growth() {
  const { u, open, send, modal } = useApp(),
    p = u.progress
  const [tab, setTab] = useState(modal.tab || 0),
    [track, setTrack] = useState(modal.track ?? p.attributes.indexOf(Math.max(...p.attributes)))
  return (
    <Sheet title="Character">
      <div className="showcase gallery">
        <Aura perk={u.perk} />
        <Stage player={u} controls />
        <button className="heroCaption" onClick={() => open('character')}>
          <h2>
            {u.name}
            <Icon id="art/pencil" size={19} />
          </h2>
          <span>
            Lv. {p.level} · {p.focus}
          </span>
        </button>
      </div>
      <div className="spread">
        <strong>{mood(u)}</strong>
        <Link onClick={() => open('character')}>Edit character</Link>
      </div>
      <Tabs
        options={['Traits', 'Perks', 'History', 'Bond']}
        value={tab}
        set={(i) => (i === 3 ? open('companion') : setTab(i))}
      />
      {tab === 0 ? (
        <Attributes u={u} track={track} setTrack={setTrack} setTab={setTab} />
      ) : tab === 1 ? (
        <>
          <p>Choose one camp effect. Each training day counts once per trait.</p>
          <div>
            {perks.map((k) => {
              const has = p.perks.includes(k.key),
                active = u.perk === k.key
              return (
                <div key={k.key} className="item perkRow">
                  <Icon id={k.icon} size={44} />
                  <div>
                    <strong>{k.name}</strong>
                    <small>{k.effect}</small>
                    <small className="goldText">
                      {tracks[k.track]} · {Math.min(k.need, p.attributes[k.track])}/{k.need} days
                    </small>
                  </div>
                  {has ? (
                    <Button
                      small
                      plain={active}
                      onClick={() =>
                        send('perk', { key: active ? null : k.key }, () => {
                          document.querySelector('dialog')?.scrollTo(0, 0)
                        })
                      }
                    >
                      {active ? 'Remove' : 'Activate'}
                    </Button>
                  ) : (
                    <span className="muted">Locked</span>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <History u={u} />
      )}
    </Sheet>
  )
}
