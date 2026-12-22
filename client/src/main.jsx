import { Capacitor, CapacitorHttp } from '@capacitor/core'
import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState } from 'react'
import { ScreenMemory, useNavigation } from './navigation'
import { Scenery } from './scenery'
import { Report } from './report.jsx'
import { Companion } from './companion'
import { Adventure } from './adventure'
import { Growth } from './growth'
import { Context, Camp, Character, Icon, Button, useApp } from './ui'
import { LiveChip } from './live'
import { readSession } from './session'
import { Training, Log, WorkoutDay, LiveWorkout } from './training'
import { House } from './house'
import { ClubPanel } from './clubhouse'
import { Clan, Social } from './clan'
import { Collection, Profile, Challenges } from './journey'
import { ClubHome, PepBar, PepPanel, PepShop } from './pep'
import './style.css'
import './panels.css'
import './pixel.css'
import './digest.css'
import './session.css'
import './report.css'
import './evolution.css'
import './adventure.css'
import './pep.css'
import './exercise.css'

const requested = new URLSearchParams(location.search).get('theme')
let savedTheme
try {
  savedTheme = localStorage.getItem('fitness-theme')
} catch {}
const classic = (requested || savedTheme) === 'classic'
document.documentElement.classList.toggle('pep', !classic)
document.title = classic ? 'Waybound · Fitness RPG' : 'Pepstep · Fitness pals'
function switchTheme() {
  const next = classic ? 'pep' : 'classic'
  try {
    localStorage.setItem('fitness-theme', next)
    location.replace(location.pathname)
  } catch {
    location.replace('?theme=' + next)
  }
}

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
export async function request(action, data = {}) {
  if (Capacitor.isNativePlatform()) {
    const host = import.meta.env.VITE_API_URL
    if (!host || new URL(host).protocol !== 'https:')
      throw new Error('Build the iOS app with VITE_API_URL set to your HTTPS server.')
    const { status, data: payload } = await CapacitorHttp.post({
      url: new URL('/api/game', host).href,
      headers: { 'Content-Type': 'application/json' },
      data: { ...data, zone, action },
    })
    if (status >= 400) throw new Error(payload.error || 'Could not reach the server.')
    return payload
  }
  const response = await fetch('/api/game', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...data, zone, action }),
  })
  let result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}
