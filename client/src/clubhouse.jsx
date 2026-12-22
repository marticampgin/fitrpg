import { useEffect, useMemo, useRef, useState } from 'react'
import { useScreenState } from './navigation'
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Dumbbell,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Image,
  Lock,
  Medal,
  MessageCircle,
  Pencil,
  Play,
  Shuffle,
  Star,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react'
import { useApp, Sheet, Button, Row, Tabs, Character } from './ui'
import { Toy, move } from './toy-view'
import { makePhoto } from './souvenir'
import { Crest, Track } from './club-art'
import {
  relayFor,
  relayHint,
  relayMoves,
  upgrades,
  sharedFeed,
  originalClub,
  crests,
  clubColors,
} from './club.js'
import { aggregate, pretty, shortTime, stamp } from './analytics'
import { detail, shift, trackOf } from './game.js'
import { dateLabel, spanLabel } from './journal.js'
import './clubhouse.css'

function RelayBar({ count }) {
  return (
    <div className="relayScale" aria-hidden>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={count > i ? 'lit' : ''}>
          <i />
          {i === 2 || i === 5 ? (
            <>
              <Flag size={14} fill="currentColor" />
              {i + 1}
            </>
          ) : i === 9 ? (
            <>
              <b>
                <Star size={11} fill="currentColor" />
              </b>
              10
            </>
          ) : null}
        </span>
      ))}
    </div>
  )
}
function RelaySummary({ relay, onClick }) {
  return (
    <button className="relaySummary" onClick={onClick}>
      <div className="spread">
        <h3>Weekly relay</h3>
        <strong>{relay.count} / 10</strong>
      </div>
      <RelayBar count={relay.count} />
      <div className="spread">
        <span>{relayHint(relay)}</span>
        <ChevronRight size={17} />
      </div>
    </button>
  )
}

// Sample one idle frame per worn look. No separate 3D scenes for feed rows.
const portraitOf = ({ id, pal }) => JSON.stringify([id, pal.kind, pal.gear, pal.features, pal.finish])
function portraitFrom(canvas) {
  const thumb = document.createElement('canvas')
  thumb.height = thumb.width = 160
  const size = canvas.width
  thumb
    .getContext('2d')
    .drawImage(canvas, 0.26 * size, 0.04 * size, 0.48 * size, 0.48 * size, 0, 0, 160, 160)
  return thumb.toDataURL('image/webp', 0.94)
}
function Crew({ members, relay, style, replay, pause, start, portraits, save }) {
  const { u, open, notify } = useApp()
  const scene = useRef(null)
  const [shoot, busy] = useState(false)
  const [act, play] = useState(null)
  const [ready, setReady] = useState(false)
  const guests = members.length
    ? Array.from(
        { length: Math.min(2, members.length) },
        (_, i) => members[(i + start) % members.length],
      )
    : []
  const lineup = guests.length === 2 ? [guests[0], u, guests[1]] : [u, ...guests]
  const ids = lineup.map((v) => v.id).join('.')
  useEffect(() => play(null), [ids])
  useEffect(() => {
    const stage = scene.current
    const loaded = () =>
      setReady(!stage.querySelector('[data-rig="loading"], .clubPlate:not([data-ready="true"])'))
    const observer = new MutationObserver(loaded)
    observer.observe(stage, {
      attributes: true,
      attributeFilter: ['data-rig', 'data-ready'],
      subtree: true,
    })
    loaded()
    return () => observer.disconnect()
  }, [ids])
  const launch = (key) => play(move(key))
  useEffect(() => {
    if (replay) launch(replay.kind)
  }, [replay])
  const actions = useMemo(
    () =>
      Array.from(
        { length: 3 },
        (_, i) => act && { ...act, at: act.at + (act.kind === 'crowdwave' ? 265 * i : 0) },
      ),
    [act],
  )
  const latest = relay?.best || relayMoves[0]
  async function capture() {
    busy(true)
    try {
      const url = await makePhoto(
        scene.current,
        lineup.map((v) => v.pal.name),
        u.clan?.name || 'Training pals',
      )
      if (scene.current) open('team', { page: 'photo', url })
      else URL.revokeObjectURL(url)
    } catch (err) {
      notify(err.message)
    } finally {
      busy(false)
    }
  }
  return (
    <div
      className="crewStage"
      data-count={lineup.length}
      style={{ '--signal': clubColors[style.color][1] }}
    >
      <div ref={scene} className="crewArt">
        <Track style={style} tier={relay?.tier || 0} />
        {lineup.map((p, i) => (
          <div className={'crewPal slot' + i} key={p.id} data-buddy={p.id}>
            <Toy
              pal={p.pal}
              portraitKey={portraits[portraitOf(p)] ? null : portraitOf(p)}
              onPortrait={(canvas) => {
                const thumb = portraitFrom(canvas)
                save((old) => ({ ...old, [portraitOf(p)]: thumb }))
              }}
              paused={pause}
              action={actions[i]}
              passive
              ambientOffset={i * 0.81}
              facing={lineup.length > 1 && i === lineup.length - 1 ? -0.345 : 0.253}
            />
          </div>
        ))}
        {act && (
          <div key={act.at} aria-hidden className="crewBurst">
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={{
                  '--x': (i % 2 ? 1 : -1) * (26 + (i % 7) * 5) + 'cqw',
                  '--y': -(6 + (i % 9) * 4) + 'cqw',
                  '--spin': i * 97 + 'deg',
                  '--wait':
                    (act.kind === 'stepout' ? 2.48 : act.kind === 'crowdwave' ? 1.36 : 0.73) +
                    (i % 5) * 0.065 +
                    's',
                }}
              />
            ))}
          </div>
        )}
      </div>
      <button
        className="takeCrew"
        aria-label="Take club photo"
        disabled={shoot || !ready}
        onClick={capture}
      >
        <Image size={20} />
      </button>

      <button className="danceCrew" disabled={!ready} onClick={() => launch(latest.key)}>
        <Play size={15} fill="currentColor" />
        Play crew move
      </button>
    </div>
  )
}

