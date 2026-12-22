import { useScreenState } from './navigation'
import { useMemo, useRef, useState } from 'react'
import {
  BookHeart,
  Bookmark,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Play,
  Shirt,
  Star,
  Trophy,
} from 'lucide-react'
import { useApp, Sheet, Tabs } from './ui'
import { between, periods, stamp, shortTime, pretty } from './analytics'
import { tracks } from './game.js'
import { story, chapter } from './pal-story.js'
import { previewBody } from './build-history.js'
import { moves } from './closet.js'
import { Toy, move } from './toy-view'
import { MuscleAtlas } from './muscle-atlas'
import { seriesFor, journalMetrics, observation, dateLabel, spanLabel } from './journal.js'
import './journal.css'

export function JournalLink({ period = 0, offset = 0 }) {
  const { open } = useApp()
  return (
    <button
      aria-label="Training journal"
      className="storyLink journalLink"
      onClick={() => open('journal', { period, offset })}
    >
      <i>
        <BookHeart size={23} />
      </i>
      <span>
        <strong>Training journal</strong>
        <small>Trends, muscle map & memories</small>
      </span>
      <ChevronRight size={19} />
    </button>
  )
}
function PeriodBar({ period, offset, range, select }) {
  const label =
    period === 0
      ? spanLabel(range.from, range.until)
      : period === 1
        ? stamp(range.from, { month: 'long', year: 'numeric' })
        : range.from.slice(0, 4)
  return (
    <div className="journalDates">
      <label>
        <CalendarDays size={16} />
        <select aria-label="Journal period" value={period} onChange={(e) => select(+e.target.value, 0)}>
          {periods.map((p, i) => (
            <option key={p} value={i}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <button aria-label="Earlier period" onClick={() => select(period, offset - 1)}>
        <ChevronLeft size={20} />
      </button>
      <button disabled={!offset} aria-label="Current period" onClick={() => select(period, 0)}>
        {label}
      </button>
      <button disabled={!offset} aria-label="Later period" onClick={() => select(period, offset + 1)}>
        <ChevronRight size={20} />
      </button>
    </div>
  )
}

function Trends({ data, period, select }) {
  const [key, setKey] = useScreenState('key', 'days'),
    [inspection, pick] = useState(null)
  const { points, range, previous } = data
  const at = inspection?.range === range ? inspection.index : points.length - 1
  const metric = journalMetrics.find((m) => m.key === key)
  const values = points.map((p) => (p.data ? observation(p.data, key) : null))
  const selected = points[at],
    stats = selected.data
  const max = Math.max(0, ...values) || 1
  const label = (v) => (v == null ? '—' : metric.format(v))
  const prior = previous && observation(previous, key)
  const change = prior != null && values[7] != null ? values[7] - prior : null
  const delta =
    change == null
      ? ''
      : change === 0
        ? 'Same as '
        : (change > 0 ? '+' : '−') +
          (key === 'intensity' ? pretty(Math.abs(change)) : label(Math.abs(change))) +
          ' vs '
  const note = !stats
    ? 'Before your first log'
    : !stats.count
      ? 'No workouts logged'
      : key === 'time'
        ? stats.count - stats.untimed + ' of ' + stats.count + ' workouts timed'
        : key === 'intensity'
          ? stats.ratings + ' of ' + stats.count + ' workouts rated'
          : key === 'effort'
            ? stats.rated + ' of ' + stats.count + ' workouts timed and rated · minutes × effort'
            : values[at] === null
              ? 'No measurements'
              : stats.count + (stats.count === 1 ? ' workout' : ' workouts')
  return (
    <section className="jPanel trendPanel">
      <div className="spread">
        <h3>Trends</h3>
        <select aria-label="Training metric" value={key} onChange={(e) => setKey(e.target.value)}>
          {journalMetrics.map((m) => (
            <option key={m.key} value={m.key}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
      <div className="jReading" aria-live="polite">
        <strong>{label(values[at])}</strong>
        <span>
          {spanLabel(selected.from, selected.until)}
          <small>{note}</small>
        </span>
      </div>
      <div className="jPlot">
        {points.map(({ label: date, from, until, partial }, i) => (
          <button
            key={from}
            aria-label={
              spanLabel(from, until) + ', ' + (values[i] == null ? 'No data' : label(values[i]))
            }
            onClick={() => pick({ range, index: i })}
            aria-pressed={i === at}
          >
            <svg viewBox="0 0 30 88" preserveAspectRatio="none" aria-hidden>
              {values[i] == null ? (
                <path d="M10 82H20" stroke="#99789a" strokeWidth="2" />
              ) : values[i] === 0 ? (
                <circle cx="15" cy="82" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
              ) : (
                <rect
                  x="5"
                  y={86 - (82 * values[i]) / max}
                  height={(82 * values[i]) / max}
                  width="20"
                  rx="3"
                  fill="currentColor"
                />
              )}
            </svg>
            <span>
              {date}
              {partial ? '*' : ''}
            </span>
          </button>
        ))}
      </div>
      {at === 7 ? (
        <small>
          {delta
            ? delta + spanLabel(range.before, range.priorEnd) + '. '
            : prior == null
              ? 'No matching baseline. '
              : ''}
          {selected.partial ? '* In progress. ' : ''}Dash means no data.
        </small>
      ) : (
        <button
          className="link"
          onClick={() => {
            pick(null)
            select(period, selected.index)
          }}
        >
          Open this {periods[period].toLowerCase()} <ChevronRight size={16} />
        </button>
      )}
    </section>
  )
}

function Review({ history, part, data, settings, select, tab, snapshot, preview }) {
  const { u, open } = useApp()
  const [simple, strip] = useScreenState('simple', false)
  const { before = false, act, growth } = snapshot || {}
  const first = history[part.start],
    last = history[part.end]
  const day = before ? first : last
  const pal = useMemo(() => previewBody(u.pal, day.attributes, simple, day.focus), [u.pal, day, simple])
  const stats = data.points.at(-1).data
  const { period, offset } = settings
  const next = moves
    .filter((m) => last.attributes[m.track] < m.days)
    .sort((a, b) => a.days - last.attributes[a.track] - (b.days - last.attributes[b.track]))[0]
  const recap = () =>
    open('replay', {
      period: period === 0 ? 0 : period + 3,
      offset,
      autoplay: true,
      returnJournal: settings,
    })
  return (
    <>
      <section className="jCover">
        <div className="jSpot">
          <div className="jLanes" aria-hidden />
          <Toy pal={pal} passive action={act} spirit={day.style} growth={growth} />
          <button
            className="jShirt"
            aria-label="Simple outfit"
            aria-pressed={simple}
            onClick={() => strip(!simple)}
          >
            <Shirt size={19} />
          </button>
          <div className="jHeadline">
            <small>{periods[period]} in review</small>
            <strong>{part.days}</strong>
            <h3>Training {part.days === 1 ? 'day' : 'days'}</h3>
            <span>
              {!part.days
                ? 'Room for a memory'
                : stats.time
                  ? shortTime(stats.time) + (stats.untimed ? ' timed' : ' active')
                  : 'Time unlogged'}
            </span>
            <button onClick={part.days ? recap : () => open('log')}>
              <Play size={16} fill="currentColor" />
              {part.days ? 'Play recap' : 'Log workout'}
            </button>
          </div>
        </div>
        <div className="jCompare">
          <div>
            <small>
              {u.pal.name} · Day {day.index}
            </small>
            <h3>{day.style.trait}</h3>
          </div>
          <Tabs
            options={['Start', 'End']}
            value={before ? 0 : 1}
            set={(i) => {
              if (before === (i === 0)) return
              preview({
                before: !i,
                growth: { from: day, to: i ? last : first },
                act: i && part.days ? move(last.move) : null,
              })
            }}
          />
        </div>
        <div className="jStats">
          {tracks.map((name, i) => (
            <span key={name}>
              {name}
              <b>
                {day.attributes[i]}
                {!before && part.gains[i] > 0 && <em>+{part.gains[i]}</em>}
              </b>
            </span>
          ))}
        </div>
        {day.style.specialization && (
          <details className="jPath">
            <summary>{day.style.specialization.title} · Long-term style</summary>
            <p>
              {day.style.specialization.detail}. From 12 days in a discipline, your all-time totals
              shape your stance. A second discipline within 10% of the lead gives a mixed style.
            </p>
          </details>
        )}
        <p>
          {day.style.stance}.{' '}
          {day.index > 0 && (
            <>
              Mood reflects the last {Math.min(8, day.index)} training{' '}
              {day.index === 1 ? 'day' : 'days'}.{' '}
            </>
          )}
          Automatic build in {simple ? 'a simple outfit' : 'today’s outfit'}.
        </p>
      </section>
      <Trends data={data} period={period} select={select} />
      {part.days > 0 && (
        <section className="jPanel jHighlights">
          <h3>Highlights</h3>
          {part.regions.length > 0 && (
            <button onClick={() => tab(1)}>
              <BookHeart size={19} />
              <span>
                Build changes
                <small>{part.regions.map((r) => '+' + r.days + ' ' + r.key).join(' · ')}</small>
              </span>
              <ChevronRight size={17} />
            </button>
          )}
          {part.latestBest && (
            <button
              onClick={() =>
                open('replay', {
                  at: part.latestBest.index,
                  gesture: 'record',
                  returnJournal: settings,
                })
              }
            >
              <Trophy size={19} />
              <span>
                {part.latestBest.best.name} record
                <small>
                  {part.latestBest.best.label} · {part.latestBest.best.old} →{' '}
                  {part.latestBest.best.value}
                </small>
              </span>
              <ChevronRight size={17} />
            </button>
          )}
          {part.unlocked.map((m) => (
            <button
              key={m.key}
              onClick={() => open('replay', { at: m.index, gesture: m.key, returnJournal: settings })}
            >
              <Star size={19} />
              <span>
                Learned {m.label}
                <small>{dateLabel(history[m.index].date)}</small>
              </span>
              <ChevronRight size={17} />
            </button>
          ))}
          {next && (
            <p>
              Next move · {next.label} at {next.days} {tracks[next.track]} days (
              {last.attributes[next.track]} earned by period end).
            </p>
          )}
        </section>
      )}
    </>
  )
}

function Memories({ history, settings }) {
  const { u, send, open, busy } = useApp()
  const [saved, filter] = useScreenState('saved', settings.saved || 0),
    [limit, more] = useScreenState('limit', settings.limit || 12)
  const pins = new Set(u.keepsakes)
  const byDate = new Map()
  for (const workout of u.workouts) {
    if (saved && !pins.has(workout.id)) continue
    if (!byDate.has(workout.date)) byDate.set(workout.date, [])
    byDate.get(workout.date).push(workout)
  }
  const dates = history.filter((day) => byDate.has(day.date)).reverse()
  return (
    <div className="jMemories">
      <Tabs
        options={['All time', 'Saved (' + pins.size + ')']}
        value={saved}
        set={(v) => {
          filter(v)
          more(12)
        }}
      />
      <small>Save workouts privately. Replays include the whole training day.</small>
      {!dates.length && (
        <p>
          {saved
            ? 'Tap the bookmark next to a workout to keep it here.'
            : 'Your first workout will start your album.'}
        </p>
      )}
      {dates.slice(0, limit).map((day) => {
        const highlight = [
          day.milestone && 'Day ' + day.index,
          day.best && day.best.name + ' record',
          ...day.earned.map((m) => m.label),
        ].filter(Boolean)
        return (
          <section key={day.date} className="jPanel jDay">
            <button
              className="jWatch"
              onClick={() =>
                open('replay', { at: day.index, returnJournal: { ...settings, saved, limit } })
              }
            >
              <Clapperboard size={21} />
              <span>
                {dateLabel(day.date)}
                <small>
                  {highlight.length
                    ? highlight.join(' · ')
                    : day.trained.map((i) => tracks[i] + ' +1').join(' · ')}
                </small>
              </span>
              <Play size={18} fill="currentColor" />
            </button>
            {byDate.get(day.date).map((w) => (
              <div key={w.id} className="jPin">
                <button onClick={() => open('day', { date: w.date })}>
                  {w.name}
                  <small>{w.minutes ? shortTime(w.minutes) : 'Untimed'}</small>
                </button>
                <button
                  aria-pressed={pins.has(w.id)}
                  disabled={busy}
                  aria-label={'Bookmark ' + w.name + ' ' + w.date}
                  onClick={() => send('keepsake', { id: w.id, keep: !pins.has(w.id) }, () => {})}
                >
                  <Bookmark size={20} fill={pins.has(w.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
            ))}
          </section>
        )
      })}
      {dates.length > limit && (
        <button className="link" onClick={() => more(limit + 12)}>
          Show older days
        </button>
      )}
    </div>
  )
}
export function Journal() {
  const { u, modal } = useApp()
  const journal = useRef(null)
  const [tab, setTab] = useScreenState('tab', modal.tab || 0),
    [period, setPeriod] = useScreenState('period', modal.period || 0),
    [offset, setOffset] = useScreenState('offset', modal.offset || 0)
  // Keep the 3D canvas alive when the date range changes.
  const [snapshot, preview] = useScreenState('snapshot', null)
  const history = useMemo(() => story(u.workouts), [u.workouts])
  const data = useMemo(
    () => seriesFor(u.workouts, u.today, period, offset),
    [u.workouts, u.today, period, offset],
  )
  const { range } = data
  const list = useMemo(() => between(u.workouts, range.from, range.until), [u.workouts, range])
  const part = useMemo(() => chapter(history, range), [history, range])
  const settings = { period, offset, tab }
  function changeTab(value) {
    setTab(value)
    journal.current?.closest('dialog')?.scrollTo(0, 0)
    preview(null)
  }
  function select(p, i) {
    preview(null)
    journal.current?.closest('dialog')?.scrollTo(0, 0)
    setPeriod(p)
    setOffset(i)
  }
  return (
    <Sheet title="Training journal">
      <div className="journal" ref={journal}>
        <Tabs options={['Review', 'Muscles', 'Memories']} value={tab} set={changeTab} />
        {tab !== 2 && <PeriodBar {...{ period, offset, range, select }} />}
        {tab === 0 ? (
          <Review {...{ history, data, part, settings, select, snapshot, preview }} tab={changeTab} />
        ) : tab === 1 ? (
          <MuscleAtlas key={range.from} list={list} range={range} />
        ) : (
          <Memories
            history={history}
            settings={{ saved: modal.saved, limit: modal.limit, ...settings }}
          />
        )}
      </div>
    </Sheet>
  )
}
