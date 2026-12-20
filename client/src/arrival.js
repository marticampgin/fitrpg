import { useEffect, useState } from 'react'
import { good, outfitMove } from './closet.js'
import { personality } from './identity.js'
import { move } from './toy-view'

export function wardrobeReaction(previous, pal) {
  if (previous.kind !== pal.kind) return personality(pal.kind, pal.gear).key
  const added = pal.gear.filter((id) => !previous.gear.includes(id))
  const gesture = outfitMove(added)
  if (gesture) return gesture.key
  const slots = added.map((id) => good(id)?.slot)
  if (slots.includes('hat')) return 'brim'
  if (slots.includes('feet')) return 'pounce'
  if (slots.includes('shirt')) return 'strut'
  if (slots.includes('back')) return 'Scout'
  return added.some((id) => !['place', 'fx'].includes(good(id)?.slot)) ? 'hello' : null
}

// Only the appearance last seen on this device and a visit timestamp.
// No workout content or change to the account's rewards.
export function useArrival(u, modal, notify) {
  const [action, play] = useState(null)
  const { id, pal } = u
  useEffect(() => {
    if (modal) return
    const seen = 'pepstep:visit:' + id
    const outfit = 'pepstep:wear:' + id
    const mark = () => {
      try {
        localStorage.setItem(seen, String(Date.now()))
      } catch {}
    }
    function visit() {
      if (document.hidden) {
        mark()
        return
      }
      let last, previous
      try {
        last = Number(localStorage.getItem(seen))
        previous = JSON.parse(sessionStorage.getItem(outfit))
        sessionStorage.setItem(outfit, JSON.stringify({ kind: pal.kind, gear: pal.gear }))
      } catch {}
      mark()
      const change = Array.isArray(previous?.gear) && wardrobeReaction(previous, pal)
      const returned = last > 0 && Date.now() - last >= 18 * 3600000
      if (returned) notify(pal.name + ' is happy to see you again!')
      if ((change || returned) && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        play(move(change || 'hello'))
    }
    visit()
    document.addEventListener('visibilitychange', visit)
    window.addEventListener('pagehide', mark)
    return () => {
      document.removeEventListener('visibilitychange', visit)
      window.removeEventListener('pagehide', mark)
    }
  }, [id, pal, modal])
  return action
}