function Activity({ post, portrait }) {
  const { u, busy, send, open } = useApp()
  const { player: v, session: w } = post
  const [expanded, show] = useState(false)
  const own = v.id === u.id
  const Exercise = [Dumbbell, Footprints, Flower2][trackOf(w.items[0])]
  const stats = aggregate([w])
  const figures = [
    stats.distance ? pretty(stats.distance) + ' km' : null,
    stats.reps ? pretty(stats.reps) + ' reps' : null,
    stats.time ? shortTime(stats.time) : null,
  ].filter(Boolean)
  return (
    <article className="crewPost">
      <div className="crewPostRow">
        <button
          className="crewPic"
          aria-label={own ? 'My pal' : 'View ' + v.name + ' and ' + v.pal.name}
          onClick={() => open(own ? 'growth' : 'person', { v })}
        >
          {portrait ? (
            <img className="palFace liveFace" alt="" src={portrait} />
          ) : (
            <Character player={v} portrait />
          )}
        </button>
        <button className="crewDetails" aria-expanded={expanded} onClick={() => show(!expanded)}>
          <span>
            {own ? 'You' : v.pal.name} shared{' '}
            <small>{w.date === u.today ? 'today' : stamp(w.date)}</small>
          </span>
          <b>
            <Exercise size={19} />
            {w.name}
          </b>
          <small>
            {figures.join(' · ') || w.items.length + ' exercises'}
            <ChevronDown size={14} />
          </small>
        </button>
        {own ? (
          <span className="flameCount" aria-label={w.flames + ' flames'}>
            <Flame size={21} />
            {w.flames}
          </span>
        ) : (
          <button
            className="flameCount"
            aria-label={'Flame for ' + v.pal.name + ' · ' + w.name}
            aria-pressed={w.lit}
            disabled={busy}
            onClick={() => send('flame', { uid: v.id, id: w.id, on: !w.lit }, () => {})}
          >
            <Flame size={21} fill="currentColor" />
            {w.flames}
          </button>
        )}
      </div>
      {expanded && (
        <div className="crewExercises">
          <small>
            {v.name} · {dateLabel(w.date)}
          </small>
          {w.items.map((row, i) => (
            <div key={i}>
              <b>{row.name}</b> {detail(row)}
            </div>
          ))}
          {own ? (
            <Row onClick={() => open('log', { edit: u.workouts.find((x) => x.id === w.id) })}>
              Edit or stop sharing
            </Row>
          ) : (
            <Button small onClick={() => open('log', { items: w.items })}>
              Try this routine <ArrowRight size={16} />
            </Button>
          )}
        </div>
      )}
    </article>
  )
}

