import { useEffect, useRef, useState } from 'react'
import { useApp, Sheet, Icon, Bar, Button, Tabs, Motes, Field, Link } from './ui'
import { Drake } from './drake'
import { bonds, scales, canWear } from './bond'
import { formFor, forms, fireside } from './evolution'
import { stamp } from './analytics'
import { tracks } from './game'

const tricks = [
  ['Pet', 'heart', 'happy', 'That’s the spot!'],
  ['Nap', 'tent', 'sleep', 'Five more minutes…'],
  ['Fly', 'boot', 'soar', 'Look, no hands!'],
  ['Spark', 'fire', 'happy', 'A little warmer.'],
  ['Stars', 'star', 'soar', 'Make a wish.'],
]
function Story({ u }) {
  const { open, send } = useApp()
  const dates = Object.keys(u.progress.xpByDay).sort()
  const pin = u.workouts.find((w) => w.id === u.dragon.favorite)
  const [choose, set] = useState(false)
  const [search, query] = useState('')
  const visible = [...u.workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((w) =>
      [w.date, w.name, ...w.items.map((a) => a.name)]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
  return (
    <>
      <div className="spread">
        <h3>Camp memory</h3>
        {u.workouts.length > 0 && (
          <button className="link" onClick={() => set(!choose)}>
            {choose ? 'Cancel' : pin ? 'Change' : 'Choose'}
          </button>
        )}
      </div>
      {choose ? (
        <>
          <Field
            value={search}
            set={query}
            label="Find a workout"
            placeholder="Exercise, workout or date"
          />
          <div className="memoryPicker">
            {visible.map((w) => (
              <button
                key={w.id}
                className="inspect"
                onClick={() => send('favorite', { id: w.id }, () => set(false))}
              >
                <span>{w.name}</span>
                <small>{stamp(w.date, { dateStyle: 'medium' })}</small>
              </button>
            ))}
          </div>
          {!visible.length && <small>No matching workouts.</small>}
        </>
      ) : pin ? (
        <>
          <button className="pinned" onClick={() => open('log', { edit: pin })}>
            <Icon id="art/heart" size={31} />
            <span>
              <strong>{pin.name}</strong>
              <small>
                {stamp(pin.date, { dateStyle: 'medium' })}
                {pin.note ? ' · ' + pin.note : ''}
              </small>
            </span>
          </button>
          <button className="link" onClick={() => send('favorite', { id: null }, () => {})}>
            Unpin memory
          </button>
        </>
      ) : (
        <small>Pin a workout to hear {u.name} remember it when you tap them at camp.</small>
      )}
      <h3>Growing together</h3>
      <div className="bondHistory">
        {bonds.slice(1).map((b) => {
          const date = dates[b.days - 1]
          return (
            <button key={b.days} disabled={!date} onClick={() => open('day', { date })}>
              <Icon id={date ? 'art/star' : 'art/history'} size={29} />
              <div>
                <strong>{b.name}</strong>
                <small>{date ? b.story : b.days + ' training days'}</small>
              </div>
              <b>{date ? stamp(date, { dateStyle: 'medium' }) : 'Locked'}</b>
            </button>
          )
        })}
      </div>
    </>
  )
}
export function Companion() {
  const { u, send, open, busy } = useApp()
  const { name, hue, tier } = u.dragon
  const [tab, setTab] = useState(0),
    [selected, setForm] = useState(u.dragon.automatic ? null : u.dragon.form),
    [draft, setName] = useState(name),
    [color, setColor] = useState(hue)
  const [trick, play] = useState(null),
    timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  function perform(i) {
    clearTimeout(timer.current)
    play({ i, id: Date.now() })
    timer.current = setTimeout(() => play(null), i === 1 ? 5600 : 2800)
  }
  const next = bonds[tier + 1],
    p = u.progress
  const v = fireside(u)
  const unlockedForm = formFor(p.days)
  const shown = tab === 1 ? (selected ?? unlockedForm) : u.dragon.form
  const locked = shown > unlockedForm
  const active = trick ? tricks[trick.i] : null
  const special = trick?.i === 5
  const dialog = special ? v.chant : active?.[3] || (tab === 1 && locked ? 'One day…' : v.reply)
  const available = tricks.slice(0, Math.min(5, tier + 2))
  function save(follow) {
    send('companion', { name: draft.trim(), hue: color, follow, form: selected }, () => {
      setTab(0)
      perform(0)
      document.querySelector('dialog')?.scrollTo(0, 0)
    })
  }
  return (
    <Sheet title="Companion">
      <div className={'den trick' + (trick?.i ?? '') + (special ? ' talent talent' + v.index : '')}>
        <Motes />
        <div className="drakeSpeech" role="status">
          {dialog}
        </div>
        <button
          className="playDrake"
          key={trick?.id}
          aria-label={'Pet ' + name}
          onClick={() => perform(0)}
        >
          <Drake form={shown} pose={special ? v.pet : active?.[2]} hue={tab === 1 ? color : hue} />
        </button>
        {special && (
          <div className="talentFx" aria-hidden key={'show' + trick.id}>
            <span className="spriteFx" style={{ '--strip': (v.index * 100) / 3 + '%' }} />
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ '--n': i }} />
            ))}
          </div>
        )}
        {trick && !special && (
          <div key={'fx' + trick.id} className="trickArt" aria-hidden>
            {trick.i === 3 ? (
              <div className="flames" />
            ) : (
              Array.from({ length: trick.i === 4 ? 15 : 4 }, (_, i) => (
                <i key={i} style={{ '--n': i, '--x': ((i * 43) % 98) + '%' }}>
                  {trick.i === 1 ? (
                    'z'
                  ) : (
                    <Icon id={trick.i === 0 ? 'art/heart' : 'art/star'} size={16} />
                  )}
                </i>
              ))
            )}
          </div>
        )}
        <div className="denName">
          <h2 className={name.length > 9 ? 'longName' : ''}>{name}</h2>
          <strong>{forms[shown].name}</strong>
        </div>
      </div>
      <div className="tricks">
        {available.map(([label, icon], i) => (
          <button className="pixel" key={label} onClick={() => perform(i)}>
            <Icon id={['fire', 'boot'].includes(icon) ? icon : 'art/' + icon} size={25} />
            {label}
          </button>
        ))}
      </div>
      <Tabs
        options={['Bond', 'Look', 'Memories']}
        value={tab}
        set={(i) => {
          play(null)
          setTab(i)
        }}
      />
      {tab === 0 ? (
        <>
          <div className="spread">
            <h3>{bonds[tier].name}</h3>
            <span>
              {p.days} {p.days === 1 ? 'day' : 'days'} together
            </span>
          </div>
          <Bar val={p.days} max={next?.days || 50} gold />
          <Link onClick={() => open('adventure')}>Adventures with {name}</Link>
          <p>{bonds[tier].story}</p>
          {next ? (
            <small>
              {next.days - p.days} more training {next.days - p.days === 1 ? 'day' : 'days'} until{' '}
              {next.name}. Rest days never undo your bond.
            </small>
          ) : (
            <small>Every bond milestone reached.</small>
          )}
          {v.trick && (
            <button
              className="techSelect talentControl"
              onClick={() => {
                perform(5)
                document.querySelector('dialog')?.scrollTo(0, 0)
              }}
            >
              <i className="spiritIcon">
                <i className="spriteFx" style={{ '--strip': (v.index * 100) / 3 + '%' }} />
              </i>
              <span>
                <strong>Watch {v.trick}</strong>
                <small>
                  {v.index === 3 ? 'Mixed training' : tracks[v.index]} · {name}’s favorite trick lately
                </small>
              </span>
              <img width="13" className="east" src="/art/arrow.webp" alt="" />
            </button>
          )}
          <button className="inspect nextForm" onClick={() => setTab(1)}>
            <span>
              <strong>
                {forms[unlockedForm + 1]
                  ? 'Next form · ' + forms[unlockedForm + 1].name
                  : 'All three forms earned'}
              </strong>
              <small>
                {forms[unlockedForm + 1]
                  ? 'At ' + forms[unlockedForm + 1].days + ' training days · Preview'
                  : 'Choose a form and scale color'}
              </small>
            </span>
            <img className="east" width="13" src="/art/arrow.webp" alt="" />
          </button>
          {u.gear.pet && (
            <Button
              plain
              onClick={() => send('companion', { name, hue, follow: true }, () => perform(0))}
            >
              Bring {name} to camp
            </Button>
          )}
          <div className="spread">
            <Link onClick={() => open('growth', { tab: 0 })}>{u.name}’s traits</Link>
            <Link onClick={() => setTab(2)}>Bond history</Link>
          </div>
        </>
      ) : tab === 1 ? (
        <>
          <div className="forms">
            {forms.map((form, i) => (
              <button
                key={form.name}
                aria-pressed={i === shown}
                onClick={() => {
                  setForm(i)
                  perform(i === 0 ? 0 : 2)
                }}
              >
                <Drake form={i} hue={color} />
                <strong>{form.name}</strong>
                <small>{i > unlockedForm ? form.days + ' days' : 'Earned'}</small>
              </button>
            ))}
          </div>
          <div className="spread">
            <small>
              {locked
                ? 'Preview · ' +
                  (forms[shown].days - p.days) +
                  ' more training ' +
                  (forms[shown].days - p.days === 1 ? 'day' : 'days')
                : selected === null
                  ? 'Grows automatically'
                  : 'Keep this form'}
            </small>
            {selected !== null && (
              <button className="link" onClick={() => setForm(null)}>
                Auto grow
              </button>
            )}
          </div>
          <Field label="Companion name" value={draft} set={setName} maxLength={16} />
          <div className="scales">
            {scales.map((scale) => {
              const unlocked = canWear(p, scale)
              return (
                <button
                  key={scale.name}
                  disabled={!unlocked}
                  aria-pressed={scale.hue === color}
                  onClick={() => setColor(scale.hue)}
                >
                  <Drake form={shown} hue={scale.hue} />
                  <strong>{scale.name}</strong>
                  {!unlocked && (
                    <small>
                      {scale.need} {tracks[scale.track] || 'days'}
                    </small>
                  )}
                </button>
              )
            })}
          </div>
          <Button disabled={!draft.trim() || busy || locked} onClick={() => save(false)}>
            Save companion
          </Button>
        </>
      ) : (
        <Story u={u} />
      )}
    </Sheet>
  )
}
