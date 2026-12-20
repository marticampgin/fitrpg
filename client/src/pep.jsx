import { useState } from 'react'
import {
  Home,
  Users,
  ShoppingBag,
  Dumbbell,
  Shirt,
  Play,
  UserRound,
  Star,
  Bell,
  Plus,
  ChevronRight,
  Apple,
  Footprints,
  Check,
  Lock,
  Sparkles,
  AudioLines,
  Binoculars,
  HandMetal,
  Heart,
  Flower2,
  RotateCcw,
  Rotate3D,
  CalendarDays,
  Hand,
  Pencil,
  Sun,
  CloudMoon,
  Snowflake,
  Bubbles,
  NotebookText,
} from 'lucide-react'
import { useApp, Sheet, Button, Bar, Row, Field, Select, weekData } from './ui'
import { Scape, Toy, move } from './toy-view'
import { tracks, shift, monday, trackOf } from './game'
import {
  buildFor,
  builds,
  species,
  sections,
  goods,
  good,
  hasStreetRig,
  collections,
  featuredLooks,
  signatures,
  learned,
  trainingKits,
  owned,
  mix,
  toggle,
  cost,
  tricks,
  gates,
  lines,
} from './closet'
import { forecast } from './forecast'
import { temperament } from './evolution'

const scenes = ['loft', 'city', 'plaza', 'park', 'beach', 'court', 'snow']
const shopLooks = [...featuredLooks, ...collections.filter((look) => !featuredLooks.includes(look))]
const moods = ['Strong', 'Speedy', 'Chill', 'All-rounder', 'Curious']
const symbols = [Dumbbell, Footprints, Flower2]
const habits = (u) => {
  const track = temperament(u.workouts).index
  if (hasStreetRig(u.pal.kind)) {
    if (u.pal.idle) return u.pal.idle
    if (u.progress.attributes[track] >= 3) return signatures[track].key
  }
  return tricks[track] || 'hello'
}
const wording = lines.map(([name]) => name)
function Coin({ n }) {
  return (
    <span className="currency">
      <i>
        <Star size={13} fill="currentColor" />
      </i>
      {n.toLocaleString('en-US')}
    </span>
  )
}
export function PepBar() {
  const { u, open, go, page } = useApp()
  return (
    <>
      <div className={'pepBar ' + (page === 'Camp' ? 'overlay' : '')}>
        <button className="pepLogo" onClick={() => go('Camp')}>
          pepstep
          <i />
        </button>
        <button aria-label="Coin balance and shop" onClick={() => go('Shop')}>
          <Coin n={u.progress.coins} />
        </button>
        {u.inbox.length > 0 && (
          <button className="orb alert" aria-label="Notifications" onClick={() => open('inbox')}>
            <Bell />
          </button>
        )}
        <button className="orb" aria-label="Profile and account" onClick={() => open('profile')}>
          <UserRound fill="currentColor" />
        </button>
      </div>
      <div className="pepNav" role="navigation">
        {[
          [Home, 'Home', 'Camp'],
          [Dumbbell, 'Training', 'Training'],
          [Users, 'Friends', 'Clan'],
          [ShoppingBag, 'Shop', 'Shop'],
        ].map(([Icon, label, key]) => (
          <button key={key} aria-current={page === key ? 'page' : undefined} onClick={() => go(key)}>
            <Icon size={25} fill={page === key && key === 'Camp' ? 'currentColor' : 'none'} />
            {label}
          </button>
        ))}
      </div>
    </>
  )
}
function PalName() {
  const { u, open } = useApp(),
    p = u.progress
  return (
    <button className="palName" onClick={() => open('growth')} aria-label="My pal and progress">
      <span>
        <strong style={{ fontSize: u.pal.name.length > 9 ? '.68em' : undefined }}>{u.pal.name}</strong>
        <b>Lv. {p.level}</b>
      </span>
      <div>
        XP {p.xp.toLocaleString()} / {p.target.toLocaleString()}
        <Bar val={p.xp} max={p.target} />
      </div>
    </button>
  )
}
function WeekStrip() {
  const { u, open } = useApp(),
    d = weekData(u)
  return (
    <div className="weekStrip">
      <button className="weekTitle" onClick={() => open('goal')}>
        <strong>This week</strong>
        <strong>
          {d.dates.length} / {u.goal} days
          <ChevronRight size={17} />
        </strong>
      </button>
      <div>
        {[...'MTWTFSS'].map((l, i) => {
          const date = shift(monday(u.today), i),
            done = d.dates.includes(date)
          return (
            <button
              key={date}
              aria-label={date + (done ? ' trained' : '')}
              disabled={date > u.today}
              onClick={() => open('day', { date })}
              className={(done ? 'hit ' : '') + (date === u.today ? 'today' : '')}
            >
              <span>{done ? <Check size="76%" strokeWidth={3} /> : null}</span>
              {l}
            </button>
          )
        })}
      </div>
    </div>
  )
}
function ProgressRows({ short = false }) {
  const { u, open, session } = useApp()
  return (
    <div className="skills">
      {tracks.map((label, i) => {
        const Icon = symbols[i],
          days = u.progress.attributes[i]
        const index = gates.findIndex((n) => n > days)
        return (
          <button key={label} onClick={() => open('live', { track: i })}>
            <i>
              <Icon />
            </i>
            <div>
              <strong>
                {label}
                <small>
                  {days} {days === 1 ? 'day' : 'days'}
                </small>
              </strong>
              <small>
                {index < 0
                  ? 'All perks unlocked'
                  : lines[i][index] +
                    ' in ' +
                    (gates[index] - days) +
                    (gates[index] - days === 1 ? ' day' : ' days')}
              </small>
              {!short && <Bar val={days} max={index < 0 ? gates.at(-1) : gates[index]} />}
            </div>
            {session ? 'Resume' : <ChevronRight size={18} />}
          </button>
        )
      })}
    </div>
  )
}
export function ClubHome() {
  const { u, open, modal, session } = useApp()
  return (
    <div className="club">
      <Scape gear={u.pal.gear} className="showroom">
        <PalName />
        <Toy pal={u.pal} paused={!!modal} habit={habits(u)} />
        <button className="orb closetKey" aria-label="Customize" onClick={() => open('studio')}>
          <Shirt />
        </button>
        <button className="orb playKey" aria-label="Play and care" onClick={() => open('care')}>
          <Play fill="currentColor" />
        </button>
      </Scape>
      <section className="weekly">
        <WeekStrip />
        <button className="juice" onClick={() => open(session ? 'live' : 'log')}>
          {session ? <Play /> : <Plus />}
          {session ? 'Resume workout' : 'Log workout'}
        </button>
        <div className="extra">
          {u.demo && (
            <button className="demoHint" onClick={() => open('auth')}>
              Demo profile{' '}
              <b>
                Start your own pal <ChevronRight size={17} />
              </b>
            </button>
          )}
          <button className="snackLink" onClick={() => open('care')}>
            <Apple />
            <strong>
              {u.snacks.left
                ? u.snacks.left + (u.snacks.left === 1 ? ' snack ready' : ' snacks ready')
                : weekData(u).dates.includes(u.today)
                  ? 'Play with ' + u.pal.name
                  : 'Earn a snack today'}
            </strong>
            <ChevronRight size={19} />
          </button>
          <ProgressRows short />
          <button className="demoHint" onClick={() => open('report')}>
            <b>
              <NotebookText size={20} /> Training report
            </b>{' '}
            <ChevronRight size={18} />
          </button>
        </div>
      </section>
    </div>
  )
}
const art = {
  sunrays: Sun,
  dusk: CloudMoon,
  hearts: Heart,
  bubbles: Bubbles,
  glitter: Sparkles,
  stars: Star,
  petals: Flower2,
  flurry: Snowflake,
}
function Thumb({ id }) {
  if (good(id)?.slot === 'dye') return <span className={'paint ' + id} />
  const Icon = art[id]
  return Icon ? (
    <Icon className={'previewIcon ' + id} />
  ) : scenes.includes(id) ? (
    <span className={'tileScene ' + id} />
  ) : (
    <img src={'/pals/' + id + '.webp'} alt="" />
  )
}
export function PepShop() {
  return <Studio page />
}
function Studio({ page = false, intro = false }) {
  const { u, send, close, open, busy, error, notify, go, modal } = useApp()
  const [draft, set] = useState(() => ({
      ...u.pal,
      build: u.build,
      gear: modal?.wear && !page ? mix(u.pal.gear, [modal.wear]) : u.pal.gear,
    })),
    [tab, select] = useState(intro || modal?.pal ? 5 : page ? 0 : 1),
    [save, slot] = useState(null)
  const [act, play] = useState(null)
  const [filter, filterBy] = useState('')
  const { gear, kind, name } = draft
  const street = hasStreetRig(kind)
  const fits = (id) => street || !good(id).streetOnly
  const price = cost(gear, u.closet)
  const locked = gear.map(good).filter((g) => g.need && !owned(g, u.closet, u.progress.attributes))
  const can = price <= u.progress.coins && !locked.length && !!name.trim()
  function apply(ids) {
    set({ ...draft, gear: ids })
    const changed = ids.filter((id) => !gear.includes(id)).map((id) => good(id).slot)
    if (changed.length === 1 && changed.includes('back')) {
      play({ ...move('hello'), view: 'back' })
      return
    }
    play(
      move(
        !hasStreetRig(kind)
          ? 'hello'
          : changed.includes('feet')
            ? 'jump'
            : changed.includes('hat')
              ? u.progress.attributes[0] >= 3
                ? 'Nod'
                : 'nuzzle'
              : u.progress.attributes[1] >= 3
                ? 'Scout'
                : 'hello',
      ),
    )
  }
  function commit() {
    send(
      'style',
      { name, kind, gear, idle: draft.idle, finish: draft.finish, build: draft.build, price, save },
      () => {
        if (page) go('Camp')
        else close()
        notify(
          save !== null
            ? 'Look ' + (save + 1) + ' saved'
            : price
              ? 'Bought and equipped'
              : 'Look updated',
        )
      },
    )
  }
  const body = (
    <div className="styler">
      <div className="stickyPal">
        <Scape gear={gear} className="tryOn">
          <Toy pal={draft} action={act} paused={page && !!modal} />
          <button
            className="orb turnView"
            aria-label="Turn around"
            onClick={() => play({ view: 'turn' })}
          >
            <Rotate3D size={20} />
          </button>
          <button
            className="orb"
            aria-label="Test jump"
            onClick={() => play({ ...move('jump'), view: 'keep' })}
          >
            <Play size={18} fill="currentColor" />
          </button>
        </Scape>
        <div className="chosen">
          {gear.map((id) => (
            <button
              key={id}
              aria-label={id === 'plaza' ? good(id).name : 'Remove ' + good(id).name}
              onClick={() => apply(good(id).slot === 'place' ? mix(gear, ['plaza']) : toggle(gear, id))}
              disabled={id === 'plaza'}
            >
              {good(id).name}
              {id !== 'plaza' ? ' ×' : ''}
            </button>
          ))}
        </div>
      </div>
      <div className="merch">
        <div className="rack">
          {[...sections, 'Pal'].map((s, i) => (
            <button key={s} onClick={() => select(i)} aria-pressed={tab === i}>
              {s}
            </button>
          ))}
        </div>
        {!street && !gear.every(fits) && (
          <small>
            This pal wears a simpler outfit. Switch back to Raccoon or Tuxedo cat to see all your pieces.
          </small>
        )}
        {tab === 5 ? (
          <>
            <Field
              value={name}
              set={(name) => set({ ...draft, name })}
              maxLength={14}
              label="Pal name"
            />
            <div className="tabs">
              {['lowpoly', 'pixel', 'ink'].map((f) => (
                <button
                  key={f}
                  aria-pressed={draft.finish === f}
                  onClick={() => set({ ...draft, finish: f })}
                >
                  {f === 'lowpoly' ? 'Low-poly 3D' : f === 'pixel' ? 'Pixel arcade' : 'Comic ink'}
                </button>
              ))}
            </div>
            <h3>Build · {builds[draft.body.form]}</h3>
            <div className="tabs builds">
              {Object.entries(builds).map(([id, title]) => (
                <button
                  key={id}
                  aria-pressed={draft.build === id}
                  onClick={() =>
                    set({ ...draft, build: id, body: buildFor(id, temperament(u.workouts)) })
                  }
                >
                  {title}
                </button>
              ))}
            </div>
            <small>
              {draft.build === 'auto'
                ? 'Your last eight training days shape your pal. Strength adds muscle, endurance gives a slimmer build and agility widens the stance.'
                : 'This build stays fixed. Choose Training to evolve with your workouts.'}
            </small>
            {hasStreetRig(kind) && (
              <>
                <h3>Favorite move</h3>
                <div className="tabs builds">
                  {[{ key: 'auto', label: 'Training' }, ...signatures].map(({ key, label }) => (
                    <button
                      key={key}
                      aria-pressed={(draft.idle || 'auto') === key}
                      disabled={key !== 'auto' && !learned(u.progress.attributes).includes(key)}
                      onClick={() => {
                        set({ ...draft, idle: key })
                        play(
                          move(key === 'auto' ? habits({ ...u, pal: { ...draft, idle: null } }) : key),
                        )
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <small>
                  After three training days, strength unlocks Salute, endurance unlocks Lookout and
                  agility unlocks Sidebeat.
                </small>
              </>
            )}
            <div className="tiles pals">
              {Object.entries(species).map(([id, title]) => (
                <button
                  key={id}
                  aria-pressed={id === kind}
                  onClick={() => {
                    set({ ...draft, kind: id })
                    play(move('hello'))
                  }}
                >
                  <Thumb id={id} />
                  {title}
                </button>
              ))}
            </div>
            <small>Change your pal anytime. All training and perks carry over.</small>
          </>
        ) : tab === 0 ? (
          <>
            <div className="tiles sets">
              {shopLooks.map((look) => {
                const [label, ids] = look
                if (!ids.every(fits)) return null
                const total = cost(ids, u.closet)
                const lock = ids
                  .map(good)
                  .filter((g) => g.need && !owned(g, u.closet, u.progress.attributes))
                  .sort((a, b) => b.need - a.need)[0]
                return (
                  <button
                    key={label}
                    aria-pressed={ids.every((id) => gear.includes(id))}
                    onClick={() => apply(ids)}
                  >
                    <Thumb id={'set' + collections.indexOf(look)} />
                    {label}
                    {lock ? (
                      <small>
                        <Lock size={12} />
                        {tracks[lock.track]} · {u.progress.attributes[lock.track]}/{lock.need}
                      </small>
                    ) : total ? (
                      <Coin n={total} />
                    ) : (
                      <small>Owned</small>
                    )}
                  </button>
                )
              })}
            </div>
            <h3>Saved looks</h3>
            <div className="line">
              {u.outfits.map((ids, i) => (
                <button key={i} className="link" disabled={!ids} onClick={() => apply(ids)}>
                  {ids ? 'Wear ' + (i + 1) : 'Empty ' + (i + 1)}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <small>
              {
                [
                  '',
                  'Mix tops, bottoms and shoes. Tap again to remove.',
                  'Stack extras on different parts of your pal.',
                  'Choose a place and add a sky effect.',
                  'Combine as many effects as you like.',
                ][tab]
              }
            </small>
            {tab === 1 && hasStreetRig(kind) && (
              <div className="tabs dyes" aria-label="Street colorway">
                {[{ id: null, name: 'Original' }, ...goods.filter((g) => g.slot === 'dye')].map(
                  ({ id, name }) => (
                    <button
                      key={name}
                      aria-pressed={id ? gear.includes(id) : !gear.some((i) => good(i).slot === 'dye')}
                      onClick={() =>
                        apply(id ? mix(gear, [id]) : gear.filter((i) => good(i).slot !== 'dye'))
                      }
                    >
                      {id && <Thumb id={id} />}
                      {name}
                    </button>
                  ),
                )}
              </div>
            )}
            {tab === 1 && (
              <div className="tabs garmentFilter" aria-label="Filter clothing">
                {Object.entries({ '': 'All', shirt: 'Tops', pants: 'Bottoms', feet: 'Shoes' }).map(
                  ([id, label]) => (
                    <button key={id} aria-pressed={id === filter} onClick={() => filterBy(id)}>
                      {label}
                    </button>
                  ),
                )}
              </div>
            )}
            <div className="tiles">
              {goods
                .filter(
                  (g) => fits(g.id) && g.section === tab && (tab !== 1 || !filter || g.slot === filter),
                )
                .map((g) => {
                  const has = owned(g, u.closet, u.progress.attributes)
                  const on = gear.includes(g.id)
                  return (
                    <button key={g.id} aria-pressed={on} onClick={() => apply(toggle(gear, g.id))}>
                      <Thumb id={g.id} />
                      {g.name}
                      {on && <Check className="tick" size={18} />}
                      {has ? (
                        <small>{on ? 'On' : 'Owned'}</small>
                      ) : g.need ? (
                        <small>
                          <Lock size={12} />
                          {g.need} {tracks[g.track]} days
                        </small>
                      ) : (
                        <Coin n={g.price} />
                      )}
                    </button>
                  )
                })}
            </div>
          </>
        )}
        <label className="saveLook">
          Save combination
          <select
            aria-label="Save combination"
            value={save ?? ''}
            onChange={(e) => slot(e.target.value === '' ? null : +e.target.value)}
          >
            <option value="">Wear only</option>
            {u.outfits.map((o, i) => (
              <option value={i} key={i}>
                {o ? 'Replace' : 'Save to'} look {i + 1}
              </option>
            ))}
          </select>
        </label>
        {price > 0 && (
          <p>
            {gear
              .filter((id) => good(id).price && !u.closet.includes(id))
              .map((id) => good(id).name)
              .join(' + ')}{' '}
            · {price} coins
          </p>
        )}
        {page && error && <p role="alert">{error}</p>}
      </div>
      <div className="checkout">
        {locked.length > 0 ? (
          <button className="link" onClick={() => open('live', { track: locked[0].track })}>
            Preview only · Train {tracks[locked[0].track]} ({u.progress.attributes[locked[0].track]}/
            {locked[0].need}) <ChevronRight size={16} />
          </button>
        ) : price > u.progress.coins ? (
          <small>Earn {price - u.progress.coins} more coins. Each new training day earns 20.</small>
        ) : null}
        <div>
          <button
            className="orb"
            aria-label="Reset preview"
            onClick={() => {
              set({ ...u.pal, build: u.build })
              slot(null)
            }}
          >
            <RotateCcw size={19} />
          </button>
          <Button disabled={!can || busy} onClick={commit}>
            {price ? 'Buy & wear · ' + price + ' coins' : intro ? 'Meet ' + name : 'Wear look'}
          </Button>
        </div>
      </div>
    </div>
  )
  return page ? (
    <section className="shopPage">
      <h2>Shop</h2>
      {body}
    </section>
  ) : (
    <Sheet title={intro ? 'Meet your pal' : 'Customize'} action={<Coin n={u.progress.coins} />}>
      {body}
      {intro && (
        <button className="link" onClick={close}>
          Skip
        </button>
      )}
    </Sheet>
  )
}

function ProfilePanel() {
  const { u, open, send, go, switchTheme, modal } = useApp()
  const [name, set] = useState(u.name),
    [status, change] = useState(u.status)
  const [goal, choose] = useState(u.goal)
  if (modal.type === 'goal')
    return (
      <Sheet title="Weekly goal">
        <p>
          How many days do you want to move each week? Multiple workouts on the same day count once.
        </p>
        <div className="dayChoices">
          {Array.from({ length: 7 }, (_, i) => (
            <button key={i} aria-pressed={i + 1 === goal} onClick={() => choose(i + 1)}>
              {i + 1}
            </button>
          ))}
        </div>
        <Button onClick={() => send('goal', { goal })}>
          Set goal · {goal} {goal === 1 ? 'day' : 'days'}
        </Button>
      </Sheet>
    )
  return (
    <Sheet title="Your profile">
      {u.demo && (
        <>
          <p>
            You’re trying a demo. Create your own account to start fresh with a pal and share workouts
            with friends.
          </p>
          <Button onClick={() => open('auth')}>Create account or sign in</Button>
        </>
      )}
      <Row onClick={() => open('studio', { pal: true })}>
        <Pencil size={20} />
        Edit {u.pal.name}
      </Row>
      <Row onClick={() => open('goal')}>
        <CalendarDays size={20} />
        Weekly goal · {u.goal} {u.goal === 1 ? 'day' : 'days'}
      </Row>
      <Row onClick={() => open('inbox')}>
        <Bell size={20} />
        Notifications · {u.inbox.length}
      </Row>
      <Field label="Display name" value={name} set={set} maxLength={16} />
      <Select
        label="Status for friends"
        value={status}
        set={change}
        options={['Hidden', 'Available', 'Training', 'Resting']}
      />
      <Button
        plain
        disabled={!name.trim()}
        onClick={() =>
          send('profile', {
            name,
            status,
            avatar: u.avatar,
            hair: u.hair,
            skin: u.skin,
            title: u.title,
          })
        }
      >
        Save profile
      </Button>
      {!u.demo && (
        <button className="link" onClick={() => send('logout', {}, () => go('Camp'))}>
          Sign out
        </button>
      )}
      <small>
        Both styles share your training history and coin balance. Each has a separate wardrobe.
      </small>
      <button className="link" onClick={switchTheme}>
        Switch to Waybound Classic
      </button>
    </Sheet>
  )
}
function Care() {
  const { u, open, send, busy, modal } = useApp()
  const { name } = u.pal,
    { shared, left } = u.snacks,
    mood = temperament(u.workouts)
  const [action, play] = useState(null)
  const [message, say] = useState('')
  const [growth, more] = useState(modal.type === 'growth')
  const [track, focus] = useState(mood.index < 3 ? mood.index : 0)
  const [days, project] = useState(0)
  const [wearKit, tryKit] = useState(true)
  const preview = forecast(u, track, growth ? days : 0, wearKit)
  const viewing = growth && days > 0
  const next = gates.findIndex((n) => n > preview.total)
  function simulate(i, d) {
    focus(i)
    project(d)
    play(
      d
        ? move(
            hasStreetRig(u.pal.kind) && u.progress.attributes[i] + d >= 3
              ? signatures[i].key
              : tricks[i],
          )
        : null,
    )
  }
  const workouts = [...u.workouts].sort((a, b) => b.date.localeCompare(a.date))
  const pin = workouts.find((w) => w.id === u.dragon.favorite)
  const latest = workouts[0]
  function react(kind, line) {
    play(move(kind))
    say(line)
  }
  const quote = mood.days
    ? [
        'Check out these muscles!',
        'Race you to the next bend!',
        'Let’s take a big stretch together.',
        'I like it when we mix things up.',
      ][mood.index]
    : 'I learn a new move with each kind of workout!'
  return (
    <Sheet
      title={name}
      action={
        <button className="orb" aria-label="Edit pal" onClick={() => open('studio', { pal: true })}>
          <Pencil size={17} />
        </button>
      }
    >
      <Scape gear={preview.pal.gear} className="tryOn">
        <Toy pal={preview.pal} habit={habits(u)} action={action} />
        {viewing && (
          <button
            className="orb"
            aria-label="Replay preview"
            onClick={() =>
              play(
                move(
                  hasStreetRig(u.pal.kind) && preview.total >= 3
                    ? signatures[track].key
                    : tricks[track],
                ),
              )
            }
          >
            <RotateCcw size={19} />
          </button>
        )}
      </Scape>
      <div className="thought" aria-live="polite">
        {viewing
          ? 'Preview · ' + builds[preview.pal.body.form] + ' build · ' + moods[preview.mood.index]
          : message || quote}
      </div>
      <div className="tabs">
        <button
          aria-pressed={!growth}
          onClick={() => {
            more(false)
            simulate(track, 0)
          }}
        >
          Play & care
        </button>
        <button aria-pressed={growth} onClick={() => more(true)}>
          Growth
        </button>
      </div>
      {!growth ? (
        <>
          <div className="palMoves">
            <button onClick={() => react('hello', 'Up top, ' + u.name + '!')}>
              <Hand />
              High five
            </button>
            <button onClick={() => react('jump', 'Woohoo!')}>
              <Sparkles />
              Jump
            </button>
            <button onClick={() => react('rest', 'Even little paws need a break.')}>
              <CloudMoon />
              Rest
            </button>
            {tricks.map((kind, i) => {
              const Glyph = symbols[i],
                earned = u.progress.attributes[i] > 0
              return (
                <button
                  key={kind}
                  onClick={() =>
                    earned
                      ? react(kind, ['Strong together!', 'Can you keep up?', 'And breathe out…'][i])
                      : open('live', { track: i })
                  }
                >
                  {earned ? <Glyph /> : <Lock size={19} />}
                  {earned ? wording[i] : tracks[i]}
                </button>
              )
            })}
            {hasStreetRig(u.pal.kind) &&
              signatures.map(({ key, label }, i) => {
                const enabled = learned(u.progress.attributes).includes(key)
                const Icon = [HandMetal, Binoculars, AudioLines][i]
                return (
                  <button
                    key={key}
                    onClick={() =>
                      enabled
                        ? react(key, ['Looking sharp.', 'What’s over there?', 'Catch the beat!'][i])
                        : react(
                            'hello',
                            label + ' unlocks after 3 ' + tracks[i].toLowerCase() + ' days.',
                          )
                    }
                  >
                    {enabled ? <Icon /> : <Lock size={19} />}
                    {label}
                  </button>
                )
              })}
          </div>
          <Button
            disabled={!left || busy}
            onClick={() =>
              send('snack', {}, () =>
                react(
                  'eat',
                  ['Crunch! My favorite.', 'Got a little on my nose.', 'One for me, one for you!'][
                    shared % 3
                  ],
                ),
              )
            }
          >
            <Apple />
            Share snack · {left} left
          </Button>
          {shared >= 3 ? (
            <button className="bondMove" onClick={() => react('spin', 'Look, a full 360!')}>
              <RotateCcw size={20} />
              360 spin
            </button>
          ) : (
            <small>
              Unlock a 360 spin by sharing {3 - shared} more {shared === 2 ? 'snack' : 'snacks'}.
            </small>
          )}
          <small>
            {shared} shared so far. Earn one per training day and save them for later. {name} stays
            happy on rest days.
          </small>
          {u.progress.attributes.includes(0) && (
            <small>Tap a lock to start training and teach {name} a move.</small>
          )}
        </>
      ) : (
        <>
          <section className="projection">
            <h3>Training preview</h3>
            <div className="tabs">
              {tracks.map((label, i) => (
                <button key={label} aria-pressed={track === i} onClick={() => simulate(i, days || 5)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="tabs">
              {[0, 1, 5, 10, 14].map((n) => (
                <button key={n} aria-pressed={days === n} onClick={() => simulate(track, n)}>
                  {n ? '+' + n + (n === 1 ? ' day' : ' days') : 'Now'}
                </button>
              ))}
            </div>
            {viewing ? (
              <>
                <div className="spread">
                  <b>
                    {trainingKits[track][0]} · {preview.apparel.length}/3
                  </b>
                  <button
                    className="link"
                    aria-pressed={wearKit}
                    disabled={!preview.apparel.length}
                    onClick={() => tryKit(!wearKit)}
                  >
                    <Shirt size={16} /> {wearKit ? 'Show my gear' : 'Try kit'}
                  </button>
                </div>
                <small>
                  {preview.apparel.map((g) => g.name).join(' · ') || 'First shoes at 5 training days.'}
                </small>
                <small>
                  {hasStreetRig(u.pal.kind) && preview.total >= 3 && (
                    <>{signatures[track].label} learned · </>
                  )}
                  {preview.total} {tracks[track]} {preview.total === 1 ? 'day' : 'days'} total.{' '}
                  {next < 0
                    ? 'All perks unlocked.'
                    : 'Next up at ' + gates[next] + ' days · ' + lines[track][next] + '.'}{' '}
                  {u.build !== 'auto' ? 'Build stays fixed. ' : ''}Preview only.
                </small>
              </>
            ) : (
              <small>Try future training days to see your build and kit. Nothing gets logged.</small>
            )}
          </section>
          <div className="spread">
            <h3>
              {viewing ? 'Today · ' : ''}
              {moods[mood.index]}
            </h3>
            <b>Level {u.progress.level}</b>
          </div>
          <p>
            {mood.days
              ? (mood.index === 3
                  ? 'You’ve been mixing training styles.'
                  : tracks[mood.index] +
                    ' leads on ' +
                    mood.high +
                    ' of your last ' +
                    mood.days +
                    ' training ' +
                    (mood.days === 1 ? 'day.' : 'days.')) +
                ' ' +
                name +
                ' picks up your habits as you train.'
              : 'Your recent activities shape ' + name + '’s personality.'}
          </p>
          <Row onClick={() => open('studio', { pal: true })}>
            <Shirt size={19} /> {builds[u.pal.body.form]} build ·{' '}
            {u.build === 'auto' ? 'Follows training' : 'Fixed'}
          </Row>
          <ProgressRows />
          <small>
            Each activity type counts once per day. Earn a move on day 1, an effect on day 3, shoes on
            day 5, an accessory on day 7, bottoms on day 10 and a jacket on day 14.
          </small>
          {latest && <h3>Our memories</h3>}
          {[pin, latest, workouts.at(-1)].map((w, i, all) =>
            w && all.indexOf(w) === i ? (
              <Row key={w.id} onClick={() => open('day', { date: w.date })}>
                <Heart size={20} />
                <div>
                  <b>
                    {['Favorite', 'Latest', 'First day'][i]} · {w.date}
                  </b>
                  <small>{w.name}</small>
                </div>
              </Row>
            ) : null,
          )}
          <Button plain onClick={() => open('report')}>
            Training report
          </Button>
        </>
      )}
    </Sheet>
  )
}
function Reward() {
  const { u, modal: m, open, close } = useApp()
  const w = u.workouts.find((w) => w.id === m.workoutId)
  const idx = m.gains.findIndex(Boolean)
  const newMoves = hasStreetRig(u.pal.kind)
    ? signatures.filter((s, i) => m.gains[i] && u.progress.attributes[i] === 3)
    : []
  const kind = newMoves[0]?.key || tricks[idx < 0 ? trackOf(w.items[0]) : idx]
  const [act, play] = useState(() => move(kind))
  const clothes = goods.filter(
    (g) => g.need && m.gains[g.track] && u.progress.attributes[g.track] === g.need && g.section === 1,
  )
  const unlocks = newMoves
    .map((s) => s.label)
    .concat(
      m.gains.flatMap((n, i) =>
        n ? gates.flatMap((g, k) => (u.progress.attributes[i] === g ? [lines[i][k]] : [])) : [],
      ),
    )
  return (
    <Sheet title={m.level ? 'Level ' + u.progress.level + '!' : 'Workout saved'}>
      <Scape gear={[...new Set([...u.pal.gear, 'stars'])]} className="tryOn">
        <Toy pal={u.pal} action={act} />
        <button className="orb" aria-label="Replay" onClick={() => play(move(kind))}>
          <RotateCcw size={19} />
        </button>
      </Scape>
      <h3>
        {u.pal.name} {unlocks.length ? 'unlocked ' + unlocks.join(' + ') + '!' : 'did it with you!'}
      </h3>
      <div className="loot">
        {m.xp > 0 && <b>+{m.xp} XP</b>}
        {m.coins > 0 && <Coin n={m.coins} />}
        {m.snack && (
          <b>
            <Apple size={17} /> +1 snack
          </b>
        )}
      </div>
      {m.beforeBuild !== u.pal.body.form && (
        <div className="buildReward">
          <Shirt size={19} /> {u.pal.name} grew into a {builds[u.pal.body.form]} build
        </div>
      )}
      <p>
        {w.name} ·{' '}
        {m.gains.flatMap((n, i) => (n ? [tracks[i] + ' +1'] : [])).join(' · ') ||
          'Already counted for this date'}
      </p>
      {m.records.map((r) => (
        <strong key={r.name}>
          New record · {r.name} · {r.label} · {r.old} → {r.value}
        </strong>
      ))}
      {clothes.map((g) => (
        <Button plain key={g.id} onClick={() => open('studio', { wear: g.id })}>
          <Shirt size={19} /> Try on {g.name}
        </Button>
      ))}
      <Button onClick={close}>Done</Button>
      <button className="link" onClick={() => open('care')}>
        {m.snack ? 'Share a snack' : 'Play with ' + u.pal.name}
        <ChevronRight size={17} />
      </button>
    </Sheet>
  )
}
export function PepPanel() {
  const { modal } = useApp()
  if (['intro', 'studio'].includes(modal.type)) return <Studio intro={modal.type === 'intro'} />
  if (['profile', 'goal'].includes(modal.type)) return <ProfilePanel />
  return modal.type === 'reward' ? <Reward /> : <Care />
}