function TeamFeed({ portraits }) {
  const { u, open } = useApp()
  const [limit, more] = useState(8)
  const posts = useMemo(() => sharedFeed(u), [u])
  return (
    <div className="crewFeed">
      {posts.slice(0, limit).map((post) => (
        <Activity
          key={post.player.id + ':' + post.session.id}
          post={post}
          portrait={portraits[portraitOf(post.player)]}
        />
      ))}
      {posts.length > limit && (
        <button className="link" onClick={() => more(limit + 8)}>
          Show more
        </button>
      )}
      {!posts.length && (
        <div className="crewQuiet">
          <Flame size={26} />
          <h3>No shared workouts yet</h3>
          <p>Share a session from your training log to celebrate it here.</p>
          <Button small onClick={() => open('log')}>
            Log workout
          </Button>
        </div>
      )}
      <small>
        Only workouts shared with friends and club members appear here. Effort and notes stay private.
      </small>
    </div>
  )
}
function Network({ Person, portraits }) {
  const { u, open } = useApp()
  const inside = (v) => u.demo || u.clan?.members.includes(v.id)
  const others = u.contacts.filter((v) => !inside(v))
  return (
    <div className="network">
      <div className="spread">
        <h3>{u.clan ? 'Members' : 'Friends'}</h3>
        <button className="link" onClick={() => open('friends')}>
          <UserPlus size={17} />
          {u.clan ? 'Friends' : 'Add friend'}
        </button>
      </div>
      {u.contacts.filter(inside).map((v) => (
        <Person key={v.id} v={v} portrait={portraits[portraitOf(v)]} />
      ))}
      {u.clan && (
        <div className="item">
          {portraits[portraitOf(u)] ? (
            <img className="palFace" alt="" src={portraits[portraitOf(u)]} />
          ) : (
            <Character player={u} portrait />
          )}
          <div>
            <strong>{u.name} · You</strong>
            <small>{u.clan.owner === u.id ? 'Founder' : u.pal.name}</small>
          </div>
        </div>
      )}
      {u.clan && others.length > 0 && <h3>Other friends</h3>}
      {others.map((v) => (
        <Person key={v.id} v={v} portrait={portraits[portraitOf(v)]} />
      ))}
      {!u.clan && !others.length && (
        <p>
          Add a friend by username to visit each other’s rooms, send cheers or take on a seven-day duo.
        </p>
      )}
      {u.clan && !u.demo && (
        <Row onClick={() => open('join')}>
          {u.id === u.clan.owner ? 'Invite members' : 'Membership'}
        </Row>
      )}
    </div>
  )
}

