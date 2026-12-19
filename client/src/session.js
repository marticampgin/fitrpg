// Store absolute timestamps, never interval ticks. Timers survive a sleeping phone,
// a closed sheet or a reload. Rest and exercise timers use the unpaused clock.
export function elapsed(s, now) {
  return s.banked + (s.since === null ? 0 : Math.max(0, now - s.since))
}
export function pause(s, now) {
  return { ...s, banked: elapsed(s, now), since: null }
}
export function clock(ms) {
  const sec = Math.floor(Math.max(0, ms) / 1000)
  const hours = Math.floor(sec / 3600)
  return [hours || null, Math.floor(sec / 60) % 60, sec % 60]
    .filter((n) => n !== null)
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
export function block(item) {
  const timed = item.type === 'time' || item.type === 'distance'
  const sets = (timed ? [0] : item.reps.length ? item.reps : [0]).map((reps) => ({
    reps,
    kg: item.kg,
    minutes: timed ? item.minutes : 0,
    km: item.km,
    done: false,
  }))
  return { item, timed, sets }
}
export function begin(plan, date, now, id) {
  return {
    id,
    date,
    name: plan.name,
    moves: plan.items.map(block),
    since: now,
    banked: 0,
    rest: 60,
    until: 0,
    selected: 0,
    lap: null,
  }
}
export function validSet(s, timed) {
  const valid = (n) => Number.isFinite(n) && n >= 0 && n <= 1000000
  if (timed) return valid(s.km) && valid(s.minutes) && s.minutes <= 1440 && (s.km > 0 || s.minutes > 0)
  return Number.isInteger(s.reps) && s.reps > 0 && s.reps < 1000000 && valid(s.kg)
}
export function completeSet(s, i, now) {
  const active = s.moves[s.selected]
  const row = active.sets[i]
  if (s.since === null || s.lap || !validSet(row, active.timed)) return s
  const sets = active.sets.map((v, j) => (j === i ? { ...row, done: !row.done } : v))
  const moves = s.moves.map((b, j) => (s.selected === j ? { ...b, sets } : b))
  const at = elapsed(s, now)
  return { ...s, moves, until: !row.done && s.rest ? at + s.rest * 1000 : 0 }
}
export function collect(moves) {
  const items = []
  for (const { item, sets, timed } of moves) {
    let last = null
    for (const row of sets) {
      if (!row.done) continue
      if (timed) items.push({ ...item, minutes: row.minutes, km: row.km, reps: [], kg: 0 })
      else if (last && last.kg === row.kg) last.reps.push(row.reps)
      else {
        last = { ...item, reps: [row.reps], kg: row.kg, minutes: 0, km: 0 }
        items.push(last)
      }
    }
  }
  return items
}
export function previousSets(workouts, name) {
  const w = workouts
    .filter((w) => w.items.some((a) => a.name === name))
    .sort((a, b) => b.date.localeCompare(a.date))[0]
  if (!w) return null
  return { date: w.date, sets: w.items.filter((a) => a.name === name).flatMap((a) => block(a).sets) }
}
export function readSession(user) {
  try {
    const s = JSON.parse(localStorage.getItem('way-live-v1-' + user.id))
    if (
      !s?.id ||
      !Array.isArray(s.moves) ||
      !s.moves[s.selected]?.sets?.length ||
      user.workouts.some((w) => w.id === s.id)
    )
      return null
    return s
  } catch {
    return null
  }
}
