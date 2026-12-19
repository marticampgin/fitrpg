import { useState } from 'react'
import { useApp, Sheet, Button, Icon, Link, Motes } from './ui'
import { Drake } from './drake'
import { tracks } from './game'
import { stamp } from './analytics'
import { trails, crossings, storyAt, travelLog, nextTrail } from './trails'

export function Horizon({ track }) {
  if (track == null) return null
  return (
    <div className={'horizon vista' + track} aria-hidden="true">
      <div className="distance" />
      {Array.from({ length: 16 }, (_, i) => (
        <i
          key={i}
          style={{ '--n': i, left: ((i * 37) % 100) + '%', animationDelay: -i * 1.67 + 's' }}
        />
      ))}
    </div>
  )
}

export function Adventure() {
  const { u, modal, open, send, busy, go, session } = useApp()
  const preferred = nextTrail(u)
  const [track, select] = useState(modal.track ?? (preferred < 0 ? (u.vista ?? 0) : preferred))
  const [memory, recall] = useState(null)
  const [flight, fly] = useState(0)
  const { name } = u.dragon
  const { step, available, fork } = u.routes[track]
  const page = memory ?? step
  const route = trails[track]
  const log = travelLog(u.workouts, track)
  const source = log[page - 1]
  const days = u.progress.attributes[track]
  const done = step === crossings.length
  const ready = step < available
  const choose = step === 1 && ready
  function change(i) {
    select(i)
    recall(null)
    fly(0)
  }
  function advance(branch) {
    send('travel', { track, step: step + 1, fork: branch }, () => {
      recall(null)
      fly((n) => n + 1)
      document.querySelector('dialog')?.scrollTo(0, 0)
    })
  }
  function pitch(id) {
    send('vista', { track: id }, () => go('Camp'))
  }
  return (
    <Sheet title="Adventures">
      <div className={'adventure vista' + track}>
        <div className="trailTabs">
          {trails.map((t, i) => (
            <button key={i} aria-pressed={i === track} disabled={busy} onClick={() => change(i)}>
              <span className={'trailThumb vista' + i} />
              {t.name}
              {u.routes[i].step === 3 ? (
                <Icon id="art/star" size={18} />
              ) : (
                u.routes[i].available > u.routes[i].step && <i />
              )}
            </button>
          ))}
        </div>
        <div
          className={'panorama stop' + page + (flight ? ' arriving' : '')}
          key={[track, page, flight].join('/')}
        >
          <Motes n={15} />
          <div className="traveler">
            <Drake pose="soar" hue={u.dragon.hue} form={u.dragon.form} />
          </div>
          {page === 3 && (
            <span className="discovery">
              <span className="spriteFx" />
            </span>
          )}
        </div>
        <div className="spread trailTitle">
          <h2>{route.name}</h2>
          <strong>
            <Icon id={['sword', 'boot', 'lotus'][track]} size={23} />
            {days} {tracks[track]} {days === 1 ? 'day' : 'days'}
          </strong>
        </div>
        <div className="crossings">
          {crossings.map((n, i) => (
            <button
              key={n}
              disabled={i >= step}
              aria-pressed={page === i + 1}
              onClick={() => {
                fly(0)
                recall(i + 1)
              }}
              className={i < step ? 'visited' : i < available ? 'ready' : ''}
            >
              <span>{i < step ? <Icon id="art/star" size={22} /> : i + 1}</span>Day {n}
              <small>
                {i < step
                  ? page === i + 1
                    ? 'Here'
                    : 'Revisit'
                  : i < available
                    ? i === step
                      ? 'Next'
                      : 'Earned'
                    : 'Locked'}
              </small>
            </button>
          ))}
        </div>
        <div className="trailStory" aria-live="polite">
          <p>{storyAt(track, page, fork, name)}</p>
          {source && (
            <Link onClick={() => open('day', { date: source.date })}>
              {stamp(source.date, { dateStyle: 'medium' })} · {source.exercise}
            </Link>
          )}
        </div>
        {page !== step ? (
          <Button
            small
            onClick={() => {
              fly(0)
              recall(null)
            }}
          >
            Return to {name}
          </Button>
        ) : done ? (
          <>
            <strong className="trailPrize">
              <Icon id="art/star" size={26} />
              {route.gift} · Camp view unlocked
            </strong>
            <Button small onClick={() => pitch(u.vista === track ? null : track)} disabled={busy}>
              {u.vista === track ? 'Return camp to the glade' : 'Camp at ' + route.name}
            </Button>
            <small>Switch views here anytime. Your campfire light setting stays the same.</small>
          </>
        ) : ready ? (
          <>
            {choose ? (
              <>
                <strong>Choose your route with {name}</strong>
                <div className="fork">
                  {route.forks.map(([label], i) => (
                    <button key={label} className="pixel" disabled={busy} onClick={() => advance(i)}>
                      {label}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <Button small onClick={() => advance()} disabled={busy}>
                {step === 0 ? 'Set out with ' + name : 'Reach ' + route.name}
              </Button>
            )}
          </>
        ) : (
          <>
            <p>
              {crossings[step] - days} more {tracks[track]}{' '}
              {crossings[step] - days === 1 ? 'day' : 'days'} to{' '}
              {step ? 'continue' : 'set out with ' + name}. Each date counts once.
            </p>
            <Button small onClick={() => open('live', { track })}>
              {session ? 'Resume live workout' : 'Train ' + tracks[track]}
            </Button>
          </>
        )}
        {!done && (
          <small>
            Finish all three stops to bring {route.name} and {route.gift.toLowerCase()} to camp.
          </small>
        )}
        {u.vista != null && u.vista !== track && (
          <Link onClick={() => pitch(null)}>Return camp to the glade</Link>
        )}
      </div>
    </Sheet>
  )
}