export function Clubhouse({ Person, Chat }) {
  const { u, open, modal } = useApp()
  const c = u.clan,
    owner = c?.owner === u.id
  const [tab, select] = useScreenState('clubTab', () =>
    c || u.shared.length || u.contacts.some((v) => v.shared.length) ? 0 : 1,
  )
  const [replay, setReplay] = useState(null)
  const [start, cycle] = useScreenState('lineup', 0)
  const [portraits, save] = useState({})
  const style = c?.style || originalClub
  const crew = u.contacts.filter((v) => !c || u.demo || c.members.includes(v.id))
  const relay = relayFor(u)
  const title = c?.name || 'Training pals'
  function perform(kind) {
    setReplay(move(kind))
    window.scrollTo(0, 0)
  }
  return (
    <div className="clan crewPage">
      <div className="crewLeft">
        <div className="crewTitle">
          <Crest style={style} laurel={relay?.tier >= 3} />
          <div>
            <h2>{title}</h2>
            <span>
              {crew.length + 1}{' '}
              {c ? (crew.length ? 'members' : 'member') : crew.length ? 'pals' : 'pal'}
            </span>
          </div>
          {crew.length > 2 && (
            <button aria-label="Switch lineup" onClick={() => cycle(start + 1)}>
              <Shuffle size={18} />
            </button>
          )}
          {owner && !crew.length && tab !== 1 && (
            <button aria-label="Invite members" onClick={() => open('join')}>
              <UserPlus size={20} />
            </button>
          )}
          {c && (
            <button
              aria-label={owner ? 'Club settings' : 'Membership settings'}
              onClick={() => (owner ? open('team', { page: 'identity' }) : open('join'))}
            >
              {owner ? <Pencil size={20} /> : <Users size={20} />}
            </button>
          )}
          {!c && (
            <button aria-label="Find friends" onClick={() => open('friends')}>
              <UserPlus size={21} />
            </button>
          )}
        </div>
        <Crew
          portraits={portraits}
          save={save}
          start={start}
          members={crew}
          style={style}
          relay={relay}
          replay={replay}
          pause={!!modal}
        />
        {c ? (
          <RelaySummary relay={relay} onClick={() => open('team', { page: 'relay', perform })} />
        ) : (
          <button className="joinCrew" onClick={() => open('join')}>
            <Flag size={23} />
            <span>
              <strong>Create or join a club</strong>
              <small>Build a rooftop together and unlock crew moves.</small>
            </span>
            <ChevronRight size={21} />
          </button>
        )}
      </div>
      <section className="crewRight">
        <Tabs
          options={c ? ['Activity', 'Members', 'Chat'] : ['Activity', 'Friends']}
          value={tab}
          set={select}
        />
        {tab === 0 ? (
          <TeamFeed portraits={portraits} />
        ) : tab === 1 || !c ? (
          <Network portraits={portraits} Person={Person} />
        ) : u.demo ? (
          <div className="crewQuiet">
            <MessageCircle />
            <h3>Club chat</h3>
            <p>Join a private club to swap routines and plan your next workout.</p>
          </div>
        ) : (
          <div className="crewChat stack">
            <Chat />
            {c.messages.length === 0 && <p>Start a conversation with your club.</p>}
          </div>
        )}
        <div className="crewFoot">
          <button className="link" onClick={() => open('house', { mode: 'Together' })}>
            <Image size={16} /> Group photo
          </button>
          {u.demo ? (
            <button className="link" onClick={() => open('auth')}>
              Create account or sign in
            </button>
          ) : (
            tab !== 1 && (
              <button className="link" onClick={() => open('friends')}>
                <UserPlus size={16} />
                Add friend
              </button>
            )
          )}
        </div>
        {u.demo && tab === 0 && (
          <div className="demoGuides">
            <small>Demo club · Meet {crew[start % crew.length].pal.name}</small>
            <button className="link" onClick={() => open('person', { v: crew[start % crew.length] })}>
              View
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Identity() {
  const { u, send, open, busy, notify, close } = useApp()
  const c = u.clan
  const [look, update] = useState(c.style || originalClub)
  const [version] = useState(c.styleVersion || 0)
  const tier = relayFor(u).tier
  return (
    <Sheet title="Club settings">
      <div className="clubIdentity">
        <div className="crestScene">
          <Track style={look} tier={Math.max(tier, 1)} />
          <Crest style={look} laurel={tier >= 3} />
        </div>
        <h3>Club badge</h3>
        <div className="crestOptions">
          {Object.entries(crests).map(([id, label]) => (
            <button
              key={id}
              aria-pressed={look.crest === id}
              onClick={() => update({ ...look, crest: id })}
            >
              <Crest style={{ ...look, crest: id }} />
              {label}
            </button>
          ))}
        </div>
        <h3>Team colors</h3>
        <div className="teamColors">
          {Object.entries(clubColors).map(([color, [label, ink, rim, bg]]) => (
            <button
              key={color}
              aria-pressed={look.color === color}
              onClick={() => update({ ...look, color })}
            >
              <i
                style={{
                  background:
                    'linear-gradient(130deg,' + ink + ' 0 34%,' + rim + ' 35% 64%,' + bg + ' 65%)',
                }}
              />
              {label}
            </button>
          ))}
        </div>
        <small>
          {u.demo ? 'Try it in your own demo club.' : 'This changes the look for every club member.'}{' '}
          {tier < 1 ? 'Pennants appear after three club days.' : ''}
        </small>
        <Button
          disabled={busy}
          onClick={() =>
            send('clubStyle', { version, club: c.id, ...look }, () => {
              close()
              notify('Club look saved')
            })
          }
        >
          Save club look
        </Button>
        {!u.demo && (
          <Row onClick={() => open('join')}>
            <Copy size={18} />
            Manage club
          </Row>
        )}
      </div>
    </Sheet>
  )
}
function Relay() {
  const { u, modal, close, open } = useApp()
  const c = u.clan
  const r = relayFor(u)
  const [tab, select] = useState(0)
  const weeks = Object.entries(c.weeks)
    .filter(([week]) => week < r.week)
    .sort(([a], [b]) => b.localeCompare(a))
  const [limit, more] = useState(8)
  return (
    <Sheet title="Weekly relay">
      <div className="relaySheet">
        <div className="spread">
          <h3>{c.name}</h3>
          <b>{r.count} / 10</b>
        </div>
        <small>
          {spanLabel(r.week, shift(r.until, 1))} · {r.days} from you
        </small>
        <RelayBar count={r.count} />
        <Tabs options={['This week', 'Rooftop', 'History']} value={tab} set={select} />
        {tab === 0 ? (
          <>
            <p>
              Each member adds one step per training date. Private workouts count. Only the club total
              is shown.
            </p>
            {relayMoves.slice(1).map((m) => {
              const unlocked = m.days <= r.record
              return (
                <button
                  className="relayStep"
                  key={m.key}
                  disabled={!unlocked}
                  onClick={() => {
                    close()
                    modal.perform(m.key)
                  }}
                >
                  <i>{m.days <= r.count ? <Check /> : m.days}</i>
                  <span>
                    <strong>{m.title}</strong>
                    <small>{m.reward}</small>
                  </span>
                  {unlocked ? <Play fill="currentColor" size={18} /> : <Lock size={17} />}
                </button>
              )
            })}
            <small>
              A move stays playable if you reached its flag in any recorded week. The bonus applies once
              per week when you contribute.
            </small>
            {r.trained ? (
              <b>You’ve added today’s step.</b>
            ) : (
              <Button onClick={() => open('log')}>Log workout</Button>
            )}
          </>
        ) : tab === 1 ? (
          <>
            <div className="spread">
              <h3>Rooftop upgrades</h3>
              <b>{c.total} club days</b>
            </div>
            {upgrades.map(({ title, days }, i) => (
              <div key={title} className="relayStep" data-won={i <= r.tier}>
                <i>{i <= r.tier ? <Award /> : <Lock size={18} />}</i>
                <span>{title}</span>
                <small>{days ? days + ' days' : 'Starter'}</small>
              </div>
            ))}
            <small>
              All training dates contributed by current members count. Corrections and changes in
              membership update the rooftop.
            </small>
          </>
        ) : (
          <>
            <div className="spread">
              <h3>{c.wins} weeks won</h3>
              <b>Best · {r.record} days</b>
            </div>
            {!weeks.length && <p>Past weeks will appear here after the first relay.</p>}
            {weeks.slice(0, limit).map(([date, total]) => (
              <div key={date} className="relayStep" data-won={total >= 10}>
                <i>{total >= 10 ? <Trophy /> : <Medal />}</i>
                <span>{spanLabel(date, shift(date, 7))}</span>
                <b>{total} / 10</b>
              </div>
            ))}
            {weeks.length > limit && (
              <button className="link" onClick={() => more(limit + 8)}>
                Earlier weeks
              </button>
            )}
          </>
        )}
      </div>
    </Sheet>
  )
}

export function ClubPanel() {
  const { modal } = useApp()
  const url = modal.url
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  if (modal.page === 'photo')
    return (
      <Sheet title="Club photo">
        <img className="teamPhoto" alt="Your pals on the club track" src={url} />
        <a className="btn" href={url} download="Pepstep-club.png">
          <Download size={18} /> Save photo
        </a>
        <small>Save a copy on your device or press and hold the photo.</small>
      </Sheet>
    )
  return modal.page === 'identity' ? <Identity /> : <Relay />
}