function Header() {
  const { go, open, u, page } = useApp()
  return (
    <header>
      <button className="brand" onClick={() => go('Camp')}>
        <svg viewBox="0 0 76 42" fill="none" stroke="currentColor" strokeLinejoin="miter" aria-hidden>
          <path
            d="M1 36 11 28 14 29 22 20 32 30M44 30 55 20 63 29 66 28 75 36M9 35 21 22 18 30 15 29M66 35 55 22 58 30 62 29"
            strokeWidth="2.1"
          />
          <path
            fill="currentColor"
            stroke="none"
            d="M38 1 41.5 6 39.5 8 39.5 19 47 18 48 22 40 22 40 35 38 41 36 35 36 22 28 22 29 18 36.5 19 36.5 8 34.5 6Z"
          />
        </svg>
        Waybound
      </button>
      <nav>
        {Object.entries({
          Camp: 'tent',
          Training: 'dumbbell',
          Quests: 'scroll',
          Clan: 'shield',
          Shop: 'shop',
        }).map(([name, I]) => (
          <button
            key={name}
            onClick={() => go(name)}
            className={page === name ? 'active' : ''}
            aria-current={page === name ? 'page' : undefined}
          >
            <Icon id={'art/' + I} size="1.8em" />
            {name}
          </button>
        ))}
      </nav>
      <div className="tools">
        <button
          className="wallet"
          aria-label={u.progress.coins + ' coins, open shop'}
          onClick={() => go('Shop')}
        >
          <Icon id="coin" size="1.38em" />
          {u.progress.coins.toLocaleString('en-US')}
        </button>
        <button aria-label="Notifications" className="bell" onClick={() => open('inbox')}>
          <Icon id="art/bell" size="1.46em" />
          {u.inbox.length > 0 && <i />}
        </button>
        <button onClick={() => open('profile')} aria-label="Profile and account">
          <Character player={u} portrait />
        </button>
      </div>
    </header>
  )
}
function App() {
  const [u, setU] = useState(null),
    [error, setError] = useState(''),
    [toast, setToast] = useState(''),
    [busy, setBusy] = useState(false)
  const navigation = useNavigation(() => setError(''))
  const { page, panel, close, back, step, canBack } = navigation
  const modal = panel?.modal
  const [session, setSession] = useState(null)
  function updateSession(next) {
    setSession(next)
    try {
      const key = 'way-live-v1-' + u.id
      if (next) localStorage.setItem(key, JSON.stringify(next))
      else localStorage.removeItem(key)
    } catch {
      notify('Device storage unavailable. Keep this tab open.')
    }
  }
  useEffect(() => {
    if (!u) {
      setSession(null)
      return
    }
    const reload = () => setSession(readSession(u))
    reload()
    function syncLive(e) {
      if (e.key === 'way-live-v1-' + u.id) reload()
    }
    window.addEventListener('storage', syncLive)
    return () => window.removeEventListener('storage', syncLive)
  }, [u?.id])
  const timer = useRef(),
    generation = useRef(0),
    working = useRef(false)
  function notify(message) {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 3200)
  }
  function open(type, params = {}) {
    if (type === 'live' && session?.review && !params.resume) {
      navigation.open({ type: 'log', live: true, id: session.id, ...session.review })
    } else navigation.open({ type, ...params })
  }
  function go(p) {
    setToast('')
    navigation.go(p)
  }
  async function send(action, data = {}, after) {
    if (working.current) return
    working.current = true
    generation.current++
    setBusy(true)
    setError('')
    try {
      const result = await request(action, { revision: u?.revision, account: u?.id, ...data })
      if (action === 'logout' || action === 'register' || action === 'login') {
        navigation.reset()
        try {
          sessionStorage.removeItem('draft-' + u.id)
        } catch {}
      }
      setU(result)
      if (after) after(result)
      else close()
      return result
    } catch (e) {
      let message = e instanceof TypeError ? 'Connection lost. Try again when online.' : e.message
      setError(message)
      if (u && !modal) notify(message)
    } finally {
      working.current = false
      setBusy(false)
    }
  }
  useEffect(() => {
    send('state')
  }, [])
  useEffect(() => {
    if (!u || modal) return
    let checking = false
    async function sync() {
      if (checking || document.hidden || working.current) return
      checking = true
      const n = generation.current
      try {
        const next = await request('state')
        if (n !== generation.current) return
        if (next.id !== u.id) return location.reload()
        // Clubmates can change the feed without changing my own revision.
        // Leave the running scene alone when the whole snapshot is unchanged.
        setU((previous) =>
          previous.revision === next.revision && JSON.stringify(previous) === JSON.stringify(next)
            ? previous
            : next,
        )
      } catch {
      } finally {
        checking = false
      }
    }
    const id = setInterval(sync, 20000)
    window.addEventListener('focus', sync)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', sync)
      generation.current++
    }
  }, [u?.id, modal])
  if (!u)
    return (
      <div className="splash">
        <Icon id="fire" size={92} />
        {error ? (
          <>
            <p>{error}</p>
            <Button onClick={() => send('state')}>Try again</Button>
          </>
        ) : (
          <h2>{classic ? 'Waybound' : 'pepstep'}</h2>
        )}
      </div>
    )
  const View = {
    Camp: classic ? Camp : ClubHome,
    Training,
    Quests: Challenges,
    Clan,
    Shop: classic ? Collection : PepShop,
  }[page]
  let Panel =
    {
      growth: Growth,
      scenery: Scenery,
      report: Report,
      companion: Companion,
      adventure: Adventure,
      log: Log,
      live: LiveWorkout,
      day: WorkoutDay,
      backpack: Collection,
      quest: Challenges,
      inbox: Social,
      person: Social,
      house: House,
      friends: Social,
      join: Social,
      team: ClubPanel,
    }[modal?.type] || Profile
  if (
    !classic &&
    ['intro', 'profile', 'reward', 'studio', 'goal', 'growth', 'care', 'replay', 'journal'].includes(
      modal?.type,
    )
  )
    Panel = PepPanel
  return (
    <Context.Provider
      value={{
        u,
        classic,
        switchTheme,
        session,
        updateSession,
        page,
        go,
        open,
        close,
        back,
        step,
        canBack,
        modal,
        send,
        request,
        busy,
        error,
        setError,
        notify,
      }}
    >
      {classic ? <Header /> : <PepBar>{session && <LiveChip />}</PepBar>}
      <main key={u.id + page}>
        <ScreenMemory.Provider value={navigation.memory}>
          <View />
        </ScreenMemory.Provider>
      </main>
      {classic && session && !modal && <LiveChip />}
      {panel && (
        <ScreenMemory.Provider key={panel.id} value={panel.memory}>
          <Panel />
        </ScreenMemory.Provider>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
