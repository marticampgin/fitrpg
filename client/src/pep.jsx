import { useScreenState } from './navigation'
import { useState, useMemo, useRef } from 'react'
import {
  Home,
  Clapperboard,
  BicepsFlexed,
  Flag,
  Music2,
  Armchair,
  Users,
  ShoppingBag,
  Bookmark,
  ListFilter,
  Dumbbell,
  Shirt,
  Play,
  UserRound,
  Star,
  Bell,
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
  TrendingUp,
  Palette,
  ScanFace,
  Glasses,
  ZoomIn,
  ZoomOut,
  Shield,
  Orbit,
} from 'lucide-react'
import { FaceStudio } from './face-studio'
import { useApp, Sheet, Button, Bar, Row, Field, Select, weekData } from './ui'
import { Scape, Toy, move } from './toy-view'
import { tracks, shift, monday, trackOf } from './game'
import {
  buildFor,
  builds,
  species,
  sections,
  rewards,
  designs,
  itemLabel,
  good,
  hasStreetRig,
  collections,
  featuredLooks,
  costumeLooks,
  moves,
  outfitMove,
  signatures,
  evolvingMoves,
  nextReward,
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
import { forecast, forecasts } from './forecast'
import { personality, mastery, earnedSkills } from './identity'
import { rooms, roomIn } from './places'
import { collectionsByLabel } from './fashion'
import { focusRegions, trainingFocus, focusFor } from './physique'
import './training-style.css'
import { buildHistory, previewBody } from './build-history'
import { colorsFor, colorOf, designOf, separateColors } from './palette'
import { temperament } from './evolution'
import { spiritFor, signatureFor, isMilestone } from './pal-story'
import { Journal } from './journal.jsx'
import { Replay } from './replay'
import { TrainingLinks, WorkoutActions } from './workout-links'
import { useArrival } from './arrival'

const scenes = ['loft', 'city', 'plaza', 'park', 'beach', 'court', 'snow']
const highlights = [...costumeLooks, ...collectionsByLabel, ...featuredLooks]
const shopLooks = [...highlights, ...collections.filter((look) => !highlights.includes(look))]
const symbols = [Dumbbell, Footprints, Flower2]
const habits = (u) => {
  const track = temperament(u.workouts).index
  if (hasStreetRig(u.pal.kind)) {
    if (u.pal.idle) return u.pal.idle
    const special = outfitMove(u.pal.gear)
    if (special && (special.days == null || u.progress.attributes[special.track] >= special.days))
      return special.key
    if (track < 3) return signatureFor(track, u.progress.attributes[track])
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
export function PepBar({ children }) {
  const { u, open, go, page } = useApp()
  return (
    <>
      <div className={'pepBar ' + (page === 'Camp' ? 'overlay' : '')}>
        {children || (
          <button className="pepLogo" onClick={() => go('Camp')}>
            pepstep
            <i />
          </button>
        )}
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
        <b>
          Lv. {p.level} <ChevronRight size={14} />
        </b>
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
        const reward = nextReward(i, days)
        const target = reward?.days
        return (
          <button
            key={label}
            onClick={() =>
              short
                ? open('growth', { previewTrack: i, previewDays: reward ? target - days : 14 })
                : open('live', { track: i })
            }
          >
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
                {!reward
                  ? ['Building muscle', 'Building endurance', 'Building agility'][i]
                  : reward.label + ' in ' + (target - days) + (target - days === 1 ? ' day' : ' days')}
              </small>
              {!short && reward && <Bar val={days} max={target} />}
            </div>
            {short ? (
              <ChevronRight size={18} />
            ) : (
              <span className="trainTrack">
                {session ? 'Resume' : 'Train'} <ChevronRight size={16} />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
export function ClubHome() {
  const { u, open, modal, notify } = useApp()
  const spirit = useMemo(() => spiritFor(u.progress.attributes, temperament(u.workouts)), [u])
  const arrival = useArrival(u, modal, notify)
  const place = roomIn(u.pal.gear)
  return (
    <div className="club">
      <Scape
        paused={!!modal}
        gear={u.pal.gear}
        trophies={u.medals?.filter((m) => m.earned).length}
        className="showroom"
      >
        <button className="roomEntry" aria-label="My room" onClick={() => open('house')}>
          <Armchair /> Room
        </button>
        <button
          className="roomEntry replayKey"
          aria-label="Training replay"
          onClick={() => open('replay')}
        >
          <Clapperboard /> Replay
        </button>
        <PalName />
        <Toy
          pal={u.pal}
          paused={!!modal}
          habit={habits(u)}
          action={arrival}
          spirit={spirit}
          environment={rooms[place]?.move}
        />
        <button className="orb closetKey" aria-label="Customize" onClick={() => open('studio')}>
          <Shirt /> Customize
        </button>
        <button className="orb playKey" aria-label="Play and care" onClick={() => open('care')}>
          <Play fill="currentColor" /> Play & care
        </button>
      </Scape>
      <section className="weekly">
        <WeekStrip />
        <WorkoutActions />
        <div className="extra">
          <TrainingLinks />
          <section>
            <div className="spread growthTitle">
              <h3>Next unlocks</h3>
              <button className="link" onClick={() => open('growth')}>
                <TrendingUp size={18} /> Pal growth <ChevronRight size={16} />
              </button>
            </div>
            <ProgressRows short />
          </section>
          {u.snacks.left > 0 && (
            <button className="snackLink" onClick={() => open('care')}>
              <Apple />
              <strong>Snacks for {u.pal.name}</strong>
              <span>{u.snacks.left} left</span>
              <ChevronRight size={18} />
            </button>
          )}
          {u.demo && (
            <button className="demoHint" onClick={() => open('auth')}>
              Demo profile
              <b>
                Start your own pal <ChevronRight size={17} />
              </b>
            </button>
          )}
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
const sectionsByIndex = [...sections, 'Pal', 'Colors']
const tabOrder = [0, 1, 6, 2, 3, 4, 5]
const slots = {
  shirt: 'Top',
  pants: 'Bottoms',
  feet: 'Shoes',
  hat: 'Hat',
  wrists: 'Wrists',
  belt: 'Belt',
  back: 'Back',
  eyes: 'Eyewear',
  ears: 'Audio',
  ride: 'Deck',
  halo: 'Halo',
}
function Swatch({ color }) {
  return (
    <i
      className="swatch"
      aria-hidden
      style={{ '--main': color.primary, '--trim': color.accent, '--shade': color.shadow }}
    />
  )
}
function Colors({ gear, target, focus, choose, browse, onlyOwned, showAll }) {
  const { u } = useApp()
  const worn = Object.keys(slots)
    .map((slot) => gear.find((id) => good(id).slot === slot))
    .filter((id) => colorOf(id))
  const item = worn.find((id) => designOf(id) === target) || worn[0]
  if (!item)
    return (
      <>
        <small>Wear a piece with color options to see its swatches here.</small>
        <Button plain onClick={browse}>
          Browse outfits
        </Button>
      </>
    )
  const active = colorOf(item)
  const swatches = colorsFor(item).filter(
    (c) => !onlyOwned || owned(good(c.id), u.closet, u.progress.attributes),
  )
  return (
    <>
      <div className="swatchTargets" aria-label="Choose a piece">
        {worn.map((id) => (
          <button key={designOf(id)} aria-pressed={id === item} onClick={() => focus(designOf(id))}>
            <Swatch color={colorOf(id)} />
            {slots[good(id).slot]}
          </button>
        ))}
      </div>
      <div className="spread currentColor">
        <h3>{good(active.base).name}</h3>
        <b aria-live="polite">{active.label}</b>
      </div>
      {!swatches.length && <NoGear showAll={showAll} />}
      <div className="colorGrid">
        {swatches.map((color) => {
          const g = good(color.id)
          const has = owned(g, u.closet, u.progress.attributes)
          const on = item === color.id
          return (
            <button
              key={color.id}
              aria-pressed={on}
              aria-label={color.label}
              aria-describedby={'price-' + color.id}
              onClick={() => choose(color.id)}
            >
              <Swatch color={color} />
              <b>{color.label}</b>
              <small id={'price-' + color.id}>
                {has ? (
                  on ? (
                    'On'
                  ) : (
                    'Owned'
                  )
                ) : g.need ? (
                  <>
                    <Lock size={12} />
                    {tracks[g.track]} · {g.need}d
                  </>
                ) : (
                  <Coin n={g.price} />
                )}
              </small>
              {on && <Check size={17} className="tick" />}
            </button>
          )
        })}
      </div>
      <small>Colors stay with each piece. Only the colors in your final look are charged.</small>
    </>
  )
}

function NoGear({ showAll }) {
  return (
    <div className="noGear">
      You don’t own anything in this category yet.
      <button className="link" onClick={showAll}>
        Show all items <ChevronRight size={16} />
      </button>
    </div>
  )
}

function Studio({ page = false, intro = false }) {
  const { u, send, close, open, busy, error, notify, go, modal } = useApp()
  const [draft, set] = useScreenState('look', () => ({
      ...u.pal,
      build: u.build,
      gear:
        modal?.wear && !page
          ? mix(separateColors(u.pal.gear), [modal.wear])
          : separateColors(u.pal.gear),
    })),
    [tab, changeTab] = useScreenState('studioTab', intro || modal?.pal ? 5 : page ? 0 : 1),
    [save, slot] = useScreenState('saveSlot', null)
  const [act, play] = useState(null)
  const [onlyOwned, limit] = useScreenState('onlyOwned', false)
  const [filter, filterBy] = useScreenState('studioFilter', '')
  const [preview, setPreview] = useState('loading')
  const spirit = useMemo(() => spiritFor(u.progress.attributes, temperament(u.workouts)), [u])
  const panel = useRef(null)
  function select(index) {
    changeTab(index)
    panel.current.querySelector('.merch').scrollTop = 0
    const sheet = panel.current.closest('dialog')
    if (sheet) sheet.scrollTop = 0
    else if (window.innerHeight < 530) panel.current.scrollIntoView({ block: 'start' })
  }
  const { gear, kind, name } = draft
  const [faces, editFaces] = useScreenState('faces', u.faces || {})
  const [uncover, clearFace] = useState(false)
  const [closeUp, zoomFace] = useState(true)
  const editingFace = tab === 7
  const fitted = {
    ...draft,
    features: faces[kind],
    gear:
      editingFace && uncover
        ? gear.filter((id) => !['hat', 'ears', 'eyes'].includes(good(id)?.slot))
        : gear,
  }
  const [target, focus] = useScreenState('target', designOf(modal?.wear))
  const [remember, rememberColors] = useScreenState('colors', {})
  const worn = gear.map(designOf)
  const hasItem = (id) => owned(good(id), u.closet, u.progress.attributes)
  const looks =
    tab === 0 && onlyOwned
      ? shopLooks.filter(([, ids]) => separateColors(ids).every(hasItem))
      : shopLooks
  const items = designs
    .filter((g) => g.section === tab && (tab !== 1 || !filter || g.slot === filter))
    .map((g) => {
      const selected = gear[worn.indexOf(g.id)] || remember[g.id] || g.id
      const variants = colorsFor(g.id).filter((c) => !onlyOwned || hasItem(c.id))
      // A paid tint may be previewed even though the base garment is owned.
      const pick = !onlyOwned || hasItem(selected) ? selected : variants[0]?.id
      return { g, variants, pick }
    })
    .filter((row) => row.pick)
  function showOwned(value) {
    limit(value)
    panel.current.querySelector('.merch').scrollTop = 0
  }
  const special = outfitMove(gear)
  const available = learned(u.progress.attributes, u.workouts)
  const price = cost(gear, u.closet)
  const locked = gear.map(good).filter((g) => g.need && !owned(g, u.closet, u.progress.attributes))
  const can = price <= u.progress.coins && !locked.length && !!name.trim()
  function apply(input, preview = 'piece') {
    const room = roomIn(gear)
    const ids = separateColors(
      preview === 'set' && room && input.includes('loft') ? mix(input, [room]) : input,
    )
    set({ ...draft, gear: ids })
    const added = ids.filter((id) => !gear.includes(id))
    rememberColors({
      ...remember,
      ...Object.fromEntries([...gear, ...ids].filter(colorOf).map((id) => [designOf(id), id])),
    })
    const next = added.find(colorOf)
    if (next) focus(designOf(next))
    if (preview === 'color') return
    const flourish = outfitMove(preview === 'set' ? ids : added)
    if (preview === 'set') panel.current.querySelector('.chosen').scrollLeft = 0
    if (flourish) return play(move(flourish.key))
    const changed = added.map((id) => good(id).slot)
    if (changed.length === 1 && changed.includes('back')) {
      play({ ...move('hello'), view: 'back' })
      return
    }
    play(
      move(
        changed.includes('feet')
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
      {
        name,
        kind,
        gear,
        faces,
        idle: draft.idle,
        finish: draft.finish,
        build: draft.build,
        price,
        save,
      },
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
    <div className="styler" ref={panel}>
      <div className="stickyPal">
        <div className="fitting">
          <Scape
            paused={page && !!modal}
            gear={gear}
            trophies={u.medals?.filter((m) => m.earned).length}
            className={'tryOn' + (editingFace && closeUp ? ' portraitFit' : '')}
          >
            <Toy
              pal={fitted}
              passive={editingFace}
              action={act}
              paused={page && !!modal}
              spirit={spirit}
              onPreview={setPreview}
            />
            <button
              className="orb turnView"
              aria-label="Turn around"
              onClick={() => play({ view: 'turn' })}
            >
              <Rotate3D size={20} />
            </button>
            {editingFace ? (
              <>
                <button
                  className="orb"
                  aria-label={closeUp ? 'Show full pal' : 'Zoom in on face'}
                  onClick={() => zoomFace(!closeUp)}
                >
                  {closeUp ? <ZoomOut /> : <ZoomIn />}
                </button>
                <button
                  className="orb revealFace"
                  aria-label="Hide headwear and glasses"
                  aria-pressed={uncover}
                  onClick={() => clearFace(!uncover)}
                >
                  <Glasses />
                </button>
              </>
            ) : (
              <button
                className="orb"
                aria-label="Test jump"
                onClick={() => play({ ...move('jump'), view: 'keep' })}
              >
                <Play size={18} fill="currentColor" />
              </button>
            )}
          </Scape>
          <div className="gearBar">
            {tab !== 5 && !editingFace && (
              <button
                className="ownedFilter"
                aria-label="Owned items only"
                aria-pressed={onlyOwned}
                onClick={() => showOwned(!onlyOwned)}
              >
                {onlyOwned ? <Check size={16} /> : <ListFilter size={16} />} Owned
              </button>
            )}
            <div className="chosen">
              {special && (
                <button
                  className="specialMove"
                  aria-label={'Preview ' + special.label}
                  onClick={() => play(move(special.key))}
                >
                  <Play size={13} fill="currentColor" /> {special.label}
                </button>
              )}
              {gear.map((id) => (
                <button
                  key={id}
                  aria-label={id === 'plaza' ? good(id).name : 'Remove ' + itemLabel(id)}
                  onClick={() =>
                    apply(good(id).slot === 'place' ? mix(gear, ['plaza']) : toggle(gear, id))
                  }
                  disabled={id === 'plaza'}
                >
                  {colorOf(id) && <Swatch color={colorOf(id)} />}
                  {good(designOf(id)).name}
                  {id !== 'plaza' ? ' ×' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="rack">
          {tabOrder.map((i) => (
            <button
              key={i}
              onClick={() => select(i)}
              aria-pressed={tab === i || (i === 5 && editingFace)}
            >
              {sectionsByIndex[i]}
            </button>
          ))}
        </div>
      </div>
      <div className="merch">
        {editingFace ? (
          <FaceStudio
            kind={kind}
            value={faces[kind]}
            change={(value) => editFaces({ ...faces, [kind]: value })}
            back={() => select(5)}
          />
        ) : tab === 6 ? (
          <Colors
            gear={gear}
            target={target}
            onlyOwned={onlyOwned}
            showAll={() => showOwned(false)}
            focus={focus}
            choose={(id) => apply(mix(gear, [id]), 'color')}
            browse={() => select(1)}
          />
        ) : tab === 5 ? (
          <>
            <button
              className="actBar"
              onClick={() => {
                play({ view: 'reset' })
                select(7)
              }}
            >
              <ScanFace size={18} /> Face & coat{' '}
              <small>
                {species[kind]} <ChevronRight size={14} />
              </small>
            </button>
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
            <button className="actBar" onClick={() => play(move(personality(kind).key))}>
              <Play size={16} fill="currentColor" />
              {personality(kind, gear).label} <small>{personality(kind).trait}</small>
            </button>
            <small>Change your pal anytime. All training and perks carry over.</small>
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
                    set({
                      ...draft,
                      build: id,
                      body: buildFor(id, u.progress.attributes, trainingFocus(u.workouts)),
                    })
                  }
                >
                  {title}
                </button>
              ))}
            </div>
            <small>
              {draft.build === 'auto'
                ? 'Start slim and grow with every training day. Strength builds muscle, endurance shapes the waist and agility changes the legs and stance.'
                : 'This build stays fixed. Choose Training to evolve with your workouts.'}
            </small>
            {hasStreetRig(kind) && (
              <>
                <h3>Favorite move</h3>
                <div className="tabs favoriteMoves">
                  {[{ key: 'auto', label: 'Training' }, ...moves, ...earnedSkills(u.workouts)].map(
                    ({ key, label }) => (
                      <button
                        key={key}
                        aria-pressed={(draft.idle || 'auto') === key}
                        disabled={key !== 'auto' && !available.includes(key)}
                        onClick={() => {
                          set({ ...draft, idle: key })
                          play(
                            move(
                              key === 'auto' ? habits({ ...u, pal: { ...draft, idle: null } }) : key,
                            ),
                          )
                        }}
                      >
                        {label}
                      </button>
                    ),
                  )}
                </div>
                <small>
                  On days 3 and 7, strength teaches Salute and Royal bow, endurance teaches Lookout and
                  Moon spin, and agility teaches Sidebeat and Sharp finish. Day 12 adds Double flex,
                  Finish line or Shuffle. Day 30 unlocks Sky press, Relay drive or Crane balance. Keep
                  practicing to change how your pal performs them.
                </small>
              </>
            )}
          </>
        ) : tab === 0 ? (
          <>
            {u.outfits.some(Boolean) && (
              <div className="savedLooks">
                <h3>Saved looks</h3>
                {u.outfits.map(
                  (ids, i) =>
                    ids && (
                      <button key={i} className="link" onClick={() => apply(ids, 'saved')}>
                        Wear {i + 1}
                      </button>
                    ),
                )}
              </div>
            )}
            {!looks.length && <NoGear showAll={() => showOwned(false)} />}
            <div className="tiles sets">
              {looks.map((look) => {
                const [label, ids] = look
                const total = cost(ids, u.closet)
                const gesture = outfitMove(ids)
                const lock = ids
                  .map(good)
                  .filter((g) => g.need && !owned(g, u.closet, u.progress.attributes))
                  .sort((a, b) => b.need - a.need)[0]
                return (
                  <button
                    key={label}
                    aria-pressed={separateColors(ids).every(
                      (id) => gear.includes(id) || (id === 'loft' && !!roomIn(gear)),
                    )}
                    onClick={() => apply(ids, 'set')}
                  >
                    <Thumb id={'set' + collections.indexOf(look)} />
                    {label}
                    {gesture ? (
                      <>
                        <small className="setMove">
                          <Play size={12} fill="currentColor" /> {gesture.label}
                        </small>
                        {gesture.days && u.progress.attributes[gesture.track] < gesture.days && (
                          <small>
                            {tracks[gesture.track]} · {u.progress.attributes[gesture.track]}/
                            {gesture.days}d
                          </small>
                        )}
                      </>
                    ) : null}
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
          </>
        ) : (
          <>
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
            {!items.length && <NoGear showAll={() => showOwned(false)} />}
            <div className="tiles">
              {items.map(({ g, pick, variants }) => {
                const on = gear.includes(pick)
                const choice = good(pick)
                const has = owned(choice, u.closet, u.progress.attributes)
                return (
                  <div className="designTile" key={g.id}>
                    <button aria-pressed={on} onClick={() => apply(toggle(gear, pick))}>
                      <Thumb id={pick} />
                      {g.name}
                      {on && <Check className="tick" size={18} />}
                      {has ? (
                        <small>
                          {variants.length
                            ? on
                              ? colorOf(pick).label
                              : variants.length + (variants.length === 1 ? ' color' : ' colors')
                            : on
                              ? 'On'
                              : 'Owned'}
                        </small>
                      ) : choice.need ? (
                        <small>
                          <Lock size={12} />
                          {choice.need} {tracks[choice.track]} days
                        </small>
                      ) : (
                        <Coin n={choice.price} />
                      )}
                    </button>
                    {variants.length > 0 && (
                      <button
                        className="pickColor"
                        aria-label={'Colors for ' + g.name}
                        onClick={() => {
                          if (!on) apply(mix(gear, [pick]), 'color')
                          focus(g.id)
                          select(6)
                        }}
                      >
                        <Palette size={17} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
            {tab === 2 && <small>Mix accessories across different slots.</small>}
            {tab === 3 && <small>Choose a place and add a sky effect.</small>}
            {tab === 4 && <small>Combine as many effects as you like.</small>}
          </>
        )}
        {price > 0 && (
          <p>
            {gear
              .filter((id) => good(id).price && !u.closet.includes(id))
              .map(itemLabel)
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
              set({ ...u.pal, gear: separateColors(u.pal.gear), build: u.build })
              editFaces(u.faces || {})
              clearFace(false)
              rememberColors({})
              focus(undefined)
              slot(null)
              panel.current.querySelector('.chosen').scrollLeft = 0
              play({ view: 'reset' })
            }}
          >
            <RotateCcw size={19} />
          </button>
          <label
            className={save === null ? 'saveLook' : 'saveLook pending'}
            title="Save this outfit when you wear it"
          >
            <Bookmark size={18} fill={save === null ? 'none' : 'currentColor'} />
            {save === null ? 'Save' : 'Look ' + (save + 1)}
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
          <Button
            disabled={!can || busy || preview === 'loading' || preview === 'portrait'}
            onClick={commit}
          >
            {preview === 'loading'
              ? 'Loading look…'
              : preview === 'portrait'
                ? '3D preview unavailable'
                : price
                  ? 'Buy & wear · ' + price + ' coins'
                  : intro
                    ? 'Meet ' + name
                    : 'Wear look'}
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
    <Sheet
      title={intro ? 'Meet your pal' : 'Customize'}
      action={<Coin n={u.progress.coins} />}
      onBack={editingFace ? () => select(5) : null}
    >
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
  const [name, set] = useScreenState('name', u.name),
    [status, change] = useScreenState('status', u.status)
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
          <small>Demo profile · Create an account to start fresh with your own pal.</small>
          <Button onClick={() => open('auth')}>Create account or sign in</Button>
        </>
      )}
      <h3>Profile & visibility</h3>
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
      <h3>Preferences</h3>
      <Row onClick={() => open('studio', { pal: true })}>
        <Pencil size={20} />
        Edit pal · {u.pal.name}
      </Row>
      <Row onClick={() => open('goal')}>
        <CalendarDays size={20} />
        Weekly goal · {u.goal} {u.goal === 1 ? 'day' : 'days'}
      </Row>
      <Row onClick={() => open('inbox')}>
        <Bell size={20} />
        Notifications · {u.inbox.length}
      </Row>
      <h3>App style</h3>
      <small>
        Both styles share your training history and coin balance. Each has a separate wardrobe.
      </small>
      <button className="link" onClick={switchTheme}>
        Switch to Waybound Classic
      </button>
      {!u.demo && (
        <button className="link" onClick={() => send('logout', {}, () => go('Camp'))}>
          Sign out
        </button>
      )}
    </Sheet>
  )
}
function BuildMeter({ attributes }) {
  return (
    <div className="buildMeter">
      {attributes.map((value, i) => {
        const Icon = symbols[i]
        return (
          <div key={tracks[i]} style={{ '--tone': ['#ff7196', '#60e2ef', '#caa6ff'][i] }}>
            <span>
              <Icon size={16} /> {tracks[i]}
            </span>
            <b>
              {value} <small>{value === 1 ? 'day' : 'days'}</small>
            </b>
          </div>
        )
      })}
    </div>
  )
}

function Care() {
  const { u, open, send, busy, modal } = useApp()
  const { name } = u.pal,
    { shared, left } = u.snacks,
    mood = temperament(u.workouts)
  const [action, play] = useState(null)
  const [message, say] = useState('')
  const [growth, more] = useScreenState('growth', modal.type === 'growth')
  const [track, focus] = useScreenState(
    'track',
    modal.previewTrack ?? (mood.index < 3 ? mood.index : 0),
  )
  const [days, project] = useScreenState('days', modal.previewDays ?? 0)
  const history = useMemo(() => buildHistory(u.workouts), [u.workouts])
  const today = history.length - 1
  const [past, rewind] = useScreenState('past', null)
  const [future, showFuture] = useScreenState('future', modal.previewTrack != null)
  const [simple, showBuild] = useScreenState('simple', false)
  const [wearKit, tryKit] = useScreenState('wearKit', false)
  const [exercise, setExercise] = useScreenState('exercise', '')
  const targetExercise = forecasts[track].includes(exercise) ? exercise : forecasts[track][0]
  const preview = forecast(u, track, growth && future ? days : 0, wearKit && !simple, targetExercise)
  const trait = personality(u.pal.kind, u.pal.gear)
  const skills = useMemo(() => mastery(u.workouts), [u.workouts])
  const viewing = growth && future && days > 0
  const at = Math.min(past ?? today, today)
  const selected = history[at]
  const counts = future
    ? u.progress.attributes.map((d, i) => d + (i === track ? days : 0))
    : selected.attributes
  const focusDays = future ? preview.focus : selected.focus
  const pal = growth ? previewBody(preview.pal, counts, simple, focusDays) : u.pal
  const moment =
    future && days
      ? '+' + days + ' ' + tracks[track].toLowerCase() + (days === 1 ? ' day' : ' days')
      : !future && at < today
        ? at === 0
          ? 'Before training'
          : new Date(selected.date + 'T12:00:00').toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
        : 'Today'
  const next = nextReward(track, preview.total)
  const projectedMood = future ? preview.mood : selected.mood
  const spirit = spiritFor(growth ? counts : u.progress.attributes, growth ? projectedMood : mood)
  function previewMove(i, total) {
    return moves.findLast((m) => m.track === i && m.days <= total)?.key || tricks[i]
  }
  function simulate(i, d, animate = true) {
    focus(i)
    project(d)
    if (!animate) {
      play(null)
      return
    }
    play(d ? move(previewMove(i, u.progress.attributes[i] + d)) : null)
  }
  const workouts = useMemo(
    () => [...u.workouts].sort((a, b) => b.date.localeCompare(a.date)),
    [u.workouts],
  )
  const pin = workouts.find((w) => w.id === u.dragon.favorite)
  const latest = workouts[0]
  function react(kind, line) {
    play(move(kind))
    say(line)
    document.querySelector('dialog:has(.palTabs)')?.scrollTo(0, 0)
  }
  const evolving = evolvingMoves.find(
    (s) => s.key === action?.kind && u.progress.attributes[s.track] > s.days,
  )
  const milestone = history[today]
  const lastSkill =
    milestone.learned[0] ||
    moves.find((m) => milestone.trained.includes(m.track) && milestone.attributes[m.track] === m.days)
  const fresh = !message && lastSkill && milestone.date === u.today
  const quote = today > 0 && today % 3 === 0 ? trait.line : spirit.quote
  return (
    <Sheet
      title={name}
      action={
        <button className="orb" aria-label="Edit pal" onClick={() => open('studio', { pal: true })}>
          <Pencil size={17} />
        </button>
      }
    >
      <Scape
        gear={pal.gear}
        trophies={u.medals?.filter((m) => m.earned).length}
        className={growth ? 'tryOn growthStage' : 'tryOn'}
      >
        <Toy
          pal={pal}
          habit={habits(u)}
          action={action}
          passive={growth}
          spirit={spirit}
          environment={rooms[roomIn(pal.gear)]?.move}
        />
        {viewing && (
          <button
            className="orb"
            aria-label="Replay preview"
            onClick={() => play(move(previewMove(track, preview.total)))}
          >
            <RotateCcw size={19} />
          </button>
        )}
      </Scape>
      {!growth && (
        <div className="thought" aria-live="polite">
          {fresh ? (
            <button
              className="tryTrick"
              aria-label={'Watch ' + lastSkill.label}
              onClick={() => react(lastSkill.key, lastSkill.reaction || 'We learned that together!')}
            >
              <Play size={16} fill="currentColor" />
              {lastSkill.key === 'pull'
                ? 'Watch my first pull-up!'
                : 'Look what we learned today! ' + lastSkill.label}
            </button>
          ) : (
            message || quote
          )}
        </div>
      )}
      <div className="tabs palTabs">
        <button
          aria-pressed={!growth}
          onClick={(event) => {
            event.currentTarget.closest('dialog').scrollTop = 0
            more(false)
            showFuture(false)
            rewind(null)
            simulate(track, 0)
          }}
        >
          Play & care
        </button>
        <button
          aria-pressed={growth}
          onClick={(event) => {
            event.currentTarget.closest('dialog').scrollTop = 0
            play(null)
            more(true)
          }}
        >
          Growth
        </button>
        {growth && (
          <button
            className="fitView"
            aria-pressed={simple}
            onClick={() => {
              tryKit(false)
              showBuild(!simple)
              play(null)
            }}
          >
            <Shirt size={15} />
            {simple ? 'My outfit' : 'Show build'}
          </button>
        )}
      </div>
      {!growth ? (
        <>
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
          <h3>Play with {name}</h3>
          {evolving && (
            <button className="storyLink" onClick={() => open('replay', { gesture: evolving.key })}>
              <i>
                <Clapperboard size={23} />
              </i>
              <span>
                <strong>Compare {evolving.label}</strong>
                <small>
                  First try and latest · {u.progress.attributes[evolving.track]}{' '}
                  {tracks[evolving.track].toLowerCase()} days
                </small>
              </span>
              <ChevronRight size={19} />
            </button>
          )}
          <button className="actBar" onClick={() => react(trait.key, trait.line)}>
            <Play size={16} fill="currentColor" /> {trait.label}
            <small>
              {trait.trait} · {species[u.pal.kind]}
            </small>
          </button>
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
              moves.map(({ key, label, track, days, reaction }, i) => {
                const enabled = learned(u.progress.attributes).includes(key)
                const Icon = [
                  HandMetal,
                  Binoculars,
                  AudioLines,
                  Shield,
                  Orbit,
                  Shirt,
                  BicepsFlexed,
                  Flag,
                  Music2,
                  Dumbbell,
                  Footprints,
                  Flower2,
                ][i]
                return (
                  <button
                    key={key}
                    onClick={() =>
                      enabled
                        ? react(
                            key,
                            reaction || ['Looking sharp.', 'What’s over there?', 'Catch the beat!'][i],
                          )
                        : react(
                            'hello',
                            label +
                              ' unlocks after ' +
                              days +
                              ' ' +
                              tracks[track].toLowerCase() +
                              ' days.',
                          )
                    }
                  >
                    {enabled ? <Icon /> : <Lock size={19} />}
                    {label}
                  </button>
                )
              })}
          </div>
          {u.progress.attributes.includes(0) && <small>Tap a lock to see how to learn a move.</small>}
          <div className="spread">
            <h3>Training tricks</h3>
            <b>
              {skills.filter((s) => s.earned).length} / {skills.length}
            </b>
          </div>
          <div className="trickGrid">
            {skills.map(({ key, label, hint, days, goal, earned }) => (
              <button
                key={key}
                aria-label={(earned ? 'Play ' : 'Unlock ') + label}
                onClick={() =>
                  earned
                    ? react(key, label + '! ' + name + ' learned this with you.')
                    : react(
                        trait.key,
                        'Log ' +
                          hint.toLowerCase() +
                          ' on ' +
                          (goal - days) +
                          ' more ' +
                          (goal - days === 1 ? 'day.' : 'days.'),
                      )
                }
              >
                <span>
                  {earned ? <Play size={16} fill="currentColor" /> : <Lock size={15} />} {label}
                </span>
                <small>
                  {hint} · {Math.min(goal, days)}/{goal}d
                </small>
                <Bar val={Math.min(days, goal)} max={goal} />
              </button>
            ))}
          </div>
          <h3>Snack rewards</h3>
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
        </>
      ) : (
        <>
          <section className="projection">
            <div className="tabs journeyMode">
              <button
                aria-pressed={!future}
                onClick={() => {
                  showFuture(false)
                  tryKit(false)
                  play(null)
                }}
              >
                Build history
              </button>
              <button
                aria-pressed={future}
                onClick={() => {
                  showFuture(true)
                  simulate(track, days || 14, false)
                }}
              >
                Training preview
              </button>
            </div>
            {!future && today > 0 && (
              <button className="playStory" onClick={() => open('replay', { at: past })}>
                <Clapperboard size={18} /> Play training replay <ChevronRight size={17} />
              </button>
            )}
            {future && (
              <div className="tabs">
                {tracks.map((label, i) => (
                  <button
                    key={label}
                    aria-pressed={track === i}
                    onClick={() => simulate(i, days || 14, false)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {future && (
              <Select
                label="Practice"
                value={targetExercise}
                options={forecasts[track]}
                set={setExercise}
              />
            )}
            <div className="spread">
              <h3>{moment}</h3>
              <b>{!future ? 'Day ' + at : 'Preview'}</b>
            </div>
            {future ? (
              <>
                <input
                  className="timeline"
                  type="range"
                  min="0"
                  max="730"
                  step="1"
                  value={days}
                  aria-label="Future training days"
                  aria-valuetext={moment}
                  onChange={(e) => simulate(track, Number(e.target.value), false)}
                />
                <div className="tabs">
                  {[0, 1, 14, 90, 365].map((n) => (
                    <button key={n} aria-pressed={days === n} onClick={() => simulate(track, n, false)}>
                      {n ? '+' + n + (n === 1 ? ' day' : ' days') : 'Now'}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              today > 0 && (
                <>
                  <input
                    className="timeline"
                    type="range"
                    min="0"
                    max={today}
                    value={at}
                    aria-label="Training day"
                    aria-valuetext={moment}
                    onChange={(e) => {
                      rewind(Number(e.target.value))
                      play(null)
                    }}
                  />
                  <div className="timelineEnds spread">
                    <button className="link" onClick={() => rewind(0)}>
                      Starting build
                    </button>
                    <button className="link" onClick={() => rewind(null)}>
                      Today
                    </button>
                  </div>
                </>
              )
            )}
            <BuildMeter attributes={counts} />
            <div className="focusMatrix" aria-label="Training days by focus">
              {focusRegions.map((key) => (
                <span key={key} className={focusDays?.[key] ? 'active' : ''}>
                  {key}
                  <b>{focusDays?.[key] || 0}d</b>
                </span>
              ))}
            </div>
            <small>Primary focus by training day. These changes are part of {name}’s design.</small>
            {u.build !== 'auto' && (
              <small>
                Showing the training build here. Your saved {builds[u.pal.body.form]} build stays fixed.
              </small>
            )}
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
                    onClick={() => {
                      tryKit(simple || !wearKit)
                      showBuild(false)
                    }}
                  >
                    <Shirt size={16} /> {wearKit && !simple ? 'Show my gear' : 'Try kit'}
                  </button>
                </div>
                <small>
                  {preview.apparel.map((g) => itemLabel(g.id)).join(' · ') ||
                    'First shoe color at 5 training days.'}
                </small>
                <small>
                  {hasStreetRig(u.pal.kind) && preview.total >= 3 && (
                    <>{signatures[track].label} learned · </>
                  )}
                  {preview.total >= 7 && (
                    <>{moves.find((s) => s.track === track && s.top).label} learned · </>
                  )}
                  {evolvingMoves
                    .filter((m) => m.track === track && preview.total >= m.days)
                    .map((m) => (
                      <span key={m.key}>{m.label} learned · </span>
                    ))}
                  {preview.total} {tracks[track]} {preview.total === 1 ? 'day' : 'days'} total.{' '}
                  {!next
                    ? 'Kit complete. Your build keeps evolving.'
                    : 'Next up at ' + next.days + ' days · ' + next.label + '.'}{' '}
                  Nothing gets logged.
                </small>
              </>
            ) : (
              <small>
                {today
                  ? 'Compare past training days in the same outfit.'
                  : 'Your first workout starts this timeline.'}{' '}
                Strength shapes the arms and chest, endurance the waist, and agility the legs. Rest days
                keep every gain.
              </small>
            )}
          </section>
          <div className="spread">
            <h3>
              {viewing ? 'Preview · ' : !future && at < today ? 'Then · ' : ''}
              {spirit.trait}
            </h3>
            {!viewing && (future || at === today) && <b>Level {u.progress.level}</b>}
          </div>
          <p>
            {projectedMood.days
              ? (projectedMood.index === 3
                  ? 'A mix of training styles.'
                  : tracks[projectedMood.index] +
                    ' leads on ' +
                    projectedMood.high +
                    ' of the last ' +
                    projectedMood.days +
                    ' training ' +
                    (projectedMood.days === 1 ? 'day.' : 'days.')) +
                ' ' +
                spirit.stance +
                '.'
              : 'Your recent activities shape ' + name + '’s personality.'}
          </p>
          <Row onClick={() => open('studio', { pal: true })}>
            <Shirt size={19} /> {builds[u.pal.body.form]} build ·{' '}
            {u.build === 'auto' ? 'Follows training' : 'Fixed'}
          </Row>
          <h3>Train by discipline</h3>
          <ProgressRows />
          <small>
            Each discipline counts once per day. Earn moves on days 1, 3, 7, 12 and 30, an effect on day
            3, an accessory on day 7 and kit colors on days 5, 10 and 14. Day 21 unlocks a costume
            color. Your pal keeps growing after that.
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
  const { u, modal: m, open, close, go } = useApp()
  const w = u.workouts.find((w) => w.id === m.workoutId)
  const idx = m.gains.findIndex(Boolean)
  const newMoves = hasStreetRig(u.pal.kind)
    ? moves.filter(({ track, days }) => m.gains[track] && u.progress.attributes[track] === days)
    : []
  const past = u.workouts.filter((row) => row.id !== m.workoutId)
  const previousSkills = earnedSkills(past)
  const freshSkills = earnedSkills(u.workouts).filter(
    (skill) => !previousSkills.some((x) => x.key === skill.key),
  )
  const trained = [...new Set(w.items.map(focusFor).filter(Boolean))]
  const oldFocus = trainingFocus(past)
  const currentFocus = trainingFocus(u.workouts)
  const added = trained.filter((k) => currentFocus[k] > oldFocus[k])
  const credits =
    idx >= 0
      ? m.gains.flatMap((n, i) => (n ? [tracks[i] + ' +1'] : []))
      : added.map((region) => region[0].toUpperCase() + region.slice(1) + ' +1 day')
  const kind = m.records.length
    ? 'record'
    : freshSkills[0]?.key || newMoves[0]?.key || tricks[idx < 0 ? trackOf(w.items[0]) : idx]
  const [act, play] = useState(() => move(kind))
  const [before, compare] = useState(false)
  const change = (idx >= 0 || added.length > 0) && u.build === 'auto'
  const growth = useMemo(
    () => ({
      from: { attributes: u.progress.attributes.map((d, i) => d - m.gains[i]), focus: oldFocus },
      to: { attributes: u.progress.attributes, focus: currentFocus },
    }),
    [u, m],
  )
  const previous = buildFor('auto', growth.from.attributes, growth.from.focus)
  const dayCount = u.progress.days
  const milestone = isMilestone(dayCount) && !past.some((row) => row.date === w.date)
  const reveal = milestone || freshSkills.length > 0 || newMoves.length > 0
  const shown = before ? { ...u.pal, body: previous } : u.pal
  const clothes = rewards.filter(
    (g) => g.need && m.gains[g.track] && u.progress.attributes[g.track] === g.need && g.section === 1,
  )
  const unlocks = [...newMoves, ...freshSkills]
    .map((s) => s.label)
    .concat(
      m.gains.flatMap((n, i) =>
        n ? gates.flatMap((g, k) => (u.progress.attributes[i] === g ? [lines[i][k]] : [])) : [],
      ),
    )
  return (
    <Sheet title={m.level ? 'Level ' + u.progress.level + '!' : 'Workout saved'}>
      <Scape
        gear={[...new Set([...u.pal.gear, 'stars'])]}
        trophies={u.medals?.filter((m) => m.earned).length}
        className="tryOn"
      >
        <Toy
          pal={shown}
          action={act}
          growth={change && !before && act && reveal ? growth : null}
          spirit={spiritFor(
            before ? growth.from.attributes : u.progress.attributes,
            temperament(before ? past : u.workouts),
          )}
        />
        <button
          className="orb"
          aria-label="Replay"
          onClick={() => {
            compare(false)
            play(move(kind))
          }}
        >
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
      {m.relay && (
        <button className="actBar relayEarned" onClick={() => go('Clan')}>
          <Flag size={19} /> +1 relay day{' '}
          <small>
            {m.relay.count === m.relay.current.days
              ? m.relay.current.title + ' unlocked'
              : m.relay.count + ' / 10 this week'}{' '}
            <ChevronRight size={16} />
          </small>
        </button>
      )}
      {reveal && (
        <button className="storyLink" onClick={() => open('replay')}>
          <i>
            <Clapperboard size={23} />
          </i>
          <span>
            <strong>{dayCount === 1 ? 'Your first training day' : dayCount + ' training days'}</strong>
            <small>Watch {u.pal.name}’s training replay</small>
          </span>
          <ChevronRight size={19} />
        </button>
      )}
      {[...freshSkills, ...newMoves.filter((m) => evolvingMoves.includes(m))].map((skill) => (
        <button
          key={skill.key}
          className="actBar"
          onClick={() => {
            compare(false)
            play(move(skill.key))
          }}
        >
          <Play size={16} fill="currentColor" />
          Play {skill.label}
          <small>Learned today</small>
        </button>
      ))}
      {change && (
        <section className="projection">
          <div className="spread">
            <h3>{u.pal.name}’s build</h3>
            <button className="link" onClick={() => open('growth')}>
              Full history <ChevronRight size={14} />
            </button>
          </div>
          <div className="tabs">
            {[true, false].map((old) => (
              <button
                key={String(old)}
                aria-pressed={before === old}
                onClick={() => {
                  compare(old)
                  play(null)
                }}
              >
                {old ? 'Before workout' : 'After workout'}
              </button>
            ))}
          </div>
          {added.length > 0 && (
            <div className="focusMatrix">
              {added.map((k) => (
                <span className="active" key={k}>
                  {k}
                  <b>{before ? oldFocus[k] : currentFocus[k]}d</b>
                </span>
              ))}
            </div>
          )}
          <BuildMeter attributes={u.progress.attributes.map((n, i) => n - (before ? m.gains[i] : 0))} />
          <small>
            {idx < 0
              ? 'Each muscle group tracks its own days. Your training day still counts once.'
              : m.gains
                  .flatMap((gain, i) =>
                    gain
                      ? [
                          [
                            'Strength builds the chest and arms.',
                            'Endurance shapes the waist and stride.',
                            'Agility shapes the legs and stance.',
                          ][i],
                        ]
                      : [],
                  )
                  .join(' ')}
          </small>
        </section>
      )}
      <p>
        {w.name} · {credits.join(' · ') || 'Already counted for this date'}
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
  if (modal.type === 'journal') return <Journal />
  if (modal.type === 'replay') return <Replay />
  if (['intro', 'studio'].includes(modal.type)) return <Studio intro={modal.type === 'intro'} />
  if (['profile', 'goal'].includes(modal.type)) return <ProfilePanel />
  return modal.type === 'reward' ? <Reward /> : <Care />
}
