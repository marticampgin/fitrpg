import { useEffect, useState, useRef } from 'react'
import { useApp, Sheet, Button, Icon, Bar, Row, Character, Motes } from './ui'
import { Drake } from './drake'
import { Toy, move } from './toy-view'
import { lines, gates, tricks } from './closet'
import {
  begin,
  elapsed,
  pause,
  clock,
  block,
  previousSets,
  completeSet,
  validSet,
  collect,
} from './session'
import { day, trackOf, tracks, detail } from './game'
import { suggestions, trained, prizes, thresholds } from './evolution'
import { stamp, shortTime } from './analytics'

function useTime(active) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    if (!active) return
    const tick = () => set(Date.now())
    tick()
    const id = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [active])
  return now
}
function Yard({ children, pose = 'idle', action }) {
  const { u, classic } = useApp()
  return (
    <div className="yard">
      {classic && <Motes n={12} />}
      <div className="partners">
        {!classic ? (
          <Toy pal={u.pal} passive interactive={false} action={action} />
        ) : (
          <>
            <Character player={{ ...u, gear: { ...u.gear, pet: null } }} action={action} />
            <Drake form={u.dragon.form} pose={pose} hue={u.dragon?.hue} />
          </>
        )}
      </div>
      <div>{children}</div>
    </div>
  )
}
function coverage(moves) {
  const sets = moves.flatMap((b) => b.sets)
  return { done: sets.filter((s) => s.done).length, total: sets.length }
}
export function LiveChip() {
  const { session: s, open, u, classic } = useApp()
  const now = useTime(s.since !== null)
  const time = elapsed(s, now)
  const resting = s.until > time
  return (
    <button className="liveChip pixel" aria-label="Return to live workout" onClick={() => open('live')}>
      {classic ? (
        <Drake form={u.dragon.form} hue={u.dragon.hue} pose={resting ? 'sleep' : 'idle'} />
      ) : (
        <Character player={u} portrait />
      )}
      <span>{s.review ? 'Review' : s.since === null ? 'Paused' : resting ? 'Rest' : 'Live'}</span>
      <strong>{clock(resting ? Math.ceil((s.until - time) / 1000) * 1000 : time)}</strong>
      <img src="/art/arrow.webp" width="13" className="east" alt="" />
    </button>
  )
}
function Setup({ start, choose }) {
  const { u, modal, open, classic } = useApp()
  const track = modal.track
  if (track != null)
    return (
      <>
        <Yard>
          <small>Training with {classic ? u.name : u.pal.name}</small>
          <h3>{tracks[track]}</h3>
        </Yard>
        <div className="spread">
          <h3>Choose a workout</h3>
          <button className="link" onClick={() => open('growth', { track })}>
            {classic ? 'Back to path' : 'My pal'}
          </button>
        </div>
        <small>Tap to start the clock. Adjust each set before marking it complete.</small>
        {suggestions(u.workouts, track).map((plan) => (
          <Row key={plan.name} onClick={() => start(plan)}>
            <Icon id={['sword', 'boot', 'lotus'][track]} size={29} />
            <span className="planName">
              {plan.name}
              <small>
                {plan.date ? 'Last · ' + stamp(plan.date) : 'Starter'} ·{' '}
                {plan.items.map(detail).join(' + ')}
              </small>
            </span>
          </Row>
        ))}
        <Button plain onClick={choose}>
          Choose another exercise
        </Button>
      </>
    )
  return (
    <>
      <Yard>
        <small>{classic ? 'Training grounds' : 'Live session'}</small>
        <h3>Train with {classic ? u.name : u.pal.name}</h3>
      </Yard>
      <Button onClick={choose}>
        <span aria-hidden>+</span>Choose an exercise
      </Button>
      <h3>From a routine</h3>
      {u.routines.length ? (
        u.routines.map((r) => (
          <Row key={r.name} onClick={() => start(r)}>
            <Icon id="art/dumbbell" size={28} />
            <span className="planName">
              {r.name}
              <small>{r.items.map((a) => a.name).join(' · ')}</small>
            </span>
          </Row>
        ))
      ) : (
        <small>Save a routine from the workout review.</small>
      )}
      {u.workouts.length > 0 && (
        <>
          <h3>Train again</h3>
          {[...u.workouts]
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 3)
            .map((w) => (
              <Row key={w.id} onClick={() => start(w)}>
                <Icon id="art/history" size={26} />
                <span className="planName">
                  {w.name}
                  <small>
                    {stamp(w.date)} · {w.items.map((a) => a.name).join(' · ')}
                  </small>
                </span>
              </Row>
            ))}
        </>
      )}
    </>
  )
}
function lastLabel(r, timed) {
  if (!r) return '—'
  if (timed)
    return [r.km && r.km + ' km', r.minutes && shortTime(r.minutes)].filter(Boolean).join(' · ') || '—'
  return r.kg ? r.kg + ' × ' + r.reps : r.reps + ' reps'
}
function SetLine({ set, i, exercise, lap, previous, onChange, toggle, startLap, disabled }) {
  const { timed, item } = exercise
  const distance = item.type === 'distance'
  const field = (key, label) => (
    <input
      type="number"
      step={key === 'reps' ? 1 : 'any'}
      inputMode={key === 'reps' ? 'numeric' : 'decimal'}
      min={0}
      aria-label={'Set ' + (i + 1) + ' ' + label}
      placeholder={key === 'kg' ? 'BW' : '0'}
      disabled={disabled || set.done || lap != null}
      value={set[key] || ''}
      onFocus={(e) => e.target.select()}
      onChange={(e) => onChange({ ...set, [key]: +e.target.value })}
    />
  )
  return (
    <div className={'setLine' + (set.done ? ' checked' : '') + (timed && !distance ? ' timed' : '')}>
      <b>{i + 1}</b>
      <small>{lastLabel(previous, timed)}</small>
      {timed ? (
        <>
          {distance && field('km', 'km')}
          {field('minutes', 'minutes')}
        </>
      ) : (
        <>
          {field('kg', 'kg')}
          {field('reps', 'reps')}
        </>
      )}
      <button
        type="button"
        className="setDone"
        aria-label={(set.done ? 'Undo' : 'Complete') + ' set ' + (i + 1)}
        aria-pressed={set.done}
        disabled={disabled || lap != null || !validSet(set, timed)}
        onClick={toggle}
      >
        <span aria-hidden>{set.done ? '✓' : '+'}</span>
      </button>
      {timed && !set.done && (
        <button className="lap" onClick={startLap} disabled={disabled}>
          {lap != null ? 'Use ' + clock(lap) : 'Time set ' + (i + 1)}
        </button>
      )}
    </div>
  )
}
function Running({ pick }) {
  const { session: s, updateSession, open, close, u, classic } = useApp()
  const [confirm, setConfirm] = useState(false),
    [action, animate] = useState(null)
  const paused = s.since === null
  const now = useTime(!paused),
    time = elapsed(s, now)
  const remaining = Math.ceil((s.until - time) / 1000)
  const current = s.moves[s.selected],
    { item, sets, timed } = current
  const { done, total } = coverage(s.moves)
  const trait = trackOf(item)
  const counted = trained(u.workouts, s.date, trait)
  const willEarn = s.moves.some((b) => trackOf(b.item) === trait && b.sets.some((r) => r.done))
  const unlock = classic
    ? prizes[trait][thresholds.indexOf(u.progress.attributes[trait] + 1)]
    : lines[trait][gates.indexOf(u.progress.attributes[trait] + 1)]
  const prior = previousSets(u.workouts, item.name)
  const update = (parts) => updateSession({ ...s, ...parts })
  const changeSets = (rows) =>
    update({ moves: s.moves.map((b, j) => (j === s.selected ? { ...b, sets: rows } : b)) })
  function change(i, v) {
    changeSets(sets.map((r, j) => (i === j ? v : r)))
  }
  function toggle(i) {
    const next = completeSet(s, i, Date.now())
    if (!sets[i].done)
      animate(
        !classic
          ? move(tricks[trait])
          : {
              kind: next.moves[s.selected].sets.every((r) => r.done)
                ? ['forge', 'scout', 'settle'][trait]
                : 'greet',
            },
      )
    updateSession(next)
  }
  function timer(i) {
    const at = elapsed(s, Date.now())
    if (!s.lap) {
      update({ lap: { index: i, start: at }, until: 0 })
      return
    }
    const minutes = Math.round((at - s.lap.start) / 600) / 100
    const rows = sets.map((r, j) => (j === i ? { ...r, minutes: Math.max(0.02, minutes) } : r))
    update({ lap: null, moves: s.moves.map((m, j) => (j === s.selected ? { ...m, sets: rows } : m)) })
  }
  function removeMove() {
    const moves = s.moves.filter((_, i) => s.selected !== i)
    if (!moves.length) return
    update({ moves, selected: Math.min(s.selected, moves.length - 1) })
  }
  function finish() {
    const stopped = pause(s, Date.now())
    const items = collect(s.moves)
    const review = {
      items,
      name: s.name,
      date: s.date,
      note: s.note,
      effort: s.effort,
      mins: Math.max(
        1,
        Math.ceil(items.reduce((sum, r) => sum + r.minutes, 0)),
        Math.round(stopped.banked / 60000),
      ),
      skipped: total - done,
    }
    updateSession({ ...stopped, until: 0, review })
    open('log', { ...review, id: s.id, live: true })
  }
  const next = s.moves.findIndex((b, j) => j !== s.selected && b.sets.some((r) => !r.done))
  const activeLap = s.lap
  const selected = useRef(null)
  useEffect(() => {
    const el = selected.current
    if (el) el.parentElement.scrollLeft = el.offsetLeft - 12
  }, [s.selected])
  return (
    <>
      <Yard
        pose={paused || remaining > 0 ? 'sleep' : activeLap ? 'soar' : action ? 'happy' : 'idle'}
        action={action}
      >
        <small>{paused ? 'Clock paused' : s.name || 'Live workout'}</small>
        <strong className="elapsed">{clock(time)}</strong>
        <button
          className="pixel pause"
          onClick={() => updateSession(paused ? { ...s, since: Date.now() } : pause(s, Date.now()))}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      </Yard>
      <div className="setProgress">
        <span>
          {done} / {total} {total === 1 ? 'set' : 'sets'}
        </span>
        <Bar val={done} max={total} />
        <button className="link" onClick={close}>
          Minimize
        </button>
      </div>
      {remaining > 0 && (
        <div className="restClock">
          <div key={s.until}>
            <small>Rest</small>
            <strong>{clock(remaining * 1000)}</strong>
          </div>
          <button disabled={paused} onClick={() => update({ until: s.until + 15000 })}>
            +15s
          </button>
          <button onClick={() => update({ until: 0 })}>Skip rest</button>
          <i style={{ width: Math.min(100, (remaining * 100) / s.rest) + '%' }} />
        </div>
      )}
      {s.until > 0 && remaining <= 0 && (
        <div role="status" className="ready">
          Rest complete
        </div>
      )}
      <div className="exerciseSwitch">
        <div className="moves" aria-label="Exercises">
          {s.moves.map((b, i) => (
            <button
              key={i}
              ref={i === s.selected ? selected : null}
              aria-pressed={i === s.selected}
              disabled={!!activeLap}
              onClick={() => update({ selected: i })}
            >
              {b.sets.every((r) => r.done) ? '✓ ' : ''}
              {b.item.name}
            </button>
          ))}
        </div>
        <button
          className="appendExercise"
          aria-label="+ Add exercise"
          disabled={!!activeLap || total >= 60}
          onClick={() => pick('add')}
        >
          + Add exercise
        </button>
      </div>
      <div className="spread">
        <h3>{item.name}</h3>
        <button className="link" disabled={!!activeLap} onClick={() => pick('swap')}>
          Swap
        </button>
      </div>
      <small className="liveGain">
        <Icon id={['sword', 'boot', 'lotus'][trait]} size={20} />
        {counted
          ? tracks[trait] + ' already earned for this day'
          : willEarn
            ? '+1 ' + tracks[trait] + ' on save' + (unlock ? ' · ' + unlock : '')
            : tracks[trait] + ' · Complete a set to earn a point'}
      </small>
      <div className={'setLine labels' + (timed && item.type !== 'distance' ? ' timed' : '')}>
        <span>Set</span>
        <span>{prior ? 'Last · ' + stamp(prior.date) : 'Last'}</span>
        {!timed ? (
          <>
            <span>kg</span>
            <span>Reps</span>
          </>
        ) : (
          <>
            {item.type === 'distance' && <span>km</span>}
            <span>Minutes</span>
          </>
        )}
        <span>Done</span>
      </div>
      <div className="setRows">
        {sets.map((r, i) => (
          <SetLine
            key={i}
            i={i}
            set={r}
            exercise={current}
            lap={activeLap?.index === i ? time - activeLap.start : null}
            previous={prior?.sets[i]}
            disabled={paused || (!!activeLap && activeLap.index !== i)}
            onChange={(v) => change(i, v)}
            toggle={() => toggle(i)}
            startLap={() => timer(i)}
          />
        ))}
      </div>
      <div className="spread liveOptions">
        <button
          className="link"
          disabled={!!activeLap || total >= 60}
          onClick={() => changeSets([...sets, { ...sets.at(-1), done: false }])}
        >
          + Add set
        </button>
        {sets.length > 1 && (
          <button
            disabled={!!activeLap || sets.at(-1).done}
            onClick={() => changeSets(sets.slice(0, -1))}
          >
            Remove last
          </button>
        )}
      </div>
      {next >= 0 && sets.every((r) => r.done) && (
        <Button plain small onClick={() => update({ selected: next })}>
          Next · {s.moves[next].item.name}
        </Button>
      )}
      <div className="spread restOptions">
        <label>
          Rest after a set
          <select
            disabled={!!activeLap}
            value={s.rest}
            onChange={(e) => update({ rest: +e.target.value, until: 0 })}
          >
            {[0, 15, 30, 45, 60, 90, 120, 180, 300].map((n) => (
              <option key={n} value={n}>
                {n ? clock(n * 1000) : 'Off'}
              </option>
            ))}
          </select>
        </label>
        {s.moves.length > 1 && (
          <button
            disabled={!!activeLap}
            onClick={() => {
              if (
                !sets.some((r) => r.done) ||
                window.confirm('Remove this exercise and its completed sets?')
              )
                removeMove()
            }}
          >
            Remove exercise
          </button>
        )}
      </div>
      {total >= 60 && <small>60 sets per session. Finish this workout before starting another.</small>}
      {activeLap && <small>Tap Use to stop the timer and enter the measured duration.</small>}
      <Button disabled={!done || !!activeLap} onClick={finish}>
        Finish workout
      </Button>
      {confirm ? (
        <div className="stack">
          <p>Discard all {done} completed sets and stop the clock?</p>
          <Button small plain onClick={() => setConfirm(false)}>
            Keep training
          </Button>
          <button
            className="danger"
            onClick={() => {
              updateSession(null)
              close()
            }}
          >
            Yes, discard session
          </button>
        </div>
      ) : (
        <button className="danger" onClick={() => setConfirm(true)}>
          Discard session
        </button>
      )}
    </>
  )
}

