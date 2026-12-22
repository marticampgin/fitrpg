import { useScreenState } from './navigation'
import { useMemo } from 'react'
import { ChevronRight, ChevronLeft } from 'lucide-react'
import { Tabs, useApp, Select } from './ui'
import { stamp, pretty } from './analytics.js'
import { regionDetails, exerciseSeries, dateLabel } from './journal.js'
import { Trend } from './trend'

// One half of each figure, mirrored at the spine. Shared limb seams
// keep all regions tappable without approximating hit boxes.
const limbs = {
  Shoulders: 'M35 41 45 38 40 56 33 65 21 68 23 54 28 45Z',
  Arms: 'M21 68 33 65 35 73 28 93 23 97 20 85Z M20 85 23 97 28 93 23 110 12 131 5 129 12 101Z',
  Legs: 'M39 124 59 141 58 157 52 180 49 188 35 188 29 159 30 142 34 127Z M35 188 49 188 51 203 44 235 34 235 30 206Z',
}
const front = {
  ...limbs,
  Chest: 'M45 42 60 46 60 74 47 77 36 73 33 65 40 56Z',
  Core: 'M36 73 47 77 60 74 60 140 39 124 34 127 40 105 40 92Z',
}
const rear = {
  ...limbs,
  Back: 'M60 33 45 38 40 56 33 65 36 77 42 91 40 104 37 116 50 114 60 120Z',
  Glutes: 'M37 116 50 114 60 120 59 141 44 140 33 131Z',
  Legs: 'M33 131 44 140 59 141 56 162 50 189 35 189 29 159 30 142Z M35 189 50 189 52 204 44 235 34 235 30 206Z',
}
const shades = ['#49324e', '#446274', '#428e95', '#52c6ac', '#abf564']
const anatomy =
  'M50 30 46 21 46 11 51 4 60 2 60 46 45 42 35 41 51 34Z M5 129 12 131 14 140 12 146 10 140 7 151 2 147 1 138Z M34 235 44 235 44 253 23 253 22 249 32 239Z'
const highlights =
  'M46 11 60 2 51 4 46 11 51 25 60 32 51 30ZM23 55 35 41 45 38 29 55 21 68ZM21 68 33 65 23 76 20 85ZM12 101 23 97 15 105 5 129ZM30 142 44 140 34 159 35 186 29 159ZM35 189 43 198 30 206Z'
const creases =
  'M33 65 26 86 23 97 28 93 35 73ZM30 206 39 210 44 235 34 235ZM52 180 43 165 59 141ZM40 56 35 55 45 38Z'
const lines = [
  'M47 77 48 107 56 123 M48 87 60 86 M48 97 60 96 M48 107 60 106 M36 78 46 86 M39 91 47 98 M34 159 38 174 49 177 M35 188 42 186 49 188',
  'M38 61 47 74 60 64 M45 38 60 54 M41 90 60 108 M43 140 46 161 39 182 M35 189 42 196 50 189 M42 196 40 211',
]
function Figure({ back, selected, select, colors }) {
  const side = back ? 'Back' : 'Front'
  const regions = Object.entries(back ? rear : front).sort(
    ([a], [b]) => Number(a === selected) - Number(b === selected),
  )
  return (
    <figure>
      <svg viewBox="-4 0 128 260" role="group" aria-label={side + ' view'}>
        {['', 'translate(120 0) scale(-1 1)'].map((t) => (
          <g key={t} transform={t}>
            <path fill="#876d89" d={anatomy} />
            {regions.map(([name, d]) => (
              <path
                key={name}
                d={d}
                fill={colors[name]}
                stroke={selected === name ? '#ffe05a' : '#200f29'}
                strokeWidth={selected === name ? 2.3 : 1.55}
                strokeLinejoin="round"
                role="button"
                aria-label={side + ' view, ' + name}
                aria-pressed={selected === name}
                tabIndex={t ? -1 : 0}
                aria-hidden={!!t}
                onClick={() => select(name)}
                onKeyDown={(e) => {
                  if (['Enter', ' '].includes(e.key)) {
                    e.preventDefault()
                    select(name)
                  }
                }}
              />
            ))}
            <g pointerEvents="none">
              <path d={highlights} fill="#ffffff38" />
              <path
                d={
                  creases +
                  (back
                    ? 'M41 90 60 108 60 120 50 114 37 116Z M47 74 60 64 60 54Z'
                    : 'M33 65 48 71 60 67 60 74 47 77 36 73ZM40 105 48 107 59 136 39 124Z')
                }
                fill="#16052142"
              />
              <path d={lines[+back]} fill="none" stroke="#1b0e2b77" strokeWidth="1.25" />
            </g>
          </g>
        ))}
      </svg>
      <figcaption>{side}</figcaption>
    </figure>
  )
}

