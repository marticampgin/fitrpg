import { paths, prizes, thresholds, forms, rankFor, fireside, trained, stories } from './evolution'
import { Drake } from './drake'
import { RegaliaIcon } from './regalia'
import { techniques } from './techniques'
import { crossings, trails } from './trails'
import { bonds } from './bond'
import { useState } from 'react'
import { Bar, Button, Icon, Link, Sheet, Tabs, useApp } from './ui'
import { Aura, Stage } from './actor'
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
        const evolution = thresholds.indexOf(days[i].size)
        if (crossings.includes(days[i].size))
          entries.push(
            trails[i].name + ' · Stop ' + (crossings.indexOf(days[i].size) + 1) + ' unlocked',
          )
        if (days[i].size === thresholds[1])
          entries.push(techniques[i].spirit + ' joined ' + techniques[i].name)
        if (evolution >= 0) entries.push(prizes[i][evolution] + ' earned')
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
    const form = forms.find((f) => f.days === log.length + 1)
    if (form) entries.push(u.dragon.name + ' became a ' + form.name)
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
        <span>
          {p.days} training {p.days === 1 ? 'day' : 'days'}
        </span>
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
            threshold = [1, 3, 5, 12, 15, 30].find((t) => t > value) ?? 30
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
      <Link onClick={() => setTab(-1)}>Explore {paths[track]} rewards</Link>
      <small>These game traits track participation. See Training for performance records.</small>
    </>
  )
}
function Path({ u, track, choose, preview, tryOn, wear, showTraits }) {
  const { open, busy, session } = useApp()
  const v = fireside(u),
    days = u.progress.attributes[track],
    rank = rankFor(days)
  const next = preview ?? (rank < 4 ? rank + 1 : 4),
    gap = thresholds[next - 1] - days
  const showing = preview !== null
  const same = u.look.rank === next && u.look.track === track
  const label = prizes[track][next - 1]
  const [page, turn] = useState(0)
  const tales = stories(u, v)
  const tale = tales[page % tales.length]
  return (
    <section className="lineage">
      <div className="spread">
        <h3>
          <Icon id={symbols[track]} size={29} />
          {paths[track]}
        </h3>
        <strong>
          {days} {days === 1 ? 'day' : 'days'}
        </strong>
      </div>
      <div className="pathOptions">
        {tracks.map((name, i) => (
          <button key={name} className="pixel" aria-pressed={i === track} onClick={() => choose(i)}>
            <Icon id={symbols[i]} size={26} />
            {name}
          </button>
        ))}
      </div>
      <div className="evolveSteps" style={{ '--done': (Math.max(0, rank - 1) * 100) / 3 + '%' }}>
        {thresholds.map((t, i) => (
          <button
            key={t}
            aria-pressed={preview === i + 1}
            aria-label={'Preview ' + prizes[track][i]}
            onClick={() => tryOn(preview === i + 1 ? null : i + 1)}
            className={days >= t ? 'earned' : ''}
          >
            <span>
              {i === 3 ? <Icon id="art/star" size="100%" /> : <RegaliaIcon track={track} part={i} />}
            </span>
            <strong>Day {t}</strong>
            <small>
              {days >= t
                ? u.look.track === track && u.look.rank === i + 1
                  ? 'Wearing'
                  : 'Earned'
                : 'Preview'}
            </small>
          </button>
        ))}
      </div>
      <div className="pathCaption" aria-live="polite">
        {showing && gap <= 0 && (
          <strong>
            {label} · {same ? 'Wearing' : 'Earned'}
          </strong>
        )}
        {gap > 0 ? (
          <p>
            {gap} more {tracks[track]} {gap === 1 ? 'day' : 'days'} for <b>{label}</b>
          </p>
        ) : (
          !showing && <p>All four {paths[track]} looks earned.</p>
        )}
        {showing && (
          <div className="pair">
            <Button small plain onClick={() => tryOn(null)}>
              End preview
            </Button>
            {gap <= 0 && !same ? (
              <Button small disabled={busy} onClick={() => wear(preview)}>
                Wear this look
              </Button>
            ) : (
              <Button small plain onClick={showTraits}>
                View trait
              </Button>
            )}
          </div>
        )}
        {(!days || showing) && <small>{disciplines[track]} count once per day.</small>}
      </div>
      <div className="trainPath">
        {trained(u.workouts, u.today, track) && (
          <small>Today’s {tracks[track]} point is yours. The next one counts on a new day.</small>
        )}
        <Button plain small onClick={() => open('live', { track })}>
          <Icon id="art/dumbbell" size={23} />
          {session ? 'Resume live workout' : 'Train ' + tracks[track]}
        </Button>
      </div>
      <section className="hearth">
        <button onClick={() => open('companion')} aria-label={'Check on ' + u.dragon.name}>
          <Drake hue={u.dragon.hue} form={u.dragon.form} key={page} pose={tale.pose} />
        </button>
        <div>
          <h3>By the fire</h3>
          <p aria-live="polite" key={page}>
            “{tale.story}”
          </p>
          {tale.memory && (
            <Link onClick={() => open('day', { date: tale.date })}>
              {tale.when} · {tale.memory}
            </Link>
          )}
        </div>
        {tales.length > 1 && (
          <button aria-label="Tell me more" className="moreTales" onClick={() => turn(page + 1)}>
            <span>
              {(page % tales.length) + 1} / {tales.length}
            </span>
            <strong>Tell me more</strong>
            <img className="east" width="13" src="/art/arrow.webp" alt="" />
          </button>
        )}
      </section>
      <div className="nature">
        <strong>
          {u.name} · {v.name}
        </strong>
        <p>
          {!v.days
            ? 'The way you train will shape how you both act at camp.'
            : v.days === 1
              ? v.index === 3
                ? 'You mixed traits on your first day.'
                : 'Your first day included ' + tracks[v.index] + '.'
              : v.index === 3
                ? 'Several traits share the lead across your last ' + v.days + ' training days.'
                : tracks[v.index] +
                  ' appeared on ' +
                  v.high +
                  ' of your last ' +
                  v.days +
                  ' training days.'}{' '}
          {v.days > 0 ? 'We take our cues from your eight most recent training days.' : ''}
        </p>
      </div>
      <button className="techSelect" onClick={() => open('scenery', { track, play: true })}>
        <i className={'spiritIcon ' + techniques[track].id}>
          <i className="spriteFx" />
        </i>
        <span>
          <strong>{techniques[track].spirit}</strong>
          <small>
            {days >= thresholds[1]
              ? 'See it with ' + techniques[track].name
              : 'Joins ' +
                techniques[track].name +
                ' at ' +
                thresholds[1] +
                ' ' +
                tracks[track] +
                ' days'}
          </small>
        </span>
        <img width="13" className="east" alt="" src="/art/arrow.webp" />
      </button>
      <div className="outfit">
        <strong>
          {u.look.rank ? prizes[u.look.track][u.look.rank - 1] : 'Original outfit'} ·{' '}
          {u.look.follow ? 'Automatic' : 'Chosen'}
        </strong>
        <p>
          Automatic follows your strongest trait. Tap a milestone to preview it or choose an earned
          look.
        </p>
        <div className="pair">
          <Button plain small disabled={u.look.follow || busy} onClick={() => wear(null)}>
            Automatic
          </Button>
          <Button
            plain
            small
            disabled={(!u.look.rank && !u.look.follow) || busy}
            onClick={() => wear(0)}
          >
            Original outfit
          </Button>
        </div>
      </div>
    </section>
  )
}