export function Live({ Picker }) {
  const { session: s, updateSession, u } = useApp()
  const [mode, pick] = useState(null)
  const [custom, setCustom] = useState(false)
  function scroll() {
    document.querySelector('dialog')?.scrollTo(0, 0)
  }
  function start(plan) {
    if (coverage(plan.items.map(block)).total > 60) {
      window.alert('Choose a shorter plan. Live workouts support up to 60 sets.')
      return
    }
    updateSession(begin(plan, day(u.zone), Date.now(), crypto.randomUUID()))
    pick(null)
    scroll()
  }
  function add(item) {
    if (!s) {
      setCustom(false)
      start({ name: '', items: [item] })
      return
    }
    const b = block(item)
    if (mode === 'swap') {
      if (
        s.moves[s.selected].sets.some((r) => r.done) &&
        !window.confirm('Replace this exercise and remove its completed sets?')
      )
        return
      updateSession({ ...s, moves: s.moves.map((a, i) => (i === s.selected ? b : a)) })
    } else updateSession({ ...s, moves: [...s.moves, b], selected: s.moves.length })
    setCustom(false)
    pick(null)
    scroll()
  }
  return (
    <Sheet
      onBack={
        mode
          ? () => {
              if (custom) return setCustom(false)
              pick(null)
              scroll()
            }
          : null
      }
      title={
        mode
          ? mode === 'swap'
            ? 'Swap exercise'
            : 'Add exercise'
          : s
            ? 'Live workout'
            : 'Start a workout'
      }
    >
      <div className="live stack">
        {mode ? (
          <>
            <Picker add={add} custom={custom} setCustom={setCustom} />
          </>
        ) : s ? (
          <Running
            pick={(v) => {
              pick(v)
              scroll()
            }}
          />
        ) : (
          <Setup
            start={start}
            choose={() => {
              pick('add')
              scroll()
            }}
          />
        )}
      </div>
    </Sheet>
  )
}
