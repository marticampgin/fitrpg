import { useScreenState } from './navigation'
import { relayReceipt } from './club.js'
import { rankFor, formFor } from './evolution'
import { collect } from './session'
import { Live } from './live'
import { newRecords } from './analytics'
import { TrainingView } from './digest'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Dices as DiceIcon,
  Mic as MicIcon,
  ChevronRight,
  Trash2,
  Activity,
  Dumbbell,
  Footprints,
  Flower2,
  Minus,
  Search,
  X,
  Plus,
  Check,
  Save,
  RotateCcw,
} from 'lucide-react'
import { Icon, Button, Tabs, Sheet, Row, Select, Field, useApp, searchKey } from './ui'
import {
  categories,
  catalog,
  groups,
  entry,
  parseWorkout,
  detail,
  duration,
  roulette,
  minutes,
} from './game'
function Dices({ size = 24 }) {
  if (!useApp().classic) return <DiceIcon size={size} />
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#dc8137" d="M2 3h12v1h1v9h-1v1h-1v1H3v-1H1V4h1Z" />
      <path fill="#ffe395" d="M2 1h11v1h1v10h-1v1H2v-1H1V2h1Z" />
      <path fill="#472039" d="M3 3h2v2H3zm7 0h2v2h-2zM3 9h2v2H3zm7 0h2v2h-2zM6 6h3v2H6z" />
    </svg>
  )
}
function Mic({ size = 24 }) {
  if (!useApp().classic) return <MicIcon size={size} />
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path
        fill="#442339"
        d="M6 1h4v1h1v7h-1v1H6V9H5V2h1ZM3 6h1v4h2v1h4v-1h2V6h1v5h-2v1H9v2h2v1H5v-1h2v-2H5v-1H3Z"
      />
      <path fill="#ffce55" d="M6 2h4v7H6Z" />
      <path fill="#fff3ba" d="M6 2h2v6H6Z" />
      <path
        fill="currentColor"
        d="M8 3h2v1H8Zm0 2h2v1H8ZM2 6h2v4h2v1h4v-1h2V6h2v4h-1v1h-2v1H9v2h2v1H5v-1h2v-2H5v-1H3v-1H2Z"
      />
    </svg>
  )
}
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
            <span className="east">
              <Icon id="art/arrow" size={12} />
            </span>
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
export function Training() {
  return <TrainingView History={History} />
}
function NumberField({ label, value, set, step = 'any' }) {
  return (
    <Field
      label={label}
      type="number"
      step={step}
      inputMode={step === '1' ? 'numeric' : 'decimal'}
      onFocus={(event) => event.target.select()}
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
    <div className="editor stack" role="group" aria-label={a.name}>
      <div className="spread">
        <h3>{a.name}</h3>
        <button className="removeExercise" aria-label={'Remove ' + a.name} onClick={remove}>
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
          <div className="line setActions">
            <button
              className="link"
              disabled={a.reps.length >= 60}
              onClick={() => put('reps', [...a.reps, a.reps.at(-1)])}
            >
              <Plus size={16} />
              Add set
            </button>
            {a.reps.length > 1 && (
              <button onClick={() => put('reps', a.reps.slice(0, -1))}>
                <Minus size={16} />
                Remove last
              </button>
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
export function LiveWorkout() {
  return <Live Picker={Picker} />
}
const disciplineIcons = {
  Calisthenics: Activity,
  Strength: Dumbbell,
  Cardio: Footprints,
  Mobility: Flower2,
}

function Picker({ add, custom, setCustom }) {
  const [query, search] = useState(''),
    [cat, setCat] = useState('All'),
    [discipline, setDiscipline] = useState('Other'),
    [primary, setP] = useState('Legs'),
    [secondary, setS] = useState('None'),
    [type, setT] = useState('reps')
  const term = searchKey(query)
  const results = catalog.filter(
    (x) => (cat === 'All' || x.category === cat) && searchKey(x.name).includes(term),
  )
  const input = useRef(null)
  return (
    <div className="stack exercisePicker">
      {custom ? (
        <>
          <Field
            label="Exercise name"
            value={query}
            set={search}
            maxLength={60}
            placeholder="Exercise name"
          />
          <Select label="Discipline" value={discipline} set={setDiscipline} options={categories} />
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
                category: discipline,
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
          <div className="exerciseSearch">
            <Search size={20} aria-hidden />
            <input
              ref={input}
              aria-label="Find exercise"
              placeholder="Find exercise"
              autoComplete="off"
              value={query}
              onChange={(event) => search(event.target.value)}
            />
            {query && (
              <button
                aria-label="Clear search"
                onClick={() => {
                  search('')
                  input.current.focus()
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>
          <div className="exerciseFilters">
            <select aria-label="Discipline" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="All">All disciplines</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button
              className="link"
              onClick={() => {
                setCustom(true)
                setDiscipline(cat === 'All' ? 'Other' : cat)
              }}
            >
              <Plus size={16} />
              Custom exercise
            </button>
          </div>
          <div className="exerciseList">
            {!results.length && (
              <p role="status">
                No matching exercises. Try a different search or add a custom exercise.
              </p>
            )}
            {results.map((x) => {
              const Mark = disciplineIcons[x.category] || Activity
              return (
                <button
                  className="pick"
                  key={x.name}
                  onClick={() => {
                    const a = entry(x.name)
                    add({ ...a, reps: a.reps.length ? [0] : [], minutes: 0 })
                  }}
                >
                  <span className={'disciplineMark ' + x.category} aria-hidden>
                    <Mark size={20} />
                  </span>
                  <span>
                    {x.name}
                    <small>
                      {x.category} · {x.primary}
                    </small>
                  </span>
                  <Plus size={19} aria-hidden />
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
function Roulette({ start }) {
  const { u, send, close, notify, classic } = useApp()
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
                    notify(classic ? 'Shared with clan' : 'Shared with club')
                  },
                )
              }
            >
              Share routine with {classic ? 'clan' : 'club'}
            </Button>
          )}
        </>
      )}
    </>
  )
}
export function Log() {
  const { u, open, modal, send, request, setError, error, busy, session, updateSession, classic } =
    useApp()
  const { edit } = modal
  const [id, setId] = useScreenState('id', () => edit?.id || modal.id || crypto.randomUUID()),
    [stage, setStage] = useScreenState('stage', edit || modal.items ? 'review' : 'describe')
  const [text, setText] = useScreenState('text', ''),
    [name, setName] = useScreenState('name', edit?.name || modal.name || ''),
    [items, setItems] = useScreenState('items', edit?.items || modal.items || []),
    [date, setDate] = useScreenState('date', edit?.date || modal.date || u.today),
    [mins, setMins] = useScreenState('mins', edit?.minutes || modal.mins || 0),
    [shared, setShared] = useScreenState('shared', edit?.shared || false),
    [effort, setEffort] = useScreenState('effort', edit?.effort || modal.effort || null),
    [note, setNote] = useScreenState('note', edit?.note || modal.note || '')
  const [listening, setListening] = useState(false),
    [thinking, setThinking] = useState(false),
    [ai, setAi] = useState(false),
    [saved, setSaved] = useState(false),
    [repeat, setRepeat] = useState(false)
  const mic = useRef(null)
  const [custom, setCustom] = useState(false)
  const pickerOrigin = useRef(null)
  const added = useRef(false)
  useLayoutEffect(() => {
    if (stage !== 'review') return
    const sheet = document.querySelector('dialog')
    if (added.current) {
      sheet?.querySelectorAll('.editor')[items.length - 1]?.scrollIntoView({ block: 'nearest' })
      added.current = false
    } else if (pickerOrigin.current?.stage === 'review' && sheet) {
      sheet.scrollTop = pickerOrigin.current.scroll
    }
    pickerOrigin.current = null
  }, [stage])
  const key = 'draft-' + u.id
  const [draft, setDraft] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key))
    } catch {
      return null
    }
  })
  useEffect(
    () => () => {
      if (mic.current) {
        mic.current.onresult = mic.current.onerror = mic.current.onend = null
        mic.current.abort()
      }
    },
    [],
  )
  useEffect(() => {
    if (modal.live && session?.id === id) {
      updateSession({
        ...session,
        review: { items, name, date, mins, effort, note, skipped: modal.skipped },
      })
    }
    if (!edit && !modal.live && (items.length || text))
      try {
        sessionStorage.setItem(key, JSON.stringify({ id, name, items, date, mins, text, effort, note }))
      } catch {}
  }, [items, name, date, mins, text, effort, note])
  function backToSession() {
    if (!session || session.id !== id) return
    const saved = collect(session.moves)
    const originalMins = Math.max(
      1,
      Math.ceil(saved.reduce((n, r) => n + r.minutes, 0)),
      Math.round(session.banked / 60000),
    )
    if (
      (JSON.stringify(items) !== JSON.stringify(saved) || originalMins !== mins) &&
      !window.confirm(
        'Return to the recorded sets and clock? Changes to measurements in this review will be lost.',
      )
    )
      return
    updateSession({ ...session, review: null, name, effort, note, date })
    open('live', { resume: true })
  }
  function move(s) {
    if (s === 'pick')
      pickerOrigin.current = { stage, scroll: document.querySelector('dialog')?.scrollTop || 0 }
    setCustom(false)
    if (s === 'describe' && items.length) setDraft({ id, items, name, date, mins, text, effort, note })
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
      document.querySelector('dialog .dictate textarea')?.focus()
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
      { id, date, items, minutes: mins, shared, name: title, repeat, effort, note: note.trim() },
      (next) => {
        if (modal.live) updateSession(null)
        else if (!edit)
          try {
            sessionStorage.removeItem(key)
          } catch {}
        const p = next.progress
        if (edit) {
          open('day', { date })
          return
        }
        open('reward', {
          workoutId: id,
          relay: relayReceipt(u, next, id),
          snack: next.snacks.left > u.snacks.left,
          trails: next.routes.flatMap((r, i) => (r.available > u.routes[i].available ? [i] : [])),
          level: p.level > u.progress.level,
          looks: p.attributes.flatMap((n, i) =>
            rankFor(n) > rankFor(u.progress.attributes[i]) ? [i] : [],
          ),
          grew: formFor(p.days) > formFor(u.progress.days),
          bond: next.dragon.tier > u.dragon.tier,
          learned: p.attributes.flatMap((n, i) => (n && !u.progress.attributes[i] ? [i] : [])),
          xp: p.totalXP - u.progress.totalXP,
          coins: p.coins - u.progress.coins,
          gains: p.attributes.map((n, i) => n - u.progress.attributes[i]),
          records: newRecords(
            u.workouts,
            next.workouts.find((w) => w.id === id),
          ),
          perks: p.perks.filter((k) => !u.progress.perks.includes(k)),
          unlocks: p.owned.filter((x) => !u.progress.owned.includes(x)),
        })
      },
    )
  }
  return (
    <Sheet
      onBack={
        stage === 'pick'
          ? () => (custom ? setCustom(false) : move(pickerOrigin.current?.stage || 'describe'))
          : stage === 'roll' || (stage === 'review' && !edit && !modal.items && !modal.live)
            ? () => move('describe')
            : null
      }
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
      {u.demo && stage === 'describe' && (
        <small>Demo workout · Progress stays with this demo character.</small>
      )}
      {stage === 'describe' && (
        <>
          {draft && (
            <Row
              onClick={() => {
                if (draft.id) setId(draft.id)
                setName(draft.name)
                setDate(draft.date)
                setMins(draft.mins)
                setText(draft.text)
                setNote(draft.note || '')
                setEffort(draft.effort || null)
                if (draft.items.length) start(draft.items)
              }}
            >
              Resume unsaved workout
            </Row>
          )}
          {classic && (
            <button className="startLive" onClick={() => open('live')}>
              <Icon id="art/dumbbell" size={30} />
              {session ? 'Resume live workout' : 'Start live workout'}
              <img src="/art/arrow.webp" className="east" width="13" alt="" />
            </button>
          )}
          <Tabs
            options={[
              <>
                <Mic size={19} /> Describe
              </>,
              <>
                <Icon id="art/pencil" size={19} /> Manual
              </>,
            ]}
            value={0}
            set={(i) => i && move('pick')}
          />
          <div className="dictate">
            <textarea
              placeholder={
                classic ? 'Describe your workout…' : 'Try “12 push-ups and a 3 km run in 18 minutes”'
              }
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
            <span aria-hidden>›</span>
          </Button>
          <hr />
          <h3>{classic ? 'Routines' : 'Log from a routine'}</h3>
          {u.routines.map((r) => (
            <div className="line routineLine" key={r.name}>
              <Row
                onClick={() => {
                  setName(r.name)
                  start(r.items)
                }}
              >
                <Icon id="art/dumbbell" size={25} />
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
          {!classic && (
            <button className="link" onClick={() => open('live')}>
              <Dumbbell size={18} />
              {session ? 'Resume live workout' : 'Start live workout'} <ChevronRight size={16} />
            </button>
          )}
        </>
      )}
      {stage === 'pick' && (
        <>
          <Picker
            custom={custom}
            setCustom={setCustom}
            add={(a) => {
              added.current = items.length > 0
              start([...items, a])
            }}
          />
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
          {modal.live && (
            <>
              <div className="spread">
                <strong>
                  {modal.skipped
                    ? modal.skipped +
                      (modal.skipped === 1 ? ' unfinished set excluded' : ' unfinished sets excluded')
                    : 'All sets complete'}
                </strong>
                <button className="link" onClick={backToSession}>
                  Back to session
                </button>
              </div>
              <small>
                Clock paused. Only completed sets are included. Check the duration before saving.
              </small>
            </>
          )}
          {edit && u.workouts.length > 1 && (
            <button className="link" onClick={() => open('report', { compare: edit.id })}>
              Compare workouts
            </button>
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
              inputMode="numeric"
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
          <div className="reflection">
            <div className="spread">
              <h3>Effort</h3>
              <button className="link" disabled={!effort} onClick={() => setEffort(null)}>
                {effort ? 'Clear' : 'Optional'}
              </button>
            </div>
            <div className="effort" role="group" aria-label="Session effort">
              {Array.from({ length: 10 }, (_, i) => (
                <button
                  key={i}
                  style={{ '--score': i }}
                  aria-label={'Effort ' + (i + 1) + ' of 10'}
                  aria-pressed={i + 1 === effort}
                  onClick={() => setEffort(effort === i + 1 ? null : i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <div className="spread effortKey">
              <small>1 Easy</small>
              <small>5 Moderate</small>
              <small>10 Maximal</small>
            </div>
            <label>
              Private note
              <textarea
                placeholder="How did it feel?"
                rows={2}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <small>Effort and notes stay private, even on shared workouts.</small>
          </div>
          <label className="check">
            <input type="checkbox" checked={shared} onChange={() => setShared(!shared)} />
            Share with friends and {classic ? 'clan' : 'club'}
          </label>
          {error.includes('already') && (
            <label className="check">
              <input type="checkbox" checked={repeat} onChange={() => setRepeat(!repeat)} />
              This was a separate session
            </label>
          )}
          <Button disabled={!items.length || busy || (modal.live && session?.id !== id)} onClick={save}>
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
            <Button
              plain
              onClick={() => send('favorite', { id: u.dragon.favorite === id ? null : id }, () => {})}
            >
              <Icon id="art/heart" size={22} />
              {classic
                ? u.dragon.favorite === id
                  ? 'Unpin from camp'
                  : 'Pin memory to camp'
                : u.dragon.favorite === id
                  ? 'Unpin favorite'
                  : 'Pin favorite'}
            </Button>
          )}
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
