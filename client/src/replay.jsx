import { useScreenState } from './navigation'
import { useState, useEffect, useMemo, useRef, useId } from 'react'
import {
  Play,
  SkipBack,
  SkipForward,
  Square,
  ChevronRight,
  CalendarDays,
  Clapperboard,
  Trophy,
  Shirt,
  Camera,
  RotateCcw,
  Dumbbell,
  Footprints,
  Flower2,
} from 'lucide-react'
import { Sheet, Button, useApp } from './ui'
import { Toy, move } from './toy-view'
import { previewBody } from './build-history.js'
import { story, chapter, memory } from './pal-story.js'
import { stamp, between, aggregate, shortTime, rangeFor } from './analytics.js'
import { reportRange, windows } from './report.js'
import { tracks, shift } from './game.js'
import { durations, stillTime } from './pal-motion.js'
import { CardMaker } from './story-card'
import './replay.css'

const replayWindows = [...windows, 'Month', 'Year']
const tones = ['#ff7398', '#66e4ee', '#c6a9ff', '#baff59', '#ffde64']
const icons = [Dumbbell, Footprints, Flower2]
const dateLabel = (date) => stamp(date, { day: 'numeric', month: 'short', year: 'numeric' })

export function ReplayLink({ period = 0, offset = 0 }) {
  const { u, open, classic } = useApp()
  const range = reportRange(u.today, period, offset)
  const days = new Set(between(u.workouts, range.from, range.until).map((w) => w.date)).size
  if (classic || !days) return null
  return (
    <button className="storyLink" onClick={() => open('replay', { period, offset })}>
      <i>
        <Clapperboard size={23} />
      </i>
      <span>
        <strong>{period === 0 && !offset ? 'This week’s replay' : 'Training replay'}</strong>
        <small>
          {days} training {days === 1 ? 'day' : 'days'} with {u.pal.name}
        </small>
      </span>
      <ChevronRight size={19} />
    </button>
  )
}

function Timeline({ history, at, part, go }) {
  const { start, end, days } = part
  const id = useId()
  const peak = Math.max(1, ...part.gains)
  const current = history[at]
  const totals = history[start].attributes
  const x = (i) => 4 + (332 * (i - start)) / days
  const y = (i, track) => 49 - (44 * (history[i].attributes[track] - totals[track])) / peak
  // At most one sample per horizontal pixel, plus both endpoints. Count
  // discipline dates from the opening snapshot, never earlier workouts.
  const paths = useMemo(() => {
    const n = Math.min(332, days)
    const points = Array.from({ length: n + 1 }, (_, i) => start + Math.round((i * days) / n))
    return tracks.map((_, j) => points.map((i) => x(i) + ',' + y(i, j)).join(' '))
  }, [history, start, days, peak])
  return (
    <div className="storyTimeline">
      <div className="storyLegend">
        {tracks.map((label, j) => (
          <span key={label} style={{ color: tones[j] }}>
            {label} <b>{current.attributes[j] - totals[j]}d</b>
          </span>
        ))}
      </div>
      <div className="replayPlot">
        <svg viewBox="0 0 340 54" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id={id}>
              <rect width={x(at) + 0.4} height="54" />
            </clipPath>
          </defs>
          {[5, 27, 49].map((h) => (
            <path key={h} d={'M4 ' + h + 'H336'} stroke="#ffffff21" strokeDasharray="3 4" />
          ))}
          {paths.map(
            (points, j) =>
              part.gains[j] > 0 && (
                <g
                  key={j}
                  stroke={tones[j]}
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <polyline opacity="0.28" points={points} />
                  <polyline clipPath={'url(#' + id + ')'} points={points} />
                </g>
              ),
          )}
          <path d={'M' + x(at) + ' 0V54'} stroke="#fff1d2" strokeWidth="1.5" />
          {tracks.map(
            (track, j) =>
              part.gains[j] > 0 && (
                <circle key={track} cx={x(at)} cy={y(at, j)} r="3.6" stroke="#29192e" fill={tones[j]} />
              ),
          )}
        </svg>
      </div>
      <input
        className="timeline"
        type="range"
        min={start}
        max={end}
        value={at}
        aria-label="Replay day"
        aria-valuetext={
          at === start ? 'Opening build' : 'Day ' + at + ', ' + dateLabel(history[at].date)
        }
        onChange={(event) => go(Number(event.target.value), false)}
      />
      <div className="spread">
        <button onClick={() => go(start)}>Start</button>
        <button onClick={() => go(end)}>
          {days} {days === 1 ? 'day' : 'days'} trained
        </button>
      </div>
    </div>
  )
}