export function Growth() {
  const { u, open, send, modal } = useApp(),
    p = u.progress
  const [tab, change] = useState(modal.tab ?? -1),
    [track, setTrack] = useState(modal.track ?? u.look.track),
    [preview, tryOn] = useState(modal.preview ?? null)
  const model = preview !== null ? { ...u, look: { track, rank: preview } } : u
  function setTab(i) {
    change(i)
    tryOn(null)
  }
  function wear(rank) {
    send('look', { track, rank, follow: rank === null }, (next) => {
      tryOn(null)
      setTrack(next.look.track)
      document.querySelector('dialog')?.scrollTo(0, 0)
    })
  }
  return (
    <Sheet title="Character" action={<Link onClick={() => open('character')}>Edit character</Link>}>
      <div className="identity">
        <div className="showcase gallery">
          <Aura perk={u.perk} />
          <Stage
            key={track + '-' + preview}
            player={model}
            controls
            onCompanion={() => open('companion')}
          />
        </div>
        <h2>{u.name}</h2>
        <strong>
          {preview !== null
            ? 'Preview · ' + prizes[track][preview - 1]
            : 'Lv. ' + p.level + ' · ' + u.focus}
        </strong>
        <Tabs
          options={['Path', 'Traits', 'Perks', 'History', 'Bond']}
          value={tab + 1}
          set={(i) => (i === 4 ? open('companion') : setTab(i - 1))}
        />
      </div>
      {tab === -1 ? (
        <Path
          showTraits={() => setTab(0)}
          u={u}
          track={track}
          preview={preview}
          tryOn={tryOn}
          choose={(i) => {
            setTrack(i)
            tryOn(rankFor(p.attributes[i]) || 1)
          }}
          wear={wear}
        />
      ) : tab === 0 ? (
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