function Attempts({ name, range }) {
  const { u, open } = useApp()
  const id = 'attempts:' + range.from + ':' + range.to + ':' + name
  const [choice, choose] = useScreenState(id + ':metric', ''),
    [at, inspect] = useScreenState(id + ':point', null),
    [page, turn] = useScreenState(id + ':page', 0)
  const options = useMemo(() => exerciseSeries(u.workouts, name, range), [u.workouts, name, range])
  const metric = options.find((m) => m.label === choice) || options[0]
  if (!metric) return <p>No reps, time, distance or weight recorded for this exercise.</p>
  const { points, format, previous, record, improved } = metric
  const end = Math.max(1, points.length - page * 20),
    start = Math.max(0, end - 20)
  const visible = points.slice(start, end).map((p) => ({ ...p, label: stamp(p.date) }))
  const focus = visible[at] || visible.at(-1)
  function reset(n) {
    turn(n)
    inspect(null)
  }
  return (
    <div className="attempts">
      <Select
        label="Measure"
        options={options.map((m) => m.label)}
        value={metric.label}
        set={(v) => {
          choose(v)
          reset(0)
        }}
      />
      <div className="attemptBests">
        <span>
          <small>{improved ? 'New record' : 'Period best'}</small>
          <b>{format(record.value)}</b>
        </span>
        <span>
          <small>Earlier best</small>
          <b>{previous ? format(previous.value) : '—'}</b>
        </span>
      </div>
      <small>
        {metric.lower ? 'Lower is faster. ' : ''}
        {previous ? 'Compared with all earlier sessions.' : 'No earlier measurements.'}
      </small>
      <Trend
        data={visible}
        metric={metric}
        index={visible[at] ? at : null}
        select={inspect}
        compare={false}
      />
      {points.length > 20 && (
        <div className="spread">
          <button className="link" disabled={!start} onClick={() => reset(page + 1)}>
            Earlier
          </button>
          <small>
            {start + 1}–{end} of {points.length}
          </small>
          <button className="link" disabled={!page} onClick={() => reset(page - 1)}>
            Later
          </button>
        </div>
      )}
      <button className="atlasLog" onClick={() => open('log', { edit: focus.w })}>
        {dateLabel(focus.date)}
        <strong>{format(focus.value)}</strong>
        <ChevronRight size={16} />
      </button>
    </div>
  )
}

export function MuscleAtlas({ list, range }) {
  const [mode, setMode] = useScreenState('atlasMode', 0),
    [choice, choose] = useScreenState('atlasRegion', ''),
    [exercise, show] = useScreenState('atlasExercise', '')
  const key = mode ? 'days' : 'score'
  const regions = useMemo(() => regionDetails(list).sort((a, b) => b[key] - a[key]), [list, key])
  const top = Math.max(...regions.map((r) => r[key])) || 1
  const colors = Object.fromEntries(regions.map((r) => [r.name, shades[Math.ceil((r[key] / top) * 4)]]))
  const selected = regions.find((r) => r.name === choice) || regions[0]
  function select(name) {
    choose(name)
    show('')
  }
  const { name, primary, secondary, exercises, credits } = selected
  return (
    <div className="atlas">
      <Tabs options={['Exposure', 'Primary days']} value={mode} set={setMode} />
      <div className="atlasField">
        <div className="figures">
          {[false, true].map((back) => (
            <Figure key={String(back)} {...{ back, colors, select }} selected={name} />
          ))}
        </div>
        <div className="scaleKey">
          0
          {shades.map((color) => (
            <i style={{ background: color }} key={color} />
          ))}
          {pretty(top)}
        </div>
      </div>
      <div className="atlasList">
        {regions.map((r) => (
          <button key={r.name} aria-pressed={name === r.name} onClick={() => select(r.name)}>
            <i style={{ background: colors[r.name] }} />
            {r.name}
            <b>{pretty(r[key])}</b>
          </button>
        ))}
      </div>
      <small>
        {mode
          ? 'Distinct dates with a primary exercise for each region.'
          : 'Each exercise counts once per workout. Primary counts 1, secondary ½.'}
      </small>
      <div className="atlasDetail" key={name}>
        <h3 aria-live="polite">
          {name}{' '}
          <span>
            {primary} primary · {secondary} secondary
          </span>
        </h3>
        <p>
          {selected.key === 'legs' ? 'Lower body' : name} · {credits}{' '}
          {credits === 1 ? 'growth day' : 'growth days'} for your pal.
          {selected.key === 'legs'
            ? ' Legs and glutes share one credit per date.'
            : ' Only primary work counts toward growth.'}
        </p>
        {!exercises.length ? (
          <small>No exercises for {name.toLowerCase()} in this period.</small>
        ) : (
          exercises.map((row) => (
            <div key={row.name}>
              <button
                className="atlasLog"
                aria-expanded={exercise === row.name}
                onClick={() => show(exercise === row.name ? '' : row.name)}
              >
                {row.name}
                <small>
                  {[
                    row.primary && row.primary + ' primary',
                    row.secondary && row.secondary + ' secondary',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
                {exercise === row.name ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
              </button>
              {exercise === row.name && <Attempts name={row.name} range={range} />}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
