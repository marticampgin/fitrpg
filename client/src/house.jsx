import { useEffect, useRef, useState } from 'react'
import {
  Award,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Download,
  Flame,
  Footprints,
  Medal,
  Play,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { Scape, Toy, move } from './toy-view'
import { useApp, Sheet, Button, Bar, Row } from './ui'
import { rooms, roomIds, cheers } from './places.js'
import { personality } from './identity.js'
import { buildFor } from './physique.js'
import { makePhoto } from './souvenir.js'
import './house.css'

const marks = {
  first: Medal,
  power: Flame,
  road: Footprints,
  spring: Sparkles,
  crew: Users,
  gold: Crown,
}

function TrophyCase({ host, own }) {
  const { u } = useApp()
  const items = own ? u.medals : u.medals.filter((m) => host.medals?.includes(m.key))
  if (!items?.length) return null
  return (
    <section className="honors">
      <div className="spread">
        <h3>Trophy shelf</h3>
        <span>{own ? items.filter((m) => m.earned).length + ' / ' + items.length : host.pal.name}</span>
      </div>
      <div className="badges">
        {items.map(({ key, title, value, goal, hint }) => {
          const Mark = marks[key] || Award
          const earned = !own || value >= goal
          return (
            <div key={key} className={'crestTile ' + key + (earned ? ' won' : '')}>
              <div className="badgeFace">
                <Mark size={26} strokeWidth={2.25} />
              </div>
              <b>{title}</b>
              <small>{earned ? 'Earned' : Math.min(value, goal) + '/' + goal + ' ' + hint}</small>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function FriendActions({ v }) {
  const { u, open, send, busy, notify } = useApp()

  const [cheer, setCheer] = useState(null)
  const friend = u.contacts.find((c) => c.id === v.id)
  if (!friend || (!u.demo && !u.friends.includes(v.id))) return null
  const inv = u.inbox.some((n) => n.type === 'challenge' && n.from === friend.id)
  const sent = friend.invited
  const d = friend.duo
  return (
    <>
      {friend.home && (
        <button className="actBar" onClick={() => open('house', { guest: v.id })}>
          <img src={'/pals/' + friend.home + '.webp'} alt="" />
          Visit {v.pal.name}
          <small>{rooms[friend.home].name}</small>
          <ChevronRight size={17} />
        </button>
      )}
      <div className="line visitLinks">
        <Button small plain onClick={() => open('house', { guest: v.id, mode: 'Together' })}>
          <Camera size={17} />
          Group photo
        </Button>
        <Button small plain onClick={() => open('house', { guest: v.id, mode: 'Compare' })}>
          Compare builds
        </Button>
      </div>
      {!u.demo && (
        <>
          <h3>Send a cheer</h3>
          <div className="trickChoices">
            {Object.entries(cheers).map(([key, title]) => (
              <button
                key={key}
                disabled={busy || !!cheer}
                onClick={() =>
                  send('cheer', { uid: v.id, move: key }, () => {
                    setCheer(key)
                    notify('Cheer sent')
                  })
                }
              >
                {cheer === key ? 'Sent ✓' : title}
              </button>
            ))}
          </div>
          <section className="paired">
            <div className="spread">
              <h3>Seven-day duo</h3>
              <Trophy size={20} />
            </div>
            {d && !d.expired ? (
              <>
                <b>{d.complete ? 'Better together · Trophy earned' : 'Through ' + d.until}</b>
                <small>You · {d.mine}/3</small>
                <Bar val={d.mine} max={3} />
                <small>
                  {v.pal.name} · {d.theirs}/3
                </small>
                <Bar val={d.theirs} max={3} />
              </>
            ) : (
              <>
                <p>
                  {d?.complete
                    ? 'Trophy earned! Ready for another week? '
                    : d?.expired
                      ? 'Your last week ended. '
                      : ''}
                  Each log three training days in a week to earn a trophy. Only counts are shared.
                  Starts on acceptance.
                </p>
                <Button
                  small
                  disabled={busy || sent}
                  onClick={() => send(inv ? 'pair' : 'challenge', { uid: v.id })}
                >
                  {inv ? 'Accept challenge' : sent ? 'Invitation sent' : 'Invite to challenge'}
                </Button>
              </>
            )}
          </section>
        </>
      )}
    </>
  )
}

export function House() {
  const { u, send, modal, open, busy, close, notify } = useApp()
  const guests = u.contacts.filter((v) => u.demo || u.friends.includes(v.id))
  const visitor = guests.find((v) => v.id === modal.guest)
  const host = visitor || u
  const own = host === u
  const [room, selectRoom] = useState(host.home || u.home || 'den')
  const [backdrop, selectBackdrop] = useState(null)
  const [mode, show] = useState(modal.mode || 'Room')
  const [sharing, setSharing] = useState(!!u.openRoom)
  const [invited, invite] = useState(visitor ? [visitor.id] : [])
  const [action, play] = useState(modal.reaction ? move(modal.reaction) : null)
  const [progress, setProgress] = useState(100)
  const [photo, preview] = useState(null)
  const [error, warn] = useState('')
  const [taking, shoot] = useState(false)
  const stage = useRef(null)
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo],
  )
  const compare = mode === 'Compare',
    group = mode === 'Together'
  const place = group ? (backdrop ?? room) : room
  const occasion = rooms[place]
  const attendees =
    group || compare
      ? [u, ...(compare ? (visitor ? [visitor] : []) : guests.filter((v) => invited.includes(v.id)))]
      : [host]
  const medals = own || !visitor?.home ? u.medals?.filter((m) => m.earned).length : host.medals.length
  const frame = (player) => {
    let pal = player.pal
    if (compare) {
      const start = buildFor('auto')
      const body = { ...start }
      const pct = progress / 100
      const end = pal.body || buildFor('balanced')
      const defaults = { power: 0, lean: 0, endurance: 0, agile: 0 }
      if (end.power == null) defaults[end.form === 'slim' ? 'lean' : end.form] = 1
      for (const k of ['power', 'lean', 'endurance', 'agile'])
        body[k] += ((end[k] ?? defaults[k]) - body[k]) * pct
      if (end.contour)
        body.contour = Object.fromEntries(Object.entries(end.contour).map(([k, v]) => [k, v * pct]))
      pal = { ...pal, body, gear: ['loft', 'shorts', 'runner'] }
    }
    // Leave the skateboard in the wardrobe while using the seat or gym.
    if (!group && !compare) pal = { ...pal, gear: pal.gear.filter((id) => id !== 'deck') }
    return pal
  }
  async function capture() {
    warn('')
    shoot(true)
    try {
      const data = await makePhoto(
        stage.current,
        attendees.map((v) => v.pal.name),
        occasion.name,
      )
      if (stage.current) preview(data)
      else URL.revokeObjectURL(data)
    } catch (error) {
      warn(error.message)
    } finally {
      shoot(false)
    }
  }
  const tabs = [...(host.home ? ['Room'] : []), 'Together', ...(!own ? ['Compare'] : [])]
  const choose = (next) => {
    show(next)
    warn('')
    play(null)
    preview(null)
  }
  const here = place === u.home && u.pal.gear.includes(place) && sharing === u.openRoom
  return (
    <Sheet
      title={own ? 'My room' : host.pal.name + ' & ' + u.pal.name}
      onBack={photo ? () => preview(null) : null}
    >
      <div className="tabs houseTabs">
        {tabs.map((name) => (
          <button key={name} onClick={() => choose(name)} aria-pressed={mode === name}>
            {name}
          </button>
        ))}
      </div>
      {photo ? (
        <div className="souvenir">
          <img src={photo} alt="Your Pepstep photo" />
          <div className="line">
            <button onClick={() => preview(null)}>
              <X size={17} />
              Retake
            </button>
            <a download="Pepstep.png" href={photo}>
              <Download size={17} />
              Save photo
            </a>
          </div>
          <small>On mobile you can also press and hold the image.</small>
        </div>
      ) : (
        <>
          <div ref={stage}>
            <Scape gear={[place]} trophies={medals} className={'hangout cast' + attendees.length}>
              <div className="lineup">
                {attendees.map((player) => (
                  <Toy
                    key={player.id}
                    pal={frame(player)}
                    action={action}
                    habit={personality(player.pal.kind).key}
                    passive={compare}
                  />
                ))}
              </div>
              <button
                className="snapControl orb"
                disabled={taking}
                aria-label="Take photo"
                onClick={capture}
              >
                <Camera size={21} />
              </button>
            </Scape>
          </div>
          {error && <small role="alert">{error}</small>}
          {compare ? (
            <section className="compareBodies">
              <div className="spread">
                {attendees.map((p) => (
                  <b key={p.id}>{p.pal.name}</b>
                ))}
              </div>
              <input
                aria-label="Compare builds"
                className="timeline"
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(+e.target.value)}
              />
              <div className="spread">
                <button className="link" onClick={() => setProgress(0)}>
                  Starter
                </button>
                <button className="link" onClick={() => setProgress(100)}>
                  Current
                </button>
              </div>
              <small>
                From the starter shape to each pal’s current look, in matching gear. The slider blends
                the two shapes. Training logs stay private.
              </small>
            </section>
          ) : (
            <>
              <div className="spread">
                <h3>{occasion.name}</h3>
                <button className="link" onClick={capture} disabled={taking}>
                  <Camera size={17} /> Take photo
                </button>
              </div>
              {group ? (
                <>
                  <div className="trickChoices">
                    {[
                      ['hello', 'Wave'],
                      ['record', 'Celebrate'],
                      ['sway', 'Dance'],
                    ].map(([key, label]) => (
                      <button key={key} onClick={() => play(move(key))}>
                        <Play size={14} fill="currentColor" />
                        {label}
                      </button>
                    ))}
                  </div>
                  {guests.length ? (
                    <>
                      <h3>Bring friends · {attendees.length} / 4</h3>
                      <div className="guestPicker">
                        {guests.map((g) => (
                          <button
                            key={g.id}
                            aria-pressed={invited.includes(g.id)}
                            disabled={invited.length >= 3 && !invited.includes(g.id)}
                            onClick={() =>
                              invite(
                                invited.includes(g.id)
                                  ? invited.filter((id) => id !== g.id)
                                  : [...invited, g.id],
                              )
                            }
                          >
                            <img src={'/pals/' + g.pal.kind + '.webp'} alt="" />
                            <span>{g.pal.name}</span>
                            {invited.includes(g.id) && <Check size={15} />}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Row onClick={() => open('friends')}>
                      Add friends for group photos <ChevronRight size={18} />
                    </Row>
                  )}
                  <small>Photos are saved on your device. Nothing is posted to Friends.</small>
                </>
              ) : (
                <div className="trickChoices">
                  <button onClick={() => play(move(occasion.move))}>
                    <Play size={14} fill="currentColor" />
                    {occasion.label}
                  </button>
                  <button onClick={() => play(move(personality(host.pal.kind).key))}>
                    {personality(host.pal.kind, host.pal.gear).label}
                  </button>
                  <button onClick={() => play(move('hello'))}>Wave</button>
                </div>
              )}
              {(own || group) && (
                <div className="roomSelector">
                  {roomIds.map((id) => (
                    <button
                      key={id}
                      aria-pressed={place === id}
                      onClick={() => {
                        if (group) selectBackdrop(id)
                        else {
                          selectRoom(id)
                          selectBackdrop(null)
                        }
                        play(null)
                      }}
                    >
                      <img src={'/pals/' + id + '.webp'} alt="" />
                      {rooms[id].name}
                    </button>
                  ))}
                </div>
              )}
              {own && !group && (
                <>
                  <label className="roomPrivacy">
                    <input
                      type="checkbox"
                      checked={sharing}
                      onChange={(e) => setSharing(e.target.checked)}
                    />
                    Let friends visit and see my badges
                  </label>
                  <Button
                    disabled={busy || here}
                    onClick={() =>
                      send('room', { home: place, openRoom: sharing }, () => {
                        notify('Room saved')
                        close()
                      })
                    }
                  >
                    {here ? 'Current room' : 'Set as home'}
                  </Button>
                </>
              )}
              {!group && <TrophyCase host={host} own={own} />}
            </>
          )}
        </>
      )}
    </Sheet>
  )
}
