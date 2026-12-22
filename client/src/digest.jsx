import { useScreenState } from './navigation'
import { useState, useMemo, useRef } from 'react'
import { Button, Icon, Tabs, Select, weekData, useApp, Bar, searchKey } from './ui'
import { distinct, shift } from './game'
import {
  consistency,
  periods,
  stamp,
  pretty,
  shortTime,
  measures,
  rangeFor,
  digest,
  mix,
  exposure,
  performance,
  delta,
} from './analytics'
import { CalendarDays, ChevronRight, Search, X } from 'lucide-react'
import { TrainingLinks, WorkoutActions } from './workout-links'
import { MuscleAtlas } from './muscle-atlas'
import { MuscleMap } from './muscle-map'
import { Trend } from './trend'

const yearDate = (d) => stamp(d, { day: 'numeric', month: 'short', year: 'numeric' })
const monthDate = (d) => stamp(d, { month: 'long', year: 'numeric' })
function dateRange(a, end) {
  const b = shift(end, -1)
  if (a === b) return yearDate(a)
  return (a.slice(0, 4) === b.slice(0, 4) ? stamp(a) : yearDate(a)) + ' – ' + yearDate(b)
}
function Comparison({ current, prior, format }) {
  return (
    <small>
      vs. {prior == null ? '—' : format(prior)}{' '}
      <b className={current > prior ? 'rise' : current < prior ? 'fall' : ''}>
        {current == null || prior == null ? '' : delta(current, prior)}
      </b>
    </small>
  )
}

