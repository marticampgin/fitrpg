import { useScreenState } from './navigation'
import { CalendarDays } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useApp, Sheet, Icon, Tabs, Link } from './ui'
import { Drake } from './drake'
import { Toy } from './toy-view'
import { Trend } from './trend'
import { ReplayLink } from './replay'
import { stamp, shortTime, pretty, delta } from './analytics'
import { shift } from './game'
import {
  windows,
  reportWindows,
  reportMetrics,
  reportRange,
  report,
  insight,
  totals,
  measured,
  matchSession,
  compareMovements,
  rated,
} from './report.js'

const date = (d) => stamp(d, { dateStyle: 'medium' })
function span(from, until) {
  const last = shift(until, -1)
  if (from === last) return date(from)
  return (from.slice(0, 4) === last.slice(0, 4) ? stamp(from) : date(from)) + ' – ' + date(last)
}
function periodLabel(from, until) {
  const last = shift(until, -1)
  if (from !== last && from.slice(0, 7) === last.slice(0, 7)) {
    return `${stamp(from)}–${Number(last.slice(-2))}, ${last.slice(0, 4)}`
  }
  // Keep the month and day together even when the range spans two years.
  return span(from, until).replace(/([a-z]) (\d+)/gi, '$1\u00a0$2')
}
function Moves({ w }) {
  const { open } = useApp()
  return (
    <button className="inspect movement" onClick={() => open('log', { edit: w })}>
      <span>
        {w.name}
        <small>
          {date(w.date)}
          {w.effort ? ' · Effort ' + w.effort + '/10' : ''}
        </small>
      </span>
      <strong>{w.minutes ? shortTime(w.minutes) : 'Untimed'}</strong>
      <Icon id="art/pencil" size={16} />
    </button>
  )
}
function MetricPair({ metric, a, b, partial = false }) {
  const change = partial || a == null || b == null ? '—' : delta(a, b)
  return (
    <div className="metricPair">
      <span>{metric.label}</span>
      <strong>{a == null ? '—' : metric.format(a)}</strong>
      <span>{b == null ? '—' : metric.format(b)}</span>
      <small>{change}</small>
    </div>
  )
}
function Comparison({ source }) {
  const { u, open } = useApp()
  const list = useMemo(() => [...u.workouts].sort((a, b) => b.date.localeCompare(a.date)), [u.workouts])
  const [left, setLeft] = useScreenState('left', source || list[0]?.id),
    [right, setRight] = useScreenState('right', '')
  if (list.length < 2) return <p>Save two workouts to compare their exercises, times and records.</p>
  const a = list.find((w) => w.id === left) || list[0]
  const b = list.find((w) => w.id === right && w !== a) || matchSession(a, list)
  const first = totals([a]),
    second = totals([b])
  const movements = compareMovements(a, b)
  const fields = reportMetrics.filter((m) => m.key !== 'count' && (first[m.key] || second[m.key]))
  function picker(label, w, other, set) {
    return (
      <label>
        {label}
        <select value={w.id} onChange={(e) => set(e.target.value)}>
          {list.map((row, i) => (
            <option key={row.id} value={row.id} disabled={row === other}>
              {row.name} · {date(row.date)} · #{list.length - i}
            </option>
          ))}
        </select>
        <button className="link" onClick={() => open('log', { edit: w })}>
          {date(w.date)} <Icon id="art/pencil" size={14} />
        </button>
      </label>
    )
  }
  return (
    <div className="comparison stack">
      <div className="pair">
        {picker('Workout A', a, null, (v) => {
          setLeft(v)
          setRight('')
        })}
        {picker('Workout B', b, a, setRight)}
      </div>
      <div className="spread">
        <small>{right ? 'Selected workouts' : 'Closest exercise match selected'}</small>
        <button
          className="link"
          onClick={() => {
            setLeft(b.id)
            setRight(a.id)
          }}
        >
          Switch sides
        </button>
      </div>
      <div>
        <div className="metricPair headings">
          <span>Totals</span>
          <strong>A</strong>
          <span>B</span>
          <small>A vs B</small>
        </div>
        {fields.map((m) => (
          <MetricPair key={m.key} metric={m} a={measured(first, m.key)} b={measured(second, m.key)} />
        ))}
        {a.effort || b.effort ? (
          <MetricPair
            metric={{ label: 'Effort', format: (n) => n + '/10' }}
            a={a.effort}
            b={b.effort}
          />
        ) : null}
      </div>
      <h3>By exercise</h3>
      {movements.map(({ name, metrics }) => (
        <section key={name}>
          <div className="metricPair headings">
            <span>{name}</span>
            <strong>A</strong>
            <span>B</span>
            <small>A vs B</small>
          </div>
          {metrics.map((m) => (
            <MetricPair key={m.key} metric={m} a={m.a} b={m.b} />
          ))}
        </section>
      ))}
      <small>
        Changes use B as the baseline. Lower pace means faster movement. A dash means no comparable
        measurement.
      </small>
    </div>
  )
}
function Records({ data }) {
  const { open } = useApp()
  const [limit, more] = useScreenState('limit', 8)
  if (!data.records.length)
    return (
      <p>
        No previous bests broken here yet. The first entry sets a baseline for each exercise metric.
      </p>
    )
  return (
    <>
      <div className="spread">
        <h3>Record timeline</h3>
        <span>
          {data.records.length} {data.records.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>
      <div className="trail">
        {data.records.slice(0, limit).map(({ w, name, records }) => (
          <button key={w.id + name} onClick={() => open('log', { edit: w })}>
            <Icon id="art/star" size={26} />
            <div>
              <div className="spread">
                <strong>{name}</strong>
                <small>{date(w.date)}</small>
              </div>
              {records.map((r) => (
                <div key={r.label} className="spread">
                  <small>{r.label}</small>
                  <span>
                    {r.old} → <b>{r.value}</b>
                  </span>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
      {data.records.length > limit && (
        <button className="link" onClick={() => more(limit + 8)}>
          Earlier records
        </button>
      )}
    </>
  )
}
function Load({ data }) {
  const list = data.current.filter(rated).sort((a, b) => b.minutes * b.effort - a.minutes * a.effort)
  const { now, prior } = data
  const [more, setMore] = useState(false)
  const { open } = useApp()
  return (
    <section className="workload">
      <div className="spread">
        <h3>Effort load</h3>
        <span>
          {now.rated} / {now.count} rated & timed
        </span>
      </div>
      <p>Minutes × your effort rating (1–10). Sessions missing either value are excluded.</p>
      {list.length > 0 && (
        <>
          <div className="loadTotal">
            <strong>{pretty(now.effort)} pts</strong>
            <small>
              {prior.rated
                ? 'vs. ' +
                  pretty(prior.effort) +
                  ' pts · ' +
                  prior.rated +
                  '/' +
                  prior.count +
                  ' covered'
                : 'No rated baseline'}
            </small>
          </div>
          {list.slice(0, more ? list.length : 3).map((w) => (
            <button key={w.id} onClick={() => open('log', { edit: w })}>
              <div className="spread">
                <span>
                  {w.name} · {stamp(w.date)}
                </span>
                <small>
                  {shortTime(w.minutes)} × {w.effort}
                </small>
              </div>
              <div className="spread">
                <div>
                  <i
                    style={{
                      width: (100 * w.effort * w.minutes) / (list[0].minutes * list[0].effort) + '%',
                      '--score': w.effort - 1,
                    }}
                  />
                </div>
                <b>{pretty(w.minutes * w.effort)} pts</b>
              </div>
            </button>
          ))}
          {list.length > 3 && (
            <button className="link" onClick={() => setMore(!more)}>
              {more ? 'Show less' : 'All rated sessions'}
            </button>
          )}
        </>
      )}
      {now.count > now.rated && (
        <details>
          <summary>{now.count - now.rated} missing time or effort</summary>
          {data.current
            .filter((w) => !rated(w))
            .map((w) => (
              <Moves key={w.id} w={w} />
            ))}
        </details>
      )}
    </section>
  )
}

function Overview({ data, setTab }) {
  const { u, classic } = useApp()
  const [metricKey, choose] = useScreenState('metricKey', 'time'),
    [index, select] = useState(null)
  const metric = reportMetrics.find((m) => m.key === metricKey)
  const points = data.points.map((p) => ({
    ...p,
    date: date(p.date),
    end: p.date,
    value: p.date < data.first ? null : measured(p.current, metricKey),
    previous: p.prev < data.first ? null : measured(p.prior, metricKey),
  }))
  const mark = points[index]
  const { now, prior, range } = data
  const a = measured(now, metricKey),
    b = range.priorEnd <= data.first ? null : measured(prior, metricKey)
  const format = (v) => (v == null ? '—' : metric.format(v))
  const equalCoverage =
    metricKey === 'effort'
      ? now.rated === now.count && prior.rated === prior.count
      : metricKey !== 'time' || (!now.untimed && !prior.untimed)
  return (
    <>
      <div className="reportHero">
        <div>
          <small>
            {now.days} active {now.days === 1 ? 'day' : 'days'} · +{pretty(data.xp)} XP
          </small>
          <h3>
            {now.count} {now.count === 1 ? 'workout' : 'workouts'}
          </h3>
          <div>
            {data.growth.map((g, i) => (
              <span key={g.label} aria-label={g.label + ' +' + g.days}>
                <Icon id={['sword', 'boot', 'lotus'][i]} size={23} />+{g.days}
              </span>
            ))}
          </div>
        </div>
        {classic ? (
          <Drake
            form={u.dragon.form}
            hue={u.dragon.hue}
            pose={data.records.length ? 'happy' : 'idle'}
          />
        ) : (
          <Toy pal={u.pal} interactive={false} />
        )}
      </div>
      <p>{insight(data)}</p>
      {data.partial && (
        <small className="coverageNote">
          Logs begin {date(data.first)}. Earlier history is incomplete, so percentage changes are
          hidden.
        </small>
      )}
      <section className="reportBox runningTotal">
        <div className="spread">
          <h3>Cumulative</h3>
          <select
            value={metricKey}
            aria-label="Report metric"
            onChange={(e) => {
              select(null)
              choose(e.target.value)
            }}
          >
            {reportMetrics.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div className="reportSum">
          <strong>{format(a)}</strong>
          <small>vs. {format(b)}</small>
          <b>
            {!equalCoverage || data.partial ? 'Partial' : a == null || b == null ? '' : delta(a, b)}
          </b>
        </div>
        <div className="legend">
          <span>{metric.unit}</span>
          <small>Selected period</small>
          <small>Prior period</small>
        </div>
        <Trend data={points} index={index} select={select} metric={metric} />
        {mark ? (
          <div className="reportDrill">
            <div className="spread">
              <strong>To {date(mark.end)}</strong>
              <button className="link" onClick={() => select(null)}>
                Clear
              </button>
            </div>
            <p>
              {format(mark.value)} vs. {format(mark.previous)} through {date(mark.prev)}
            </p>
            <small>
              {mark.rows.length} {mark.rows.length === 1 ? 'workout' : 'workouts'} ·{' '}
              {span(mark.start, shift(mark.end, 1))}
            </small>
            {mark.rows.map((w) => (
              <Moves key={w.id} w={w} />
            ))}
          </div>
        ) : (
          <small>Tap a point to see the running total and its sessions.</small>
        )}
      </section>
      <div className="spread">
        <h3>Progress</h3>
        <Link onClick={() => setTab(1)}>Record timeline</Link>
      </div>
      <section>
        <div className="metricPair headings">
          <span>Measure</span>
          <strong>Current</strong>
          <span>Prior</span>
          <small>Change</small>
        </div>
        {reportMetrics
          .filter((m) => m.key !== 'effort' && (now[m.key] || prior[m.key]))
          .map((m) => (
            <MetricPair
              key={m.key}
              metric={m}
              partial={data.partial || (m.key === 'time' && !!(now.untimed || prior.untimed))}
              a={measured(now, m.key)}
              b={range.priorEnd <= data.first ? null : measured(prior, m.key)}
            />
          ))}
      </section>
      {now.untimed || prior.untimed ? (
        <small>
          Time excludes untimed sessions ({now.untimed} current, {prior.untimed} prior).
        </small>
      ) : null}
      <Load data={data} />
    </>
  )
}
export function Report() {
  const { u, modal, classic } = useApp()
  const [period, choose] = useScreenState('period', modal.period || 0),
    [offset, move] = useScreenState('offset', modal.offset || 0),
    [tab, setTab] = useScreenState('tab', modal.compare ? 2 : 0)
  const data = useMemo(
    () => report(u.workouts, reportRange(u.today, period, offset), u.progress.xpByDay),
    [u, period, offset],
  )
  const { range } = data
  function setWindow(i) {
    choose(i)
    move(0)
  }
  return (
    <Sheet title="Training report">
      <div className="almanac stack">
        <Tabs value={tab} set={setTab} options={['Overview', 'Bests', 'Compare']} />
        {tab === 2 ? (
          <Comparison source={modal.compare} />
        ) : (
          <>
            {classic && <Tabs value={period} set={setWindow} options={windows} />}
            <div className={classic ? 'dates' : 'journalDates reportDates'}>
              {!classic && (
                <label>
                  <CalendarDays size={16} />
                  <select
                    aria-label="Report period"
                    value={period}
                    onChange={(e) => setWindow(+e.target.value)}
                  >
                    {[0, 4, 5, 1, 2, 3].map((i) => (
                      <option key={i} value={i}>
                        {reportWindows[i]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <button aria-label="Previous window" onClick={() => move(offset - 1)}>
                <Icon id="art/arrow" size={16} />
              </button>
              <button aria-label="Return to latest window" disabled={!offset} onClick={() => move(0)}>
                {classic ? (
                  <h3>{span(range.from, range.until)}</h3>
                ) : (
                  periodLabel(range.from, range.until)
                )}
              </button>
              <button
                aria-label="Next window"
                className="east"
                disabled={!offset}
                onClick={() => move(offset + 1)}
              >
                <Icon id="art/arrow" size={16} />
              </button>
            </div>
            {tab === 0 ? (
              <>
                <small className="vsDate">Compared with {span(range.before, range.priorEnd)}</small>
                <ReplayLink period={period} offset={offset} />
                <Overview
                  key={range.from}
                  data={data}
                  setTab={(i) => {
                    setTab(i)
                    document.querySelector('dialog')?.scrollTo(0, 0)
                  }}
                />
              </>
            ) : (
              <Records data={data} key={range.from} />
            )}
          </>
        )}
      </div>
    </Sheet>
  )
}
