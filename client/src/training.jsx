import { useEffect, useRef, useState } from 'react'
import {
  Mic,
  Pencil,
  Dumbbell,
  Trash2,
  Dices,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  Save,
  RotateCcw,
} from 'lucide-react'
import { Bar, Button, Tabs, Sheet, Row, Select, Field, Summary, weekData, useApp } from './ui'
import {
  categories,
  catalog,
  groups,
  entry,
  parseWorkout,
  detail,
  duration,
  roulette,
  shift,
  monday,
  minutes,
  distinct,
} from './game'
const format = (d) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
function History({ list }) {
  const { open } = useApp()
  return list.length ? (
    <div>
      {[...list]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((w) => (
          <button key={w.id} className="history" onClick={() => open('log', { edit: w })}>
            <div>
              <strong>{w.name}</strong>
              <small>{w.items.map((a) => a.name + ' · ' + detail(a)).join(' / ')}</small>
            </div>
            <span>
              {format(w.date)}
              <small>{w.minutes ? minutes(w.minutes) : ''}</small>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
    </div>
  ) : (
    <p>No workouts recorded for this period.</p>
  )
}
export function WorkoutDay() {
  const { u, modal, open } = useApp()
  return (
    <Sheet title={format(modal.date)}>
      <History list={u.workouts.filter((w) => w.date === modal.date)} />
      <Button onClick={() => open('log', { date: modal.date })}>Log workout</Button>
    </Sheet>
  )
}
function Chart({ points, unit }) {
  const max = Math.max(1, ...points.map((d) => d.n))
  return (
    <div className="chart">
      {points.map((d, i) => (
        <div key={i} title={d.key + ' · ' + d.n + ' ' + unit}>
          <small>{d.n || ''}</small>
          <div style={{ height: Math.max(2, Math.round((92 * d.n) / max)) }} />
          <small>{d.key}</small>
        </div>
      ))}
    </div>
  )
}
function Records() {
  const { u } = useApp(),
    [name, setName] = useState(''),
    [mode, setMode] = useState('')
  const names = distinct(u.workouts.flatMap((w) => w.items.map((a) => a.name))).sort()
  const selected = names.includes(name) ? name : names[0]
  if (!selected) return <p>Save a workout to see your personal records.</p>
  const all = u.workouts
    .flatMap((w) => w.items.filter((a) => a.name === selected).map((a) => ({ ...a, date: w.date })))
    .sort((a, b) => a.date.localeCompare(b.date))
  const modes = {
    'Best set': (a) => Math.max(0, ...a.reps),
    'Total reps': (a) => a.reps.reduce((s, n) => s + n, 0),
    'Weight (kg)': (a) => a.kg,
    'Distance (km)': (a) => a.km,
    'Duration (min)': (a) => a.minutes,
  }
  let metrics = Object.keys(modes).filter((k) => all.some((a) => modes[k](a)))
  let key = metrics.includes(mode) ? mode : metrics[0]
  const data = all.map((a) => ({ key: format(a.date), n: modes[key](a) }))
  return (
    <div className="stack">
      <div className="pair">
        <Select label="Exercise" value={selected} set={setName} options={names} />
        <Select label="Metric" value={key} set={setMode} options={metrics} />
      </div>
      <h3>Personal record · {Math.max(...data.map((x) => x.n))}</h3>
      <Chart points={data.slice(-6)} unit={key} />
      <small>Most recent sessions · all time</small>
    </div>
  )
}
export function Training() {
  const { u, open, send } = useApp(),
    [period, setPeriod] = useState(0),
    [offset, setOffset] = useState(0),
    [tab, setTab] = useState(0)
  const month = (n) =>
    new Date(Date.UTC(+u.today.slice(0, 4), +u.today.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 10)
  const start = period ? month(offset) : shift(monday(u.today), offset * 7),
    end = period ? month(offset + 1) : shift(start, 7)
  const data = weekData(u, start, end),
    { list, dates } = data
  const points = Array.from({ length: period ? 5 : 7 }, (_, i) => {
    const d = shift(start, i * (period ? 7 : 1))
    return {
      key: period ? d.slice(8) : 'MTWTFSS'[i],
      n: list
        .filter((w) => w.date >= d && w.date < shift(d, period ? 7 : 1))
        .reduce((s, w) => s + w.minutes, 0),
    }
  }).filter((_, i) => !period || shift(start, i * 7) < end)
  const exposure = groups.map((g) => ({
    g,
    n: list
      .flatMap((w) => w.items)
      .reduce((s, a) => s + (a.primary === g ? 1 : a.secondary === g ? 0.5 : 0), 0),
  }))
  return (
    <div className="page wrap">
      <div className="spread">
        <h2>Training</h2>
        <Button small onClick={() => open('log')}>
          <Plus size={18} />
          Log workout
        </Button>
      </div>
      <div className="two">
        <section className="stack">
          <Tabs
            options={['Week', 'Month']}
            value={period}
            set={(i) => {
              setPeriod(i)
              setOffset(0)
            }}
          />
          <div className="spread">
            <button aria-label="Previous period" onClick={() => setOffset(offset - 1)}>
              <ChevronLeft />
            </button>
            <h3>
              {format(start)} – {format(shift(end, -1))}, {shift(end, -1).slice(0, 4)}
            </h3>
            <button
              disabled={offset === 0}
              aria-label="Next period"
              onClick={() => setOffset(offset + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <Summary {...data} />
          {points.some((p) => p.n) ? (
            <Chart points={points} unit="minutes" />
          ) : (
            <Chart
              points={points.map((p, i) => ({
                ...p,
                n: list.filter(
                  (w) =>
                    w.date >= shift(start, i * (period ? 7 : 1)) &&
                    w.date < shift(start, (i + 1) * (period ? 7 : 1)),
                ).length,
              }))}
              unit="sessions"
            />
          )}
          <small>
            {!points.some((p) => p.n)
              ? 'Sessions · add minutes to chart active time'
              : period
                ? 'Minutes per 7 days starting on the date shown'
                : 'Minutes per day'}
          </small>
          <label>
            Weekly training goal
            <select value={u.goal} onChange={(e) => send('goal', { goal: +e.target.value })}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'day' : 'days'} a week
                </option>
              ))}
            </select>
          </label>
          {!period && (
            <p>
              {dates.length} of {u.goal} days completed
            </p>
          )}
        </section>
        <section className="stack">
          <Tabs options={['History', 'Records', 'Muscles']} value={tab} set={setTab} />
          {tab === 0 ? (
            <History list={list} />
          ) : tab === 1 ? (
            <Records />
          ) : (
            <>
              <h3>Estimated training exposure</h3>
              {exposure.map((x) => (
                <div key={x.g} className="exposure">
                  <span>{x.g}</span>
                  <Bar val={x.n} max={Math.max(1, ...exposure.map((y) => y.n))} />
                  {x.n}
                </div>
              ))}
              <p>
                Each exercise counts once for its main muscle group and half for its secondary group.
                This estimate does not measure muscle activation or growth.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
function NumberField({ label, value, set, step = 'any' }) {
  return (
    <Field
      label={label}
      type="number"
      step={step}
      inputMode="decimal"
      min="0"
      placeholder="0"
      value={value || ''}
      set={(v) => set(+v)}
    />
  )
}
function ExerciseEditor({ a, change, remove }) {
  const put = (key, v) => change({ ...a, [key]: v })
  return (
    <div className="editor stack">
      <div className="spread">
        <h3>{a.name}</h3>
        <button aria-label={'Remove ' + a.name} onClick={remove}>
          <Trash2 size={18} />
        </button>
      </div>
      {a.reps.length > 0 && (
        <>
          <div className="sets">
            {a.reps.map((v, i) => (
              <NumberField
                key={i}
                step="1"
                label={'Set ' + (i + 1) + ' reps'}
                value={v}
                set={(n) =>
                  put(
                    'reps',
                    a.reps.map((r, j) => (i === j ? n : r)),
                  )
                }
              />
            ))}
          </div>
          <div className="line">
            <button className="link" onClick={() => put('reps', [...a.reps, a.reps.at(-1)])}>
              <Plus size={16} />
              Add set
            </button>
            {a.reps.length > 1 && (
              <button onClick={() => put('reps', a.reps.slice(0, -1))}>Remove last</button>
            )}
          </div>
        </>
      )}
      <div className="pair">
        {a.reps.length > 0 && (
          <NumberField label="Weight (kg)" value={a.kg} set={(v) => put('kg', v)} />
        )}
        {a.type === 'distance' && (
          <NumberField label="Distance (km)" value={a.km} set={(v) => put('km', v)} />
        )}
        <NumberField label="Minutes" value={a.minutes} set={(v) => put('minutes', v)} />
      </div>
    </div>
  )
}
function Picker({ add }) {
  const [query, search] = useState(''),
    [cat, setCat] = useState('All'),
    [custom, setCustom] = useState(false),
    [primary, setP] = useState('Legs'),
    [secondary, setS] = useState('None'),
    [type, setT] = useState('reps')
  return (
    <div className="stack">
      <Field
        label={custom ? 'Exercise name' : 'Find exercise'}
        value={query}
        set={search}
        placeholder="Push-ups"
      />
      <Select
        label="Discipline"
        value={cat}
        set={setCat}
        options={custom ? categories : ['All', ...categories]}
      />
      {custom ? (
        <>
          <Select
            label="Measurement"
            value={type}
            set={setT}
            options={['reps', 'weight', 'time', 'distance']}
          />
          <div className="pair">
            <Select label="Primary" value={primary} set={setP} options={groups} />
            <Select label="Secondary" value={secondary} set={setS} options={['None', ...groups]} />
          </div>
          <Button
            disabled={!query.trim()}
            onClick={() =>
              add({
                name: query.trim(),
                category: cat,
                primary,
                secondary: secondary === 'None' ? '' : secondary,
                type,
                kg: 0,
                km: 0,
                minutes: 0,
                reps: ['reps', 'weight'].includes(type) ? [0] : [],
              })
            }
          >
            Add exercise
          </Button>
        </>
      ) : (
        <>
          <button
            className="link"
            onClick={() => {
              setCustom(true)
              if (cat === 'All') setCat('Other')
            }}
          >
            <Plus size={16} />
            Custom exercise
          </button>
          <div>
            {catalog
              .filter(
                (x) =>
                  (cat === 'All' || x.category === cat) &&
                  x.name
                    .toLowerCase()
                    .replace('-', ' ')
                    .includes(query.toLowerCase().replace('-', ' ')),
              )
              .map((x) => (
                <button
                  className="pick"
                  key={x.name}
                  onClick={() => {
                    let a = entry(x.name)
                    add({ ...a, reps: a.reps.length ? [0] : [], minutes: 0 })
                  }}
                >
                  {x.name}
                  <small>{x.category}</small>
                </button>
              ))}
          </div>
        </>
      )}
    </div>
  )
}
function Roulette({ start }) {
  const { u, send, close, notify } = useApp()
  const [cat, setCategory] = useState('Mixed'),
    [gear, setGear] = useState([]),
    [level, setLevel] = useState('Gentle'),
    [rest, setRest] = useState('None'),
    [list, setList] = useState(null)
  const levels = ['Gentle', 'Regular', 'Experienced']
  return (
    <>
      <div className="pair">
        <Select
          label="Activity"
          options={['Mixed', ...categories.slice(0, -1)]}
          value={cat}
          set={setCategory}
        />
        <Select label="Effort" options={levels} value={level} set={setLevel} />
      </div>
      <Select label="Rest this muscle group" options={['None', ...groups]} value={rest} set={setRest} />
      <div className="sets">
        {['Barbell', 'Dumbbells', 'Bike', 'Pool'].map((g) => (
          <label key={g} className="check">
            <input
              type="checkbox"
              checked={gear.includes(g)}
              onChange={() => setGear(gear.includes(g) ? gear.filter((x) => x !== g) : [...gear, g])}
            />
            {g}
          </label>
        ))}
      </div>
      <Button
        onClick={() =>
          setList(roulette(cat === 'Mixed' ? '' : cat, gear, levels.indexOf(level) + 1, [rest]))
        }
      >
        <Dices size={20} />
        {list ? 'Shuffle' : 'Roll a routine'}
      </Button>
      {list?.map((a) => (
        <div className="spread" key={a.name}>
          <span>
            {a.name} · {detail(a)}
          </span>
          <button className="link" onClick={() => setList(list.filter((x) => x !== a))}>
            Skip
          </button>
        </div>
      ))}
      {list && !list.length && <p>Try a different activity or change the equipment.</p>}
      {!!list?.length && (
        <>
          <p>Adjust or skip any movement. Only save what you actually did.</p>
          <Button onClick={() => start(list)}>Edit workout</Button>
          {u.clan && !u.demo && (
            <Button
              plain
              onClick={() =>
                send(
                  'chat',
                  { text: 'Join my workout · ' + list.map((x) => x.name).join(', '), items: list },
                  () => {
                    close()
                    notify('Shared with clan')
                  },
                )
              }
            >
              Share routine with clan
            </Button>
          )}
        </>
      )}
    </>
  )
}
export function Log() {
  const { u, open, modal, send, request, setError, error, busy } = useApp()
  const { edit } = modal
  const [id, setId] = useState(() => edit?.id || crypto.randomUUID()),
    [stage, setStage] = useState(edit || modal.items ? 'review' : 'describe')
  const [text, setText] = useState(''),
    [name, setName] = useState(edit?.name || ''),
    [items, setItems] = useState(edit?.items || modal.items || []),
    [date, setDate] = useState(edit?.date || modal.date || u.today),
    [mins, setMins] = useState(edit?.minutes || 0),
    [shared, setShared] = useState(edit?.shared || false)
  const [listening, setListening] = useState(false),
    [thinking, setThinking] = useState(false),
    [ai, setAi] = useState(false),
    [saved, setSaved] = useState(false),
    [repeat, setRepeat] = useState(false)
  const mic = useRef(null)
  const key = 'draft-' + u.id
  const [draft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key))
    } catch {
      return null
    }
  })
  useEffect(
    () => () => {
      mic.current?.abort()
    },
    [],
  )
  useEffect(() => {
    if (!edit && (items.length || text))
      try {
        sessionStorage.setItem(key, JSON.stringify({ id, name, items, date, mins, text }))
      } catch {}
  }, [items, name, date, mins, text])
  function move(s) {
    setStage(s)
    setError('')
    document.querySelector('dialog')?.scrollTo(0, 0)
  }
  function start(list) {
    setItems(list)
    move('review')
  }
  function voice() {
    if (listening) {
      mic.current?.stop()
      return
    }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Speech) {
      setError('Use the microphone on your keyboard to dictate here.')
      document.querySelector('textarea').focus()
      return
    }
    let speech = (mic.current = new Speech())
    speech.lang = 'en-US'
    speech.onresult = (e) => setText((t) => t + ' ' + e.results[0][0].transcript)
    speech.onend = () => setListening(false)
    speech.onerror = () => {
      setListening(false)
      setError('Microphone unavailable. Type or use keyboard dictation.')
    }
    try {
      speech.start()
      setListening(true)
    } catch {
      setListening(false)
    }
  }
  async function review() {
    let result
    if (ai) {
      setThinking(true)
      try {
        result = (await request('interpret', { text })).items
      } catch {
      } finally {
        setThinking(false)
      }
    }
    result ??= parseWorkout(text)
    if (!result.length) {
      setError('No exercises matched. Try “10 push-ups” or add one manually.')
      return
    }
    start(result)
  }
  const title =
    name.trim() ||
    items
      .map((a) => a.name)
      .join(' + ')
      .slice(0, 60)
  async function save() {
    await send(
      edit ? 'edit' : 'log',
      { id, date, items, minutes: mins, shared, name: title, repeat },
      (next) => {
        if (!edit)
          try {
            sessionStorage.removeItem(key)
          } catch {}
        const p = next.progress
        if (edit) {
          open('day', { date })
          return
        }
        open('reward', {
          level: p.level > u.progress.level,
          xp: p.totalXP - u.progress.totalXP,
          coins: p.coins - u.progress.coins,
          perks:p.perks.filter(k=>!u.progress.perks.includes(k)),
          unlocks: p.owned.filter((x) => !u.progress.owned.includes(x)),
        })
      },
    )
  }
  return (
    <Sheet
      title={
        stage === 'review'
          ? edit
            ? 'Edit workout'
            : 'Review workout'
          : stage === 'pick'
            ? 'Add exercise'
            : stage === 'roll'
              ? 'Workout roulette'
              : 'Log workout'
      }
    >
      {stage === 'describe' && (
        <>
          <Tabs
            options={[
              <>
                <Mic size={19} /> Describe
              </>,
              <>
                <Pencil size={18} /> Manual
              </>,
            ]}
            value={0}
            set={(i) => i && move('pick')}
          />
          <div className="dictate">
            <textarea
              placeholder="Describe your workout…"
              aria-label="Describe your workout"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
            />
            <button
              className={listening ? 'listen' : ''}
              aria-label={listening ? 'Stop listening' : 'Dictate workout'}
              onClick={voice}
            >
              <Mic />
            </button>
          </div>
          {u.ai && (
            <label className="check">
              <input type="checkbox" checked={ai} onChange={() => setAi(!ai)} />
              Send description to the AI interpreter
            </label>
          )}
          <Button disabled={thinking || !text.trim()} onClick={review}>
            {thinking ? 'Reading…' : 'Review workout'}
            <ChevronRight size={20} />
          </Button>
          {draft && (
            <Row
              onClick={() => {
                if (draft.id) setId(draft.id)
                setName(draft.name)
                setDate(draft.date)
                setMins(draft.mins)
                setText(draft.text)
                if (draft.items.length) start(draft.items)
              }}
            >
              Resume unsaved workout
            </Row>
          )}
          <hr />
          <h3>Routines</h3>
          {u.routines.map((r) => (
            <div className="line" key={r.name}>
              <Row
                onClick={() => {
                  setName(r.name)
                  start(r.items)
                }}
              >
                <Dumbbell size={19} />
                {r.name}
              </Row>
              <button
                aria-label={'Remove routine ' + r.name}
                onClick={() => {
                  if (confirm('Remove this routine?')) send('removeRoutine', { name: r.name }, () => {})
                }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
          <Row onClick={() => move('roll')}>
            <Dices />
            Workout roulette
          </Row>
        </>
      )}
      {stage === 'pick' && (
        <>
          <button className="link" onClick={() => move(items.length || edit ? 'review' : 'describe')}>
            Back
          </button>
          <Picker add={(a) => start([...items, a])} />
        </>
      )}
      {stage === 'roll' && <Roulette start={start} />}
      {stage === 'review' && (
        <>
          {edit && (
            <Button
              plain
              onClick={() => {
                open('log', { items, repeatId: id })
              }}
            >
              <RotateCcw size={18} />
              Repeat today
            </Button>
          )}
          {text && <p className="transcript">“{text}”</p>}
          <Field
            label="Workout name"
            value={name}
            set={setName}
            placeholder={title || 'Workout'}
            maxLength={60}
          />
          <div className="pair">
            <Field type="date" label="Date" max={u.today} value={date} set={setDate} />
            <Field
              type="number"
              min={0}
              label="Total minutes"
              placeholder={String(duration(items))}
              value={mins || ''}
              set={(v) => setMins(+v)}
            />
          </div>
          {items.map((a, i) => (
            <ExerciseEditor
              key={i}
              a={a}
              change={(v) => setItems(items.map((x, j) => (j === i ? v : x)))}
              remove={() => setItems(items.filter((_, j) => i !== j))}
            />
          ))}
          <Row onClick={() => move('pick')}>
            <Plus size={18} />
            Add exercise
          </Row>
          <label className="check">
            <input type="checkbox" checked={shared} onChange={() => setShared(!shared)} />
            Share with friends and clan
          </label>
          {error.includes('already') && (
            <label className="check">
              <input type="checkbox" checked={repeat} onChange={() => setRepeat(!repeat)} />
              This was a separate session
            </label>
          )}
          <Button disabled={!items.length || busy} onClick={save}>
            <Check size={18} />
            {edit ? 'Save changes' : 'Save workout'}
          </Button>
          <Button
            plain
            disabled={!items.length}
            onClick={() => send('routine', { items, name: title }, () => setSaved(true))}
          >
            <Save size={17} />
            {saved ? 'Routine saved' : 'Save as routine'}
          </Button>
          {edit && (
            <button
              className="danger"
              onClick={() => {
                if (confirm('Delete this session and recalculate rewards?')) send('delete', { id })
              }}
            >
              Delete workout
            </button>
          )}
        </>
      )}
    </Sheet>
  )
}