function Summary({ data }) {
  const { u } = useApp()
  const xp = weekData(u, data.range.from, data.range.until).xp
  const prev = weekData(u, data.range.before, data.range.priorEnd).xp
  return (
    <div className="metrics reportBox">
      <div>
        <Icon id="art/dumbbell" size="1.38em" />
        Workouts<strong>{data.now.count}</strong>
        <Comparison current={data.now.count} prior={data.previous.count} format={pretty} />
      </div>
      <div>
        <svg className="clockIcon" viewBox="0 0 16 16" aria-hidden>
          <path
            d="M6 1h4M8 1v2m4 1 1-1M6 4h4v1h2v2h1v5h-1v1h-2v1H6v-1H4v-1H3V7h1V5h2ZM8 6v4h2"
            stroke="currentColor"
            fill="none"
            strokeWidth="1.6"
          />
        </svg>
        Active time<strong>{data.time == null ? '—' : shortTime(data.time)}</strong>
        <Comparison current={data.time} prior={data.previousTime} format={shortTime} />
      </div>
      <div>
        <Icon id="art/star" size="1.38em" />
        XP gained<strong>+{pretty(xp)}</strong>
        <Comparison current={xp} prior={prev} format={(n) => '+' + pretty(n)} />
      </div>
    </div>
  )
}
function Mix({ list, filter, set }) {
  const { total, timed, parts } = mix(list)
  if (!total) return null
  const format = timed ? shortTime : pretty
  const slices = parts.map((p, i) => {
    const start = parts.slice(0, i).reduce((s, v) => s + v.ratio, 0) * 100
    return p.color + ' ' + start + '% ' + (start + 100 * p.ratio) + '%'
  })
  return (
    <section className="reportBox mix">
      <div className="spread">
        <h3>Discipline mix</h3>
        <small>By {timed ? 'active time' : 'exercise entries'}</small>
      </div>
      <div className="breakdown">
        <div className="ring" style={{ background: 'conic-gradient(' + slices.join(',') + ')' }}>
          <div>
            <strong>{format(total)}</strong>
            <small>{timed ? 'Total' : 'Entries'}</small>
          </div>
        </div>
        <div>
          {parts.map((p) => (
            <button
              key={p.category}
              disabled={p.category === 'Unassigned'}
              aria-pressed={p.category === filter}
              onClick={() => set(p.category === filter ? '' : p.category)}
            >
              <i style={{ background: p.color }} />
              {p.category}
              <span>{pretty(Math.round(100 * p.ratio))}%</span>
              <strong>{format(p.value)}</strong>
            </button>
          ))}
        </div>
      </div>
      {parts.some((p) => p.category === 'Unassigned') && (
        <small>Unassigned time comes from mixed workouts without a complete time split.</small>
      )}
    </section>
  )
}
function Muscles({ data }) {
  const [active, choose] = useState(null)
  const rows = exposure(data.current),
    before = exposure(data.prior)
  return (
    <div className="stack anatomy">
      <h3>Muscle exposure</h3>
      <MuscleMap {...{ rows, before, active, choose }} />
      <small>
        Each distinct exercise per workout adds 1 point for its primary muscle group and ½ for its
        secondary group. This estimates exposure only.
      </small>
      {rows.map((r) => (
        <details
          key={r.name}
          onToggle={(e) => {
            if (e.currentTarget.open) choose(r.name)
          }}
        >
          <summary>
            <strong>{r.name}</strong>
            <Bar val={r.score} max={rows[0].score || 1} />
            <span>{r.score}</span>
            <small>vs. {before.find((b) => b.name === r.name).score}</small>
          </summary>
          <p>
            {r.primary} primary · {r.secondary} secondary
          </p>
          <small>{r.moves.join(' · ') || 'No entries during this period.'}</small>
        </details>
      ))}
    </div>
  )
}
function Records() {
  const { u, open, classic } = useApp(),
    [name, setName] = useState(''),
    [mode, setMode] = useState(''),
    [index, setIndex] = useState(null)
  const names = distinct(u.workouts.flatMap((w) => w.items.map((a) => a.name))).sort()
  const selected = names.includes(name) ? name : names[0]
  const options = useMemo(() => performance(u.workouts, selected), [u.workouts, selected])
  const metric = options.find((m) => m.label === mode) || options[0]
  if (!selected) return <p>Save a workout to see your personal records.</p>
  const points = metric?.points.slice(-24).map((p) => ({ ...p, label: stamp(p.date) }))
  const latest = points?.at(-1),
    first = metric?.points[0],
    focus = points?.[index] || latest
  return (
    <div className="stack record">
      <div className="pair">
        <Select
          label="Exercise"
          value={selected}
          options={names}
          set={(v) => {
            setName(v)
            setIndex(null)
            setMode('')
          }}
        />
        {metric && (
          <Select
            label="Metric"
            value={metric.label}
            options={options.map((m) => m.label)}
            set={(v) => {
              setMode(v)
              setIndex(null)
            }}
          />
        )}
      </div>
      {!metric ? (
        <p>Add reps, time, distance or weight to track this exercise.</p>
      ) : (
        <>
          <button className="recordTop" onClick={() => open('log', { edit: metric.best.w })}>
            <Icon id="art/star" size={34} />
            <div>
              <h3>Personal record</h3>
              <small>All time · {yearDate(metric.best.date)}</small>
            </div>
            <strong>{metric.format(metric.best.value)}</strong>
          </button>
          <div className="spread">
            <small>
              {points.length === 1 ? 'First session' : 'Last ' + points.length + ' sessions'} ·{' '}
              {metric.unit}
            </small>
            <small>{metric.lower ? 'Lower is faster' : 'In date order'}</small>
          </div>
          <Trend
            data={points}
            metric={metric}
            index={points[index] ? index : null}
            select={setIndex}
            compare={false}
          />
          <button className="inspect" onClick={() => open('log', { edit: focus.w })}>
            <span>{yearDate(focus.date)}</span>
            <strong>{metric.format(focus.value)}</strong>
            {classic ? (
              <img alt="" className="east" width="12" src="/art/arrow.webp" />
            ) : (
              <span className="east">
                <Icon id="art/arrow" size={17} />
              </span>
            )}
          </button>
          {metric.points.length > 1 && (
            <p>
              First logged {metric.format(first.value)} on {yearDate(first.date)}. Latest{' '}
              {metric.format(latest.value)} ({delta(latest.value, first.value)}).
            </p>
          )}
        </>
      )}
    </div>
  )
}
function valueOf(aggregate, key) {
  if (!aggregate || (key === 'time' && aggregate.count && aggregate.untimed === aggregate.count))
    return null
  return aggregate[key]
}
function Calendar({ end }) {
  const { u, open, classic } = useApp()
  const stats = useMemo(() => consistency(u.workouts, end, u.goal), [u.workouts, end, u.goal])
  return (
    <section className="reportBox consistency">
      <div className="spread">
        <h3>Consistency</h3>
        <small>{stats.total} days · 12 weeks</small>
      </div>
      <div className="calendar">
        <div>
          {(classic
            ? ['Mon', '', 'Wed', '', 'Fri', '', 'Sun']
            : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          ).map((t, i) => (
            <small key={i}>{t}</small>
          ))}
        </div>
        {stats.weeks.map((week) => (
          <div key={week.start}>
            {week.days.map((d) => {
              const label =
                yearDate(d.date) +
                (d.count
                  ? ' · ' +
                    d.count +
                    (d.count === 1 ? ' workout' : ' workouts') +
                    (d.time ? ' · ' + shortTime(d.time) : '')
                  : ' · Rest day')
              const intensity = !d.count ? 0 : !d.time ? 1 : d.time < 30 ? 2 : d.time < 60 ? 3 : 4
              return (
                <button
                  key={d.date}
                  disabled={d.future}
                  title={d.future ? '' : label}
                  aria-label={d.future ? yearDate(d.date) : label}
                  data-level={intensity}
                  onClick={() => open('day', { date: d.date })}
                >
                  {!classic && !d.future && (
                    <>
                      {(d.date === stats.from || d.date.endsWith('-01')) && (
                        <span>{stamp(d.date, { month: 'short' })}</span>
                      )}
                      {Number(d.date.slice(-2))}
                    </>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="spread">
        <small>{stamp(stats.from)}</small>
        <small className="scale">
          Rest <i data-level="0" />
          <i data-level="1" /> Untimed <i data-level="2" />
          <i data-level="3" />
          <i data-level="4" /> 60m+
        </small>
        <small>{stamp(end)}</small>
      </div>
      <p>
        {stats.met} of {stats.complete} full weeks reached your current {u.goal}-day goal.
      </p>
    </section>
  )
}
function brief(data, metric) {
  const { now, current, previous } = data
  if (!now.count) return 'No sessions logged for this period.'
  if (metric.key === 'time') {
    if (!data.time) return 'Add minutes to your sessions to see active time.'
    const longest = current.reduce((a, b) => (a.minutes >= b.minutes ? a : b))
    const average = shortTime(Math.round((now.time * 60) / (now.count - now.untimed)) / 60)
    if (data.previousTime && now.count > now.untimed && previous.count > previous.untimed) {
      const deltaTime = now.time - previous.time
      const oldAverage = shortTime(
        Math.round((previous.time * 60) / (previous.count - previous.untimed)) / 60,
      )
      return (
        (deltaTime === 0
          ? 'Same total time'
          : shortTime(Math.abs(deltaTime)) + (deltaTime > 0 ? ' more' : ' less') + ' overall') +
        '. Average session ' +
        average +
        ' vs. ' +
        oldAverage +
        '.'
      )
    }
    return (
      average +
      ' per timed workout. Longest was ' +
      longest.name +
      ' at ' +
      shortTime(longest.minutes) +
      '.'
    )
  }
  if (metric.key === 'count')
    return (
      now.days +
      (now.days === 1 ? ' day' : ' days') +
      ' trained, compared with ' +
      previous.days +
      ' in the previous period.'
    )
  const total = now[metric.key]
  if (!total) return 'No ' + metric.label.toLowerCase() + ' logged in this period.'
  const explanation = {
    load: 'Weight × reps, summed across sets.',
    sets: 'Sets with recorded reps.',
    reps: 'All sets combined.',
    distance: 'All distances combined.',
  }
  return metric.format(total) + ' · ' + explanation[metric.key]
}
function Volume({ data, period, index, select, metric, choose, History }) {
  const points = data.points.map((p) => ({
    ...p,
    date: period === 2 ? monthDate(p.a) : yearDate(p.a),
    value: valueOf(p.current, metric.key),
    previous: valueOf(p.prior, metric.key),
  }))
  const point = points[index]
  const format = (v) => (v == null ? '—' : metric.format(v))
  const current = period === 2 ? monthDate : yearDate
  const range = data.range
  return (
    <section className="reportBox volume">
      <div className="spread">
        <h3>Training volume</h3>
        <select aria-label="Chart metric" value={metric.key} onChange={(e) => choose(e.target.value)}>
          {measures.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      <div className="legend">
        <span>{metric.unit}</span>
        <small>{dateRange(range.from, range.until)}</small>
        <small>{dateRange(range.before, range.priorEnd)}</small>
      </div>
      <Trend
        key={metric.key + range.from}
        data={points}
        metric={metric}
        index={index}
        select={select}
      />
      {point ? (
        <div className="detailTrend">
          <div className="spread">
            <h3>
              {point.label} · {metric.label}
            </h3>
            <button aria-label="Clear selection" onClick={() => select(null)}>
              <Icon id="art/close" size={15} />
            </button>
          </div>
          {[
            [point.current, point.a, point.value, point.rows],
            [point.prior, point.b, point.previous, point.old],
          ].map(
            ([agg, date, val, list]) =>
              agg && (
                <div key={date}>
                  <div className="spread">
                    <span>{current(date)}</span>
                    <strong>{format(val)}</strong>
                  </div>
                  {list.length > 0 && <History list={list} />}
                </div>
              ),
          )}
          {!point.current && !point.prior && <small>Outside the comparison dates.</small>}
        </div>
      ) : (
        <p>{brief(data, metric)}</p>
      )}
      {(data.now.untimed > 0 || data.previous.untimed > 0) && (
        <small>
          Time totals exclude untimed workouts ({data.now.untimed} current, {data.previous.untimed}{' '}
          previous).
        </small>
      )}
    </section>
  )
}
export function TrainingView({ History }) {
  const { u, open, send, session, classic } = useApp()
  const [period, setPeriod] = useScreenState('period', 0),
    [offset, setOffset] = useScreenState('offset', 0),
    [tab, setTab] = useScreenState('tab', classic ? 0 : -1)
  const [allDates, showAll] = useScreenState('allDates', false)
  const [query, search] = useScreenState('workoutQuery', '')
  const [filter, setFilter] = useScreenState('filter', ''),
    [index, setIndex] = useScreenState('index', null),
    [key, choose] = useScreenState('key', '')
  const log = useRef(null)
  const data = useMemo(() => {
    const range = rangeFor(u.today, period, offset)
    const d = digest(u.workouts, range)
    return { ...d, range, time: valueOf(d.now, 'time'), previousTime: valueOf(d.previous, 'time') }
  }, [u.today, u.workouts, period, offset])
  const { from, to } = data.range
  const metric = measures.find((m) => m.key === key) || measures[data.time || data.previousTime ? 1 : 0]
  const historyView = !classic && tab === 0
  const entireHistory = historyView && allDates
  const workouts = entireHistory ? u.workouts : data.current
  const term = historyView ? searchKey(query) : ''
  const sessions =
    filter || term
      ? workouts.filter(
          (w) =>
            (!filter || w.items.some((a) => a.category === filter)) &&
            (!term ||
              searchKey(w.name).includes(term) ||
              w.items.some((a) => searchKey(a.name).includes(term))),
        )
      : workouts
  function move(n, p = period) {
    setOffset(n)
    setPeriod(p)
    setIndex(null)
    setFilter('')
  }
  const datePicker = (
    <>
      <Tabs
        options={historyView ? [...periods, 'All time'] : periods}
        value={entireHistory ? periods.length : period}
        set={(i) => {
          showAll(i === periods.length)
          if (i !== periods.length) move(0, i)
        }}
      />
      {!entireHistory && (
        <div className="dates">
          <button aria-label="Previous period" onClick={() => move(offset - 1)}>
            <Icon id="art/arrow" size={17} />
          </button>
          <button aria-label="Return to current period" disabled={!offset} onClick={() => move(0)}>
            <h3>
              {period === 0 ? dateRange(from, to) : period === 1 ? monthDate(from) : from.slice(0, 4)}
            </h3>
          </button>
          <button
            className="east"
            aria-label="Next period"
            disabled={!offset}
            onClick={() => move(offset + 1)}
          >
            <Icon id="art/arrow" size={17} />
          </button>
        </div>
      )}
    </>
  )
  const charts = (
    <>
      <Volume {...{ data, period, index, select: setIndex, metric, choose, History }} />
      <Mix
        list={data.current}
        filter={filter}
        set={(v) => {
          showAll(false)
          search('')
          setFilter(v)
          setTab(0)
          requestAnimationFrame(() =>
            log.current?.scrollIntoView({ block: classic ? 'nearest' : 'start' }),
          )
        }}
      />
    </>
  )
  const entries = (
    <section className="reportBox logbook">
      {tab === 0 ? (
        <>
          {filter && (
            <button className="inspect" onClick={() => setFilter('')}>
              Sessions with {filter}
              <Icon id="art/close" size={14} />
            </button>
          )}
          {term && !sessions.length ? (
            <p role="status">
              No matching workouts {entireHistory ? 'in your history' : 'in this period'}.
            </p>
          ) : (
            <History list={sessions} />
          )}
          {historyView && !entireHistory && !sessions.length && u.workouts.length > 0 && (
            <button className="link" onClick={() => showAll(true)}>
              Search all dates <ChevronRight size={16} />
            </button>
          )}
        </>
      ) : tab === 1 ? (
        <Records />
      ) : !classic ? (
        <MuscleAtlas key={period + from} list={data.current} range={data.range} />
      ) : (
        <Muscles data={data} />
      )}
    </section>
  )
  if (!classic)
    return (
      <div className="page wrap training trainingHub">
        <div className="spread">
          <h2>Training</h2>
          <button className="link" onClick={() => open('goal')}>
            <CalendarDays size={18} /> Goal · {u.goal} {u.goal === 1 ? 'day' : 'days'}/week
            <ChevronRight size={16} />
          </button>
        </div>
        <WorkoutActions />
        <section className="trainingViews" ref={log} aria-label="Training views">
          <Tabs
            options={['Overview', 'History', 'Records', 'Muscles']}
            value={tab + 1}
            set={(i) => {
              setTab(i - 1)
              setFilter('')
            }}
          />
          {tab !== 1 && <div className="timeRange">{datePicker}</div>}
          {tab === -1 ? (
            <div className="overview">
              <Summary data={data} />
              <TrainingLinks period={period} offset={offset} />
              {charts}
              <Calendar end={shift(data.range.until, -1)} />
            </div>
          ) : (
            <div className="trainingDetail">
              {tab === 1 && <h3>All-time records</h3>}
              {historyView && u.workouts.length > 0 && (
                <div className="exerciseSearch">
                  <Search size={20} aria-hidden />
                  <input
                    aria-label="Search workout history"
                    placeholder="Find a workout or exercise"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  {query && (
                    <button aria-label="Clear search" onClick={() => search('')}>
                      <X size={18} />
                    </button>
                  )}
                </div>
              )}
              {entries}
            </div>
          )}
        </section>
      </div>
    )
  return (
    <div className="page wrap training">
      <div className="spread">
        <h2>Training</h2>
        <button
          aria-label={session ? 'Resume live workout' : 'Train now'}
          className="quickLive pixel"
          onClick={() => open('live')}
        >
          <i />
          {session ? 'Resume' : 'Train now'}
        </button>
        <Button small onClick={() => open('log')}>
          <span aria-hidden>+</span> Log workout
        </Button>
      </div>
      <div className="reports">
        <div className="digest">
          {datePicker}
          <Summary data={data} />
          <button
            className="reportLink"
            onClick={() => open('report', { offset: period === 0 ? offset : 0 })}
          >
            <Icon id="art/journal" size={24} />
            Training report<span>Bests & comparisons</span>
            <img src="/art/arrow.webp" width="12" className="east" alt="" />
          </button>
          {charts}
        </div>
        <div className="trainingLog" ref={log}>
          <Tabs
            options={['History', 'Records', 'Muscles']}
            value={tab}
            set={(i) => {
              setTab(i)
              setFilter('')
            }}
          />
          {entries}
          <div className="goalLine">
            <div>
              <h3>Weekly goal</h3>
              {!period && (
                <small>
                  {data.now.days} of {u.goal} days completed
                </small>
              )}
            </div>
            <select
              aria-label="Weekly training goal"
              value={u.goal}
              onChange={(e) => send('goal', { goal: +e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'day' : 'days'} a week
                </option>
              ))}
            </select>
          </div>
          <Calendar end={shift(data.range.until, -1)} />
        </div>
      </div>
    </div>
  )
}