export function Replay() {
  const { u, modal, open } = useApp()
  const history = useMemo(() => story(u.workouts), [u.workouts])
  const [period, choose] = useScreenState('period', modal.period ?? -1)
  const [offset, setOffset] = useScreenState('offset', modal.offset || 0)
  const range = useMemo(
    () =>
      period === -1
        ? null
        : period > 3
          ? rangeFor(u.today, period - 3, offset)
          : reportRange(u.today, period, offset),
    [u.today, period, offset],
  )
  const part = useMemo(() => chapter(history, range), [history, range])
  const { start, end, steps, days, latestBest } = part
  const autoplay = !!(modal.autoplay && days && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [current, select] = useScreenState('current', modal.at ?? (autoplay ? start : null))
  const at = Math.min(end, Math.max(start, current ?? end))
  const day = history[at]
  const [playing, play] = useState(autoplay)
  const [simple, strip] = useScreenState('simple', false)
  const [act, perform] = useState(() => (days && at > start ? move(modal.gesture || day.move) : null))
  const [card, showCard] = useState(null)
  const [growth, tween] = useState(null)
  const stage = useRef(null)
  const pal = useMemo(() => previewBody(u.pal, day.attributes, simple, day.focus), [u.pal, day, simple])
  const gesture = act?.kind || (at === start ? 'hello' : day.move)
  const debut = part.unlocked.find((m) => m.detail && m.key === gesture)
  const comparing =
    !playing &&
    debut &&
    (at === debut.index || at === end) &&
    history[end].attributes[debut.track] > debut.days
  const moment =
    comparing && at === end ? { title: debut.label, detail: debut.detail } : memory(day, start, gesture)
  const tone = tones[day.style.lead]
  const firstDate = range?.from ?? history[1]?.date
  const lastDate = range ? shift(range.until, -1) : history[end].date
  const stampText = firstDate
    ? (firstDate === lastDate ? '' : stamp(firstDate) + ' – ') + dateLabel(lastDate)
    : 'No training days yet'
  const totals = useMemo(
    () => aggregate(range ? between(u.workouts, range.from, range.until) : u.workouts),
    [u.workouts, range],
  )
  const prev =
    range && history[1]?.date <= range.before
      ? new Set(between(u.workouts, range.before, range.priorEnd).map((w) => w.date)).size
      : null
  const go = (index, performMove = true, automatic = false, kind) => {
    play(automatic)
    select(index)
    tween(automatic && index > at ? { from: day, to: history[index] } : null)
    perform(performMove ? move(kind || (index === start ? 'hello' : history[index].move)) : null)
  }
  useEffect(() => {
    if (!playing) return
    const pause = () => {
      if (document.hidden) play(false)
    }
    document.addEventListener('visibilitychange', pause)
    const next = steps.find((i) => i > at)
    const delay = at === start ? 1460 : Math.max(1910, Math.min(3270, durations[day.move] * 840))
    const id = setTimeout(() => (next == null ? play(false) : go(next, true, true)), delay)
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', pause)
    }
  }, [at, playing, steps])
  const title = u.pal.name + '’s replay'
  return (
    <Sheet title={title} onBack={card ? () => showCard(null) : null}>
      <div className="story" style={{ '--tone': tone }}>
        <div className="storyPeriod">
          <label>
            <CalendarDays size={17} />
            <select
              aria-label="Replay period"
              value={period}
              disabled={!!card}
              onChange={(e) => {
                choose(Number(e.target.value))
                setOffset(0)
                select(null)
                play(false)
                perform(null)
                tween(null)
              }}
            >
              <option value="-1">All time</option>
              {replayWindows.map((w, i) => (
                <option value={i} key={w}>
                  {w}
                </option>
              ))}
            </select>
          </label>
          <span>{stampText}</span>
        </div>
        {days > 0 ? (
          <>
            <div className="filmStage" ref={stage}>
              <span className="filmNumber" aria-hidden="true">
                {String(at).padStart(2, '0')}
              </span>
              <div className="trackLines" />
              <Toy
                pal={pal}
                action={act}
                freeze={card}
                growth={growth}
                passive
                spirit={day.style}
                interactive={!card}
              />
              <span className="dayLabel">{at === start ? 'Start' : 'Day ' + at}</span>
              {!card && (
                <button
                  className="orb"
                  aria-label={simple ? 'Show outfit' : 'Show training build'}
                  aria-pressed={simple}
                  onClick={() => strip(!simple)}
                >
                  <Shirt size={19} />
                </button>
              )}
            </div>
            {card ? (
              <CardMaker
                stage={stage}
                frame={card}
                pick={(seconds) => showCard({ kind: gesture, seconds })}
                day={day}
                name={pal.name}
                close={() => showCard(null)}
              />
            ) : (
              <>
                <div className="filmCaption">
                  <div>
                    <small>
                      {at === start ? 'Start' : dateLabel(day.date)} · {day.style.trait}
                    </small>
                    <h3>{moment.title}</h3>
                    <p>{moment.detail}</p>
                  </div>
                  <button
                    className="orb"
                    aria-label="Repeat this pose"
                    onClick={() => go(at, true, false, gesture)}
                  >
                    <RotateCcw size={19} />
                  </button>
                </div>
                {comparing && (
                  <div className="practiceCompare" aria-label={'Compare ' + debut.label} role="group">
                    {[
                      [debut.index, 'First try'],
                      [end, range ? 'Period end' : 'Latest'],
                    ].map(([index, label]) => (
                      <button
                        key={index}
                        aria-pressed={at === index}
                        onClick={() => go(index, true, false, gesture)}
                      >
                        {label}
                        <small>
                          {history[index].attributes[debut.track]} {tracks[debut.track].toLowerCase()}{' '}
                          days
                        </small>
                      </button>
                    ))}
                  </div>
                )}
                <Timeline history={history} at={at} part={part} go={go} />
                <div className="storyTransport">
                  <button
                    aria-label="Previous highlight"
                    disabled={at === start}
                    onClick={() => go(steps.findLast((i) => i < at))}
                  >
                    <SkipBack size={20} fill="currentColor" />
                  </button>
                  <button
                    className="playStory"
                    onClick={() => (playing ? play(false) : go(at === end ? start : at, true, true))}
                  >
                    {playing ? (
                      <>
                        <Square size={15} fill="currentColor" /> Stop replay
                      </>
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" /> Play highlights
                      </>
                    )}
                  </button>
                  <button
                    aria-label="Next highlight"
                    disabled={at === end}
                    onClick={() => go(steps.find((i) => i > at))}
                  >
                    <SkipForward size={20} fill="currentColor" />
                  </button>
                </div>
                <div className="storyFacts">
                  <span>
                    {day.style.stance}. {u.build !== 'auto' ? 'Your fixed build stays saved. ' : ''}
                    Shown in {simple ? 'training gear' : 'your current outfit'}.
                  </span>
                  <button
                    className="link"
                    onClick={() => {
                      play(false)
                      tween(null)
                      showCard({ kind: gesture, seconds: stillTime(gesture) })
                      stage.current.closest('dialog').scrollTop = 0
                    }}
                  >
                    <Camera size={18} /> Make card
                  </button>
                </div>
                <section className="storyTotals">
                  <div className="spread">
                    <h3>{period < 0 ? 'All time' : replayWindows[period]}</h3>
                    <b>
                      {totals.count} {totals.count === 1 ? 'session' : 'sessions'}
                      {totals.time > 0 ? ' · ' + shortTime(totals.time) : ''}
                    </b>
                  </div>
                  <div className="storyBars">
                    {tracks.map((track, i) => {
                      const Icon = icons[i]
                      return (
                        <div key={track} style={{ '--bar': tones[i] }}>
                          <Icon size={16} />
                          <span>{track}</span>
                          <i>
                            <i style={{ width: (100 * part.gains[i]) / days + '%' }} />
                          </i>
                          <b>{part.gains[i]}d</b>
                        </div>
                      )
                    })}
                  </div>
                  <small>
                    {prev != null &&
                      (days === prev
                        ? 'Same number of training days as'
                        : Math.abs(days - prev) +
                          (Math.abs(days - prev) === 1 ? ' day' : ' days') +
                          (days > prev ? ' more than' : ' fewer than')) + ' the previous period. '}
                    {part.regions.length > 0 &&
                      'Most trained · ' +
                        part.regions
                          .filter((r) => r.days === part.regions[0].days)
                          .map((r) => r.key)
                          .join(', ') +
                        ' (' +
                        part.regions[0].days +
                        'd)'}
                  </small>
                  {latestBest && (
                    <button
                      className="storyLink personalBest"
                      onClick={() => {
                        go(latestBest.index, true, false, 'record')
                        stage.current.closest('dialog').scrollTop = 0
                      }}
                    >
                      <i>
                        <Trophy size={21} />
                      </i>
                      <span>
                        <strong>Latest best · Day {latestBest.index}</strong>
                        <small>
                          {latestBest.best.name} · {latestBest.best.label} · {latestBest.best.value}
                        </small>
                      </span>
                      <Play size={16} fill="currentColor" />
                    </button>
                  )}
                  {!!part.unlocked.length && (
                    <>
                      <h3>Moves learned</h3>
                      <div className="storyMoves">
                        {part.unlocked.map((m) => (
                          <button
                            key={m.key}
                            aria-pressed={
                              act?.kind === m.key && (m.index === at || (comparing && at === end))
                            }
                            onClick={() => {
                              go(m.index, true, false, m.key)
                              stage.current.closest('dialog').scrollTop = 0
                            }}
                          >
                            <Play size={14} fill="currentColor" />
                            {m.label} <small>Day {m.index}</small>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {at > start && (
                    <button className="link" onClick={() => open('day', { date: day.date })}>
                      See workouts on {stamp(day.date)} <ChevronRight size={16} />
                    </button>
                  )}
                </section>
              </>
            )}
          </>
        ) : (
          <>
            <div className="filmStage">
              <div className="trackLines" />
              <Toy pal={u.pal} passive />
            </div>
            <h3>{history.length > 1 ? 'No workouts in this period' : 'Your story starts here'}</h3>
            <p>
              {history.length > 1
                ? 'Pick another period to revisit your progress.'
                : 'Log your first workout to see your pal’s build and movements change over time.'}
            </p>
            <Button onClick={() => open('log')}>Log workout</Button>
          </>
        )}
        {!card && (
          <button
            className="link"
            onClick={() =>
              modal.returnJournal || period > 3
                ? open('journal', modal.returnJournal || { period: period - 3, offset })
                : open('report', { period: Math.max(0, period), offset })
            }
          >
            {modal.returnJournal || period > 3 ? 'Training journal' : 'Training report'}{' '}
            <ChevronRight size={18} />
          </button>
        )}
      </div>
    </Sheet>
  )
}
