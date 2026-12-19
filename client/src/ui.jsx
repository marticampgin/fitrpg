import { createContext, useContext, useEffect, useRef } from 'react'
import { X, ChevronRight, Check, Pencil, Backpack, Plus, Lock } from 'lucide-react'
import { item, monday, minutes, shift } from './game'
export const Context = createContext(null)
export const useApp = () => useContext(Context)
export function Icon({ id, size = 48 }) {
  return (
    <img alt="" className="sprite" style={{ width: size, height: size }} src={'/' + id + '.webp'} />
  )
}
export function Link({ children, onClick }) {
  return (
    <button className="link" onClick={onClick}>
      {children}
      <ChevronRight size={17} />
    </button>
  )
}
export function Bar({ val, max, gold }) {
  return (
    <div className={'bar ' + (gold ? 'gold' : '')}>
      <div style={{ width: Math.min(100, (val / max) * 100) + '%' }} />
    </div>
  )
}
export function Button({ children, onClick, plain = false, small = false, ...rest }) {
  return (
    <button
      type="button"
      className={'btn ' + (plain ? 'plain ' : '') + (small ? 'small' : '')}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  )
}
export function Tabs({ options, value, set }) {
  return (
    <div className="tabs">
      {options.map((x, i) => (
        <button key={i} aria-pressed={i === value} onClick={() => set(i)}>
          {x}
        </button>
      ))}
    </div>
  )
}
export function Row({ children, onClick }) {
  return (
    <button className="row" onClick={onClick}>
      {children}
      <ChevronRight size={18} />
    </button>
  )
}
export function Select({ label, options, value, set }) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  )
}
export function Field({ label, value, set, ...props }) {
  return (
    <label>
      {label}
      <input value={value} onChange={(e) => set(e.target.value)} {...props} />
    </label>
  )
}
export function Sheet({ title, children }) {
  const { close, error, busy } = useApp()
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="spread sheetHead">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <div aria-busy={busy} className="stack">
          {children}
        </div>
      </div>
    </dialog>
  )
}
export function Character({ player, portrait = false }) {
  const { avatar, gear = {}, dyes = {}, crests = {}, hair, skin } = player
  const img = '/' + avatar + '.webp'
  function piece(name, filter) {
    return <img key={name} alt="" className={name} style={{ filter }} src={img} />
  }
  const hairFx = {
    black: 'brightness(.36) saturate(.4)',
    gold: 'sepia(1) brightness(1.7) saturate(2)',
    copper: 'sepia(1) saturate(4) hue-rotate(-30deg)',
    silver: 'saturate(.1) brightness(1.9)',
  }
  function tint(slot) {
    let key = gear[slot]
    let hue = dyes[key] ?? item(key)?.hue
    if (hue == null) return null
    return piece(
      slot,
      'grayscale(1) sepia(1) saturate(5) hue-rotate(' + (hue - 45) + 'deg) brightness(1.23)',
    )
  }
  return (
    <div className={portrait ? 'portrait' : 'character'}>
      <div className={'figure ' + (avatar === 'scout' ? 'scout' : 'knight')}>
        {piece('base')}
        {tint('armor')}
        {tint('cape')}
        {['cape', 'armor'].map(
          (slot) =>
            crests[gear[slot]] && (
              <div className={'crest ' + slot + 'Mark'} key={slot} aria-hidden>
                {[...crests[gear[slot]].join('')].map((pixel, i) => (
                  <i key={i} style={{ opacity: Number(pixel) }} />
                ))}
              </div>
            ),
        )}
        {skin > 0 &&
          piece(
            'face',
            ['', 'brightness(.76) saturate(1.15)', 'brightness(.53)', 'brightness(1.25) saturate(.75)'][
              skin
            ],
          )}
        {hairFx[hair] && piece('hair', hairFx[hair])}
        {gear.head && (
          <div className="crown">
            <Icon id="crown" size="100%" />
          </div>
        )}
      </div>
      {!portrait && gear.pet && (
        <div className={'pet ' + gear.pet}>
          <Icon id={gear.pet} size="100%" />
        </div>
      )}
    </div>
  )
}
export function Motes({ n = 24 }) {
  return (
    <div className="motes" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + '%',
            top: 25 + ((i * 29) % 73) + '%',
            animationDelay: -i * 0.71 + 's',
            animationDuration: 5 + (i % 6) + 's',
          }}
        />
      ))}
    </div>
  )
}
export function Hero() {
  const { u, open } = useApp(),
    p = u.progress
  return (
    <section className="hero">
      <div className="world">
        <div className="flames" />
        <div className="firelight" />
        <div className="water" />
        <div className="embers">
          <Motes n={12} />
        </div>
      </div>
      <Motes />
      <button className="actor" aria-label="Customize character" onClick={() => open('character')}>
        <Character player={u} />
      </button>
      <div className="identity">
        <button className="name" onClick={() => open('character')}>
          <h1
            style={
              u.name.length > 6 ? { fontSize: u.name.length > 10 ? '1.45em' : '1.9em' } : undefined
            }
          >
            {u.name}
          </h1>
          <Pencil size="1.25em" />
        </button>
        <div className="level">
          <strong>Level {p.level}</strong>
          <span>
            {p.xp} / {p.target.toLocaleString('en-US')} XP
          </span>
        </div>
        <Bar val={p.xp} max={p.target} gold />
      </div>
      <div className="attributes">
        {['Strength', 'Endurance', 'Agility'].map((x, i) => (
          <button onClick={() => open('stats')} key={x}>
            <Icon id={['sword', 'boot', 'lotus'][i]} size="3.15em" />
            <strong>{p.attributes[i]}</strong>
            {x}
          </button>
        ))}
      </div>
      <div className="heroActions">
        <Button onClick={() => open('log')}>
          <Plus />
          Log workout
        </Button>
        <Button plain onClick={() => open('backpack')}>
          <Backpack />
          Backpack
        </Button>
      </div>
    </section>
  )
}
export function weekData(u, start = monday(u.today), end = shift(start, 7)) {
  const list = u.workouts.filter((w) => w.date >= start && w.date < end)
  const dates = [...new Set(list.map((w) => w.date))]
  return {
    list,
    dates,
    active: minutes(list.reduce((n, w) => n + w.minutes, 0)),
    xp: dates.reduce((s, d) => s + (u.progress.xpByDay[d] || 0), 0),
  }
}
export function Week({ data }) {
  const { u, open } = useApp(),
    { list, dates, active, xp } = data || weekData(u)
  return (
    <>
      <div className="days">
        {[...'MTWTFSS'].map((d, i) => {
          const date = shift(monday(u.today), i),
            done = dates.includes(date)
          return (
            <button
              key={i}
              aria-label={date + (done ? ' trained' : '')}
              disabled={date > u.today}
              onClick={() => open('day', { date })}
            >
              {d}
              <span className={(done ? 'done ' : '') + (u.today === date ? 'today' : '')}>
                {done && <Check size="75%" strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>
      <Summary list={list} xp={xp} active={active} />
    </>
  )
}
export function Summary({ list, xp, active }) {
  return (
    <div className="metrics">
      <div>
        Workouts<strong>{list.length}</strong>
      </div>
      <div>
        Active time<strong>{active}</strong>
      </div>
      <div>
        XP gained<strong>+{xp.toLocaleString()}</strong>
      </div>
    </div>
  )
}
export function quests(u) {
  const days = u.progress.days
  return [
    [
      'fire',
      'Keep the Flame',
      'Train on 4 different days',
      weekData(u).dates.length,
      4,
      100,
      'Log four training days in a single week. Rest days are yours to choose. The flame resets on Monday.',
      '30 coins · Flamekeeper',
    ],
    ...(u.clan
      ? [
          [
            'golem',
            'Stonewarden',
            'Complete 10 clan workouts',
            u.clan.current,
            10,
            100,
            'Each member can contribute once a day. Train with your clan this week to earn a share of the reward when the guardian falls.',
            '50 coins · Crown of the Vale',
          ],
        ]
      : []),
    [
      'portal',
      'The Sunken Gate',
      days ? 'Train on 4 more days after level 2' : 'Reach level 2 to enter',
      Math.max(0, days - 1),
      4,
      200,
      'A wisp waits behind the gate. Return on four different days after your first session. Take as long as you like.',
      '60 coins · Vale wisp',
    ],
    [
      'steel',
      'First Light',
      'Log your first workout',
      days,
      1,
      140,
      'Every new training day is worth 140 XP and 20 coins. Your first also unlocks the Glacier plate.',
      '20 coins · Glacier plate',
    ],
  ]
}
export function Quest({ q }) {
  let [icon, name, desc, value, max, reward] = q
  const { open } = useApp()
  return (
    <button className="quest" onClick={() => open('quest', { q })}>
      <Icon id={icon} size="100%" />
      <div className="questText">
        <h3>{name}</h3>
        {desc}
      </div>
      <div className="progress">
        <Bar val={value} max={max} />
        {Math.min(value, max)}/{max}
      </div>
      <span className="reward">
        {value >= max ? (
          <Check />
        ) : icon === 'portal' && desc.startsWith('Reach') ? (
          <Lock size={16} />
        ) : (
          '+' + reward + ' XP'
        )}
      </span>
    </button>
  )
}
export function Camp() {
  const { go, u } = useApp()
  return (
    <>
      <Hero />
      <div className="campContent wrap">
        <section>
          <div className="spread">
            <h2>This week</h2>
            <Link onClick={() => go('Training')}>View training</Link>
          </div>
          <Week />
        </section>
        <section>
          <div className="spread">
            <h2>Active quests</h2>
            <Link onClick={() => go('Quests')}>View all</Link>
          </div>
          {quests(u)
            .slice(0, 2)
            .map((q) => (
              <Quest key={q[0]} q={q} />
            ))}
        </section>
      </div>
    </>
  )
}
