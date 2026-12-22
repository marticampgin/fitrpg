import { createContext, useContext, useLayoutEffect, useRef } from 'react'
import { ScreenMemory } from './navigation'
import {
  Check,
  Lock,
  Heart,
  Bell,
  Users,
  Pencil,
  X,
  ChevronLeft,
  Notebook,
  CalendarDays,
  Footprints,
  Star,
  Leaf,
  Dumbbell,
  History,
  ScrollText,
  Flame,
} from 'lucide-react'
import { monday, minutes, shift, tracks } from './game'
import { useLight } from './scenery'
import { Horizon } from './adventure'
import { Stage, Aura } from './actor'
import { Character as Avatar } from './actor'
export function Character(props) {
  const { classic } = useApp()
  return classic ? (
    <Avatar {...props} />
  ) : (
    <img className="palFace" src={'/pals/' + (props.player.pal?.kind || 'raccoon') + '.webp'} alt="" />
  )
}
export const Context = createContext(null)
export const useApp = () => useContext(Context)
export function Icon({ id, size = 48 }) {
  const app = useApp()
  if (app && !app.classic) {
    const Glyph =
      {
        sword: Dumbbell,
        boot: Footprints,
        lotus: Leaf,
        dumbbell: Dumbbell,
        heart: Heart,
        close: X,
        star: Star,
        history: History,
        shield: Users,
        bell: Bell,
        pencil: Pencil,
        arrow: ChevronLeft,
        journal: Notebook,
        scroll: ScrollText,
        tent: CalendarDays,
        fire: Flame,
      }[id.replace('art/', '')] || Star
    return <Glyph size={size} strokeWidth={2.5} aria-hidden="true" />
  }
  return (
    <img alt="" className="sprite" style={{ width: size, height: size }} src={'/' + id + '.webp'} />
  )
}
export function Link({ children, onClick }) {
  const { classic } = useApp()
  return (
    <button className="link" onClick={onClick}>
      {children}
      {classic ? (
        <img className="east" alt="" width="12" src="/art/arrow.webp" />
      ) : (
        <ChevronLeft className="east" size={17} />
      )}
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
export const searchKey = (text) => text.toLowerCase().replace(/[-\s]+/g, '')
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
  const { classic } = useApp()
  return (
    <button className="row" onClick={onClick}>
      {children}
      {classic ? (
        <img className="east" alt="" width="14" src="/art/arrow.webp" />
      ) : (
        <ChevronLeft className="east" size={17} />
      )}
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
const sheetControls = 'button,input,textarea,select,a,[tabindex="0"]'
// A software keyboard can shrink the visible viewport without resizing the
// layout viewport. Keep the active workout field clear of both sticky bars.
function fitWorkoutSheet(el) {
  const view = window.visualViewport
  if (!view) return
  let frame
  function resize() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const open = view.scale === 1 && innerHeight - view.height > 100
      el.classList.toggle('keyboardOpen', open)
      if (!open) return
      el.style.setProperty('--keyboard-top', view.offsetTop + 6 + 'px')
      el.style.setProperty('--keyboard-space', Math.max(100, view.height - 12) + 'px')
      const field = document.activeElement
      if (!el.contains(field) || !field.matches('input,textarea')) return
      const box = field.getBoundingClientRect()
      const top = el.querySelector('.sheetHead').getBoundingClientRect().bottom + 8
      const bottom = el.getBoundingClientRect().bottom - 10
      if (box.top < top) el.scrollTop += box.top - top
      else if (box.bottom > bottom) el.scrollTop += Math.min(box.top - top, box.bottom - bottom)
    })
  }
  view.addEventListener('resize', resize)
  view.addEventListener('scroll', resize)
  el.addEventListener('focusin', resize)
  return () => {
    cancelAnimationFrame(frame)
    view.removeEventListener('resize', resize)
    view.removeEventListener('scroll', resize)
    el.removeEventListener('focusin', resize)
  }
}
export function Sheet({ title, children, action, onBack }) {
  const { close, back, step, canBack, error, busy } = useApp()
  const ref = useRef(null)
  const memory = useContext(ScreenMemory)
  useLayoutEffect(() => {
    step.current = onBack
    return () => {
      step.current = null
    }
  }, [onBack, step])
  useLayoutEffect(() => {
    const el = ref.current
    const release =
      el.querySelector('.exercisePicker, .dictate, .reflection, .live') && fitWorkoutSheet(el)
    const saved = memory.get('sheet')
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    el.showModal()
    const heading = el.querySelector('.sheetHead h2')
    const target = saved?.index >= 0 ? el.querySelectorAll(sheetControls)[saved.index] : null
    const focus = target && !target.disabled ? target : heading
    focus.focus({ preventScroll: true })
    const restore = () => {
      el.scrollTop = saved?.scroll || 0
      if (!target) return
      const bounds = target.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      if (bounds.top < box.top + heading.parentElement.offsetHeight || bounds.bottom > box.bottom)
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
    restore()
    // WebKit can finish sizing the dialog after its first layout.
    const frame = saved && requestAnimationFrame(restore)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      release?.()
      el.close()
      document.body.style.overflow = original
    }
  }, [memory])
  useLayoutEffect(() => {
    if (error) ref.current?.scrollTo(0, 0)
  }, [error])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onClickCapture={(e) => {
        // Tapping a button in WebKit need not focus it. Record the opener
        // before closing the dialog can reset either focus or scroll.
        const opener = e.target.closest(sheetControls)
        if (opener) {
          const el = e.currentTarget
          memory.set('sheet', {
            scroll: el.scrollTop,
            index: [...el.querySelectorAll(sheetControls)].indexOf(opener),
          })
        }
      }}
      onCancel={(e) => {
        e.preventDefault()
        back()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="spread sheetHead">
          {(canBack || onBack) && (
            <button aria-label="Back" className="sheetBack" onClick={back}>
              <ChevronLeft size={22} aria-hidden />
            </button>
          )}
          <h2 tabIndex={-1}>{title}</h2>
          {action}
          <button aria-label="Close" onClick={close}>
            <Icon id="art/close" size={18} />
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
  const light = useLight(u.scene)
  return (
    <section className={'camp ' + light}>
      <div className="world" key={light + u.vista}>
        <Horizon track={u.vista} />
        <div className="flames" />
        <div className="firelight" />
        <div className="water" />
        <div className="embers">
          <Motes n={12} />
        </div>
      </div>
      <Motes />
      <Aura perk={u.perk} />
      <button
        className="fireControl"
        aria-label="Camp light and moves"
        title="Camp light and moves"
        onClick={() => open('scenery')}
      />
      <Stage key={u.id} player={u} camp onCompanion={u.dragon ? () => open('companion') : null} />
      <div className="heroInfo">
        <div className="heroName">
          <button className="editName" onClick={() => open('character')}>
            <h1
              style={
                u.name.length > 6 ? { fontSize: u.name.length > 10 ? '1.65em' : '2.2em' } : undefined
              }
            >
              {u.name}
            </h1>
            <Icon id="art/pencil" size="1.25em" />
          </button>
          <div className="rank">
            <strong>Lv. {p.level}</strong>
            {u.focus}
          </div>
          <div className="xpLine">
            <Bar gold val={p.xp} max={p.target} />
            <span>
              {p.xp} / {p.target.toLocaleString('en-US')} XP
            </span>
          </div>
        </div>
        <div className="statsRows">
          {tracks.map((label, i) => (
            <button onClick={() => open('growth', { tab: 0, track: i })} key={label}>
              <Icon id={['sword', 'boot', 'lotus'][i]} size="1.85em" />
              <span className="traitLabel">{label}</span>
              <strong>{p.attributes[i]}</strong>
            </button>
          ))}
        </div>
        <Button onClick={() => open('log')}>
          <span aria-hidden>+</span> Log workout
        </Button>
      </div>
      <div className="campBooks">
        <button className="pixel" onClick={() => open('growth')}>
          <Icon id="art/journal" size="1.45em" />
          Character
        </button>
        <button className="pixel" onClick={() => open('adventure')}>
          <Icon id="art/scroll" size="1.45em" />
          Adventures
          {u.routes.some((r) => r.available > r.step) && <i className="trailReady" />}
        </button>
      </div>
      <aside className="campTools">
        {[
          ['bag', 'Backpack'],
          ['crystal', 'Perks'],
          ['history', 'History'],
        ].map(([id, label], i) => (
          <button
            className="pixel"
            key={id}
            onClick={() => (i ? open('growth', { tab: i }) : open('backpack'))}
          >
            <Icon id={'art/' + id} size="2.64em" />
            {label}
          </button>
        ))}
      </aside>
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
  const { go, u, open } = useApp()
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
          <button className="reportLink" onClick={() => open('report')}>
            <Icon id="art/journal" size={24} />
            Training report<span>Weekly recap</span>
            <img src="/art/arrow.webp" width="12" className="east" alt="" />
          </button>
          {u.demo && (
            <button className="demoStart" onClick={() => open('auth')}>
              <span>Demo profile</span>
              <strong>Start your own character</strong>
              <img className="east" width="12" src="/art/arrow.webp" alt="" />
            </button>
          )}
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
