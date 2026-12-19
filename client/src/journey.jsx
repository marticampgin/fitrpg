import { prizes, rankFor, forms, formFor } from './evolution'
import { techniques } from './techniques'
import { trails } from './trails'
import { RegaliaIcon } from './regalia'
import { Horizon } from './adventure'
import { bonds } from './bond'
import { Stage, Aura } from './actor'
import { useState } from 'react'
import { Lock } from 'lucide-react'
import {
  Character,
  Icon,
  Link,
  Bar,
  Button,
  Tabs,
  Sheet,
  Row,
  Select,
  Field,
  Quest,
  quests,
  useApp,
  Motes,
} from './ui'
import { item, inventory, season, perks, tracks } from './game'
export function Challenges() {
  const { u, open, modal, go } = useApp()
  const q = modal?.q
  if (q)
    return (
      <Sheet title={q[1]}>
        <div className="center">
          <Icon id={q[0]} size={116} />
          <h3>{q[3] >= q[4] ? 'Complete' : q[2]}</h3>
        </div>
        <div className="spread">
          <span>Progress</span>
          <span>
            {Math.min(q[3], q[4])} / {q[4]}
          </span>
        </div>
        <Bar val={q[3]} max={q[4]} />
        <p>{q[6]}</p>
        <strong className="goldText">
          +{q[5]} XP · {q[7]}
        </strong>
        {q[3] < q[4] ? (
          <Button onClick={() => open('log')}>Log workout</Button>
        ) : (
          <Button onClick={() => open('backpack')}>Backpack</Button>
        )}
      </Sheet>
    )
  const qs = quests(u),
    p = u.progress,
    chapter = season(u.today),
    chapterCount = p.chapters[chapter.key] || 0
  return (
    <div className="page wrap">
      <div className="spread">
        <h2>Quests</h2>
        <Link onClick={() => open('notes')}>Field Notes</Link>
      </div>
      <div className="two">
        <section className="stack">
          <h3>This week</h3>
          <div>
            {qs
              .filter((x) => ['fire', 'golem'].includes(x[0]))
              .map((x) => (
                <Quest key={x[0]} q={x} />
              ))}
          </div>
          {!u.clan && (
            <Row onClick={() => go('Clan')}>
              <Icon id="art/shield" size={25} />
              Join a clan for weekly quests
            </Row>
          )}
          <div className="line">
            <Icon id="wisp" size={62} />
            <div className="stack chapter">
              <h3>{chapter.name}</h3>
              <span>
                {Math.min(12, chapterCount)} / 12 training days by the end of {chapter.end}
              </span>
              <Bar val={chapterCount} max={12} gold />
              <small className="goldText">
                {chapterCount >= 12 ? 'Earned · ' : ''}80 coins · {chapter.title}
              </small>
            </div>
          </div>
          <h3>Milestones</h3>
          <Quest q={qs.at(-1)} />
          <div className="line">
            <Icon id="crown" />
            <div>
              <h3>Titles</h3>
              <p>{p.titles.join(' · ')}</p>
            </div>
          </div>
        </section>
        <section className="stack">
          <button className="artBox" onClick={() => open('quest', { q: qs.at(-2) })}>
            <Motes />
            <Icon id="portal" size={138} />
            <h2>The Sunken Gate</h2>
            {p.level < 2 ? (
              <span className="line">
                <Lock size={16} />
                Unlocks at level 2
              </span>
            ) : p.days >= 5 ? (
              'Cleared · Riftwalker'
            ) : (
              p.days - 1 + ' / 4 training days'
            )}
          </button>
          <p>
            A wisp waits behind the gate. Train on four different days after reaching level 2 to bring
            it back to camp.
          </p>
          <Button onClick={() => open('log')}>Log workout</Button>
        </section>
      </div>
    </div>
  )
}
export function Collection() {
  const { u, open, modal, send, go, request, setError, notify } = useApp()
  const bag = modal?.type === 'backpack'
  const [draft, setDraft] = useState(null),
    [theme, setTheme] = useState(''),
    [thinking, think] = useState(false)
  const p = u.progress,
    preview = draft
      ? {
          ...u,
          gear: { ...u.gear, [draft.slot]: draft.id },
          dyes: { ...u.dyes, [draft.id]: draft.hue },
          crests: { ...u.crests, [draft.id]: draft.crest },
        }
      : u
  const items = inventory.filter((x) => (bag ? p.owned.includes(x.id) : x.price))
  async function paint() {
    think(true)
    try {
      let res = await request('interpret', { mode: 'color', text: theme })
      setDraft({ ...draft, hue: res.hue, crest: res.crest })
    } catch {
      setError('Palette unavailable. Pick a hue below.')
    } finally {
      think(false)
    }
  }
  const art = (
    <div className="showcase">
      <Motes />
      <Aura perk={preview.perk} />
      <Stage player={preview} />
    </div>
  )
  const list = (
    <div className="stack">
      {draft ? (
        <>
          <h3>Dye {draft.name}</h3>
          {u.ai && (
            <div className="line">
              <Field
                label="AI embroidery theme"
                value={theme}
                set={setTheme}
                placeholder="Moonlit lake"
              />
              <Button disabled={thinking || !theme} plain onClick={paint}>
                <Icon id="art/star" size={18} />
                {thinking ? 'Drawing…' : 'Create'}
              </Button>
            </div>
          )}
          {draft.crest && (
            <button className="link" onClick={() => setDraft({ ...draft, crest: null })}>
              Remove embroidery
            </button>
          )}
          <label>
            Hue
            <input
              type="range"
              min="0"
              max="360"
              value={draft.hue}
              onChange={(e) => setDraft({ ...draft, hue: +e.target.value })}
            />
          </label>
          <Button
            onClick={() =>
              send('dye', { key: draft.id, hue: draft.hue, crest: draft.crest }, () => setDraft(null))
            }
          >
            Save color
          </Button>
          <Button plain onClick={() => setDraft(null)}>
            Cancel
          </Button>
        </>
      ) : (
        <>
          <div className="spread">
            <h3>{bag ? 'Equipment' : 'Outfitter'}</h3>
            <span className="wallet">
              <Icon id="coin" size={24} />
              {p.coins}
            </span>
          </div>
          {!items.length && <p>Your first training day unlocks the Glacier plate.</p>}
          <div>
            {items.map((x) => {
              const on = u.gear[x.slot] === x.id,
                owned = p.owned.includes(x.id)
              return (
                <div className="item" key={x.id}>
                  <Icon id={x.id} size={56} />
                  <div>
                    <strong>{x.name}</strong>
                    <small>
                      {x.slot === 'pet'
                        ? 'Companion'
                        : x.slot === 'head'
                          ? 'Headwear'
                          : x.slot === 'armor'
                            ? 'Armor'
                            : 'Cape'}
                    </small>
                  </div>
                  {owned ? (
                    <>
                      {x.hue != null && bag && (
                        <button
                          className="link"
                          onClick={() =>
                            setDraft({ ...x, crest: u.crests?.[x.id], hue: u.dyes[x.id] ?? x.hue })
                          }
                        >
                          Dye
                        </button>
                      )}
                      <Button
                        small
                        plain={on}
                        onClick={() => send('equip', { key: x.id, on: !on }, () => {})}
                      >
                        {on ? 'Remove' : 'Equip'}
                      </Button>
                    </>
                  ) : (
                    <Button
                      small
                      disabled={x.price > p.coins}
                      onClick={() =>
                        send('buy', { key: x.id }, () => notify(x.name + ' added to backpack'))
                      }
                    >
                      <Icon id="coin" size={20} />
                      {x.price}
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
          {bag ? (
            <Row onClick={() => go('Shop')}>Visit shop</Row>
          ) : (
            <p>Earn 20 coins each training day. Equipment changes your appearance only.</p>
          )}
        </>
      )}
    </div>
  )
  return bag ? (
    <Sheet title="Backpack">
      {art}
      {list}
    </Sheet>
  ) : (
    <div className="page wrap">
      <div className="spread">
        <h2>Shop</h2>
        <Link onClick={() => open('backpack')}>
          <Icon id="art/bag" size={26} /> Backpack
        </Link>
      </div>
      <div className="two shop">
        {art}
        {list}
      </div>
    </div>
  )
}
function Victory({ u, modal }) {
  const [show, replay] = useState(0)
  const track = modal.looks?.[0] ?? modal.trails?.[0] ?? modal.gains?.findIndex((n) => n > 0)
  const milestone =
    modal.level ||
    modal.grew ||
    modal.bond ||
    modal.looks?.length ||
    modal.trails?.length ||
    modal.records?.length
  const move = techniques[track]
  return (
    <div className={'showcase victory vista' + (track >= 0 ? track : 0)}>
      <Horizon track={u.vista} />
      <Motes n={15} />
      <Stage key={show} player={u} celebrate preview={milestone && move ? { kind: move.id } : null} />
      {!!milestone && (
        <>
          <div key={'rays' + show} aria-hidden="true" className="victoryRays">
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} style={{ '--n': i }} />
            ))}
          </div>
          <button
            className="replay pixel"
            aria-label="Replay celebration"
            onClick={() => replay((n) => n + 1)}
          >
            Replay
          </button>
        </>
      )}
    </div>
  )
}
export function Profile() {
  const { u, send, open, close, modal, go, switchTheme } = useApp(),
    p = u.progress
  const [player, setPlayer] = useState(u),
    [login, setLogin] = useState(0),
    [handle, setHandle] = useState(''),
    [password, setPassword] = useState('')
  const set = (k) => (v) => setPlayer({ ...player, [k]: v })
  function auth(e) {
    e.preventDefault()
    send(login ? 'login' : 'register', { handle, password }, () => {
      go('Camp')
      if (!login) open('intro', { first: true })
    })
  }
  switch (modal.type) {
    case 'auth':
      return (
        <Sheet title="Account">
          <Tabs value={login} options={['Create account', 'Sign in']} set={setLogin} />
          <form className="stack" onSubmit={auth}>
            <Field
              label="Username"
              autoComplete="username"
              value={handle}
              set={setHandle}
              required
              maxLength={16}
            />
            <Field
              type="password"
              autoComplete={login ? 'current-password' : 'new-password'}
              value={password}
              set={setPassword}
              label="Password · 10 characters minimum"
              required
              minLength={10}
            />
            <Button type="submit">{login ? 'Sign in' : 'Create account'}</Button>
          </form>
          <p>Demo activity stays separate. A new character begins at level 1.</p>
        </Sheet>
      )
    case 'intro':
      return (
        <Sheet title="Welcome to Waybound">
          <div className="showcase victory">
            <Stage player={u} celebrate />
            <Motes />
          </div>
          <p>
            Log your first workout to earn a clasp and teach {u.dragon.name} to fly. Lift for ruby, walk
            or run for sky blue, or try yoga for lotus.
          </p>
          <p>
            Your first session each day earns 140 XP and 20 coins. Open Character to see what’s next.
            Rest days never undo your progress.
          </p>
          <Button onClick={() => open('character')}>Create your look</Button>
          <Button plain onClick={close}>
            Skip
          </Button>
        </Sheet>
      )
    case 'character':
      return (
        <Sheet title="Character">
          <div className="showcase">
            <Stage player={player} />
            <Motes />
          </div>
          <Field label="Name" value={player.name} set={set('name')} maxLength={16} />
          <Tabs
            options={['Knight', 'Ranger']}
            value={player.avatar === 'hero' ? 0 : 1}
            set={(v) => set('avatar')(v ? 'scout' : 'hero')}
          />
          <div className="pair">
            <Select
              label="Hair color"
              value={player.hair}
              options={['natural', 'black', 'gold', 'copper', 'silver']}
              set={set('hair')}
            />
            <Select
              label="Skin tone"
              value={['Warm', 'Tan', 'Deep', 'Light'][player.skin]}
              set={(v) => set('skin')(['Warm', 'Tan', 'Deep', 'Light'].indexOf(v))}
              options={['Warm', 'Tan', 'Deep', 'Light']}
            />
          </div>
          <div className="pair">
            <Select label="Title" value={player.title} set={set('title')} options={p.titles} />
            <Select
              label="Availability"
              value={player.status}
              set={set('status')}
              options={['Hidden', 'Available', 'Training', 'Resting']}
            />
          </div>
          <Button
            onClick={() => {
              let { name, avatar, hair, skin, status, title } = player
              send('profile', { name, avatar, hair, skin, status, title })
            }}
          >
            Save character
          </Button>
        </Sheet>
      )
    case 'stats':
      return (
        <Sheet title={p.focus}>
          <div className="center">
            <Character player={u} portrait />
            <h3>
              {u.name} · Level {p.level}
            </h3>
            <p>
              {p.days} training days · {p.totalXP.toLocaleString()} XP
            </p>
          </div>
          {['Strength · weights and calisthenics', 'Endurance · cardio', 'Agility · mobility'].map(
            (x, i) => (
              <div className="line" key={x}>
                <Icon id={['sword', 'boot', 'lotus'][i]} />
                <strong>{p.attributes[i]}</strong> {x}
              </div>
            ),
          )}
          <p>
            Each discipline adds one point per training day. These game attributes reflect
            participation, not measured fitness.
          </p>
        </Sheet>
      )
    case 'notes':
      return (
        <Sheet title="Field Notes">
          <article className="stack">
            <Icon id="boot" size={68} />
            <h3>Who comes last?</h3>
            <p>
              On 2 October 2004, thirteen runners turned up in Bushy Park for a timed five kilometres.
              Five volunteers helped. The finish tokens were washers from a hardware shop.
            </p>
            <p>
              In 2017, parkrun made a particular volunteer role mandatory. A tail walker would finish
              behind the last participant.
            </p>
            <p>
              <em>Reflection</em> · Imagine arriving at the start with one quiet worry about how slowly
              you walk. Someone has put their name on a roster to take that worry home with them.
            </p>
            <a
              href="https://magazine.parkrun.com/twenty-years-and-just-getting-started/"
              target="_blank"
              rel="noreferrer"
            >
              Source · parkrun magazine
            </a>
            <hr />
            <Icon id="crown" size={68} />
            <h3>Two places on the podium</h3>
            <p>
              At the Tokyo Olympics, Mutaz Essa Barshim and Gianmarco Tamberi finished level in the
              men’s high jump. They could have gone to a jump-off. Both chose to share gold.
            </p>
            <p>
              <em>Reflection</em> · In a sport that measures differences in centimetres, two rivals
              could agree on precisely where to stop measuring.
            </p>
            <a
              href="https://library.olympics.com/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?documentId=3156837&parentDocumentId=1447375&skipCopyright=true&skipWatermark=true#page=2"
              target="_blank"
              rel="noreferrer"
            >
              Source · Journal of Olympic History
            </a>
          </article>
        </Sheet>
      )
    case 'reward':
      return (
        <Sheet title={modal.level ? 'Level ' + p.level + ' reached' : 'Workout saved'}>
          <div className="celebrate center">
            <Victory u={u} modal={modal} />
            {modal.looks?.map((i) => (
              <Link
                key={i}
                onClick={() =>
                  open('growth', {
                    track: i,
                    preview:
                      u.look.track === i && u.look.rank === rankFor(p.attributes[i])
                        ? null
                        : rankFor(p.attributes[i]),
                  })
                }
              >
                <span className="trophy">
                  <RegaliaIcon track={i} part={Math.min(2, rankFor(p.attributes[i]) - 1)} />
                </span>
                {prizes[i][rankFor(p.attributes[i]) - 1]} earned
              </Link>
            ))}
            {modal.trails?.map((i) => (
              <Link key={'trail' + i} onClick={() => open('adventure', { track: i })}>
                {trails[i].name} · New stop ready
              </Link>
            ))}
            {modal.looks
              ?.filter((i) => rankFor(p.attributes[i]) === 2)
              .map((i) => (
                <Link key={'move' + i} onClick={() => open('scenery', { track: i, play: true })}>
                  {techniques[i].spirit} joined {techniques[i].name}
                </Link>
              ))}
            {modal.grew && (
              <Link onClick={() => open('companion')}>
                {u.dragon.name} · {forms[formFor(p.days)].name} unlocked
              </Link>
            )}
            {modal.learned?.map((i) => (
              <Link key={i} onClick={() => open('scenery', { track: i })}>
                {techniques[i].name} learned
              </Link>
            ))}
            {modal.bond && !modal.grew && (
              <Link onClick={() => open('companion')}>
                {u.dragon.name} · {bonds[u.dragon.tier].name}
              </Link>
            )}
            {modal.gains?.some((n) => n > 0) && (
              <div className="traitGains">
                {modal.gains.map(
                  (n, i) =>
                    n > 0 && (
                      <strong key={i}>
                        <Icon id={['sword', 'boot', 'lotus'][i]} size={23} />+{n} {tracks[i]}
                      </strong>
                    ),
                )}
              </div>
            )}
            {modal.records?.map((r) => (
              <div key={r.name} className="newRecord">
                <Icon id="art/star" size={28} />
                <div>
                  <strong>New record · {r.name}</strong>
                  <small>
                    {r.label} · {r.old} → {r.value}
                  </small>
                </div>
              </div>
            ))}
            {modal.perks?.map((k) => (
              <strong key={k}>{perks.find((x) => x.key === k)?.name} unlocked</strong>
            ))}
            <h2 className="goldText">{modal.xp > 0 ? '+' + modal.xp + ' XP' : 'Training recorded'}</h2>
            <p>
              {modal.coins > 0 ? '+' + modal.coins + ' coins' : 'Each training day earns rewards once.'}
            </p>
            {modal.unlocks.map((id) => (
              <div className="line" key={id}>
                <Icon id={id} />
                {item(id).name} unlocked
              </div>
            ))}
          </div>
          <div className="spread">
            <strong>Level {p.level}</strong>
            <span>
              {p.xp} / {p.target.toLocaleString('en-US')} XP
            </span>
          </div>
          <Bar gold val={p.xp} max={p.target} />
          <div className={modal.unlocks.length ? 'pair' : 'stack'}>
            {modal.unlocks.length > 0 && (
              <Button small plain onClick={() => open('backpack')}>
                Open backpack
              </Button>
            )}
            <Button small onClick={close}>
              Done
            </Button>
          </div>
        </Sheet>
      )
    default:
      return (
        <Sheet title={u.name}>
          <Button plain onClick={switchTheme}>
            Switch to Pepstep
          </Button>
          <div className="line">
            <Character player={u} portrait />
            <div>
              {u.title} · Level {p.level}
              <p>{u.demo ? 'Demo character' : '@' + u.handle}</p>
            </div>
          </div>
          {u.demo && (
            <Button onClick={() => open('auth')}>
              <Icon id="art/scroll" size={24} />
              Create account or sign in
            </Button>
          )}
          <Row onClick={() => open('character')}>
            <Icon id="art/pencil" size={25} />
            Edit character and availability
          </Row>
          <Row onClick={() => open('growth', { tab: 0 })}>
            <Icon id="art/crystal" size={25} />
            Attributes
          </Row>
          <Row onClick={() => open('scenery')}>
            <Icon id="fire" size={25} />
            Campfire settings
          </Row>
          <Row onClick={() => open('friends')}>
            <Icon id="art/shield" size={25} />
            Friends
          </Row>
          <Row onClick={() => open('notes')}>
            <Icon id="art/journal" size={25} />
            Field Notes
          </Row>
          <Row onClick={() => open('intro')}>
            <Icon id="art/tent" size={25} />
            Revisit introduction
          </Row>
          <small>
            Workouts use {u.zone} time. Only sessions you share are visible to friends and clan members.
          </small>
          {!u.demo && (
            <Button plain onClick={() => send('logout', {}, () => go('Camp'))}>
              Sign out
            </Button>
          )}
        </Sheet>
      )
  }
}
