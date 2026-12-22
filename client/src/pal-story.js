import { moves, tricks, lines, gates, evolvingMoves, signatures } from './closet.js'
import { tracks, shift } from './game.js'
import { recordTrail } from './report.js'
import { focusRegions } from './physique.js'
import { buildHistory } from './build-history.js'

const traits = [
  ['Strong', 'Stands tall and holds a proud chin', 'Let me show you what we built.'],
  ['Speedy', 'Leans forward and perks up at movement', 'Race you to the next bend!'],
  ['Chill', 'Sways gently and settles into a stretch', 'I’ve been working on my balance.'],
  ['All-rounder', 'Switches between power, speed and balance', 'I like it when we mix things up.'],
  ['Curious', 'Looks around for a first adventure', 'Teach me a move with our first workout!'],
]

// The long-term stance survives rest and brief changes of routine.
// Mixed disciplines within 10% of the leading total share the spotlight.
export function specialization(attributes) {
  const high = Math.max(...attributes)
  if (high < 12) return null
  const primary = attributes.filter((n) => n >= high * 0.9).length > 1 ? 3 : attributes.indexOf(high)
  const [title, detail] = [
    ['Powerhouse', 'Turned shoulders and lifted chin'],
    ['Pacesetter', 'Forward lean and alert ears'],
    ['Freestyler', 'Loose shoulders and a long tail sweep'],
    ['Versatile', 'A mix of all three stances'],
  ][primary]
  return { primary, title, detail, amount: 0.35 + (0.65 * (high - 12)) / (high + 32) }
}

export function spiritFor(attributes, mood) {
  const [trait, stance, quote] = traits[mood.index]
  const lead = mood.index
  const confidence = mood.days ? ((mood.high + 1) / (mood.days + 1)) * (0.4 + (0.6 * mood.days) / 8) : 0
  const tempo = 1 + [0.02, 0.22, -0.17, 0.08, 0][lead] * confidence
  const practice = {}
  for (const { track, days, key } of evolvingMoves) {
    const extra = Math.max(0, attributes[track] - days)
    practice[key] = extra / (extra + 24)
  }
  return {
    specialization: specialization(attributes),
    lead,
    confidence,
    tempo,
    practice,
    trait,
    stance,
    quote,
  }
}

// A training day is a calendar date with at least one workout, irrespective
// of the number of exercises or disciplines trained that day.
export const isMilestone = (n) =>
  [1, 7, 30, 50, 100, 180, 365].includes(n) || (n > 100 && n % 100 === 0)

export function signatureFor(track, days) {
  if (track >= 3 || !days) return 'hello'
  const advanced = evolvingMoves.findLast((m) => m.track === track && days >= m.days)
  if (advanced) return advanced.key
  if (days >= 3) return signatures[track].key
  return tricks[track]
}

function events(day) {
  const earned = [...day.learned]
  for (const track of day.trained) {
    const n = day.attributes[track]
    if (n === 1) earned.push({ key: tricks[track], label: lines[track][0] })
    for (const move of moves) if (move.track === track && move.days === n) earned.push(move)
    const gate = gates.indexOf(n)
    if (gate > 0) earned.push({ label: lines[track][gate] })
  }
  return earned
}

// Derive every moment from the log on this device. A corrected date, a
// deleted workout or a backfill also corrects the order of discoveries.
export function story(workouts) {
  const history = buildHistory(workouts)
  // Use the report's baselines, rounding and lower-is-better pace rule.
  // Keep only the first personal best for the caption, never a workout object.
  const bests = new Map()
  if (workouts.length > 1) {
    const range = { from: history[1].date, until: shift(history.at(-1).date, 1) }
    for (const { w, name, records } of recordTrail(workouts, range)) {
      if (!bests.has(w.date)) bests.set(w.date, { name, ...records[0] })
    }
  }
  return history.map((day, index) => {
    const best = bests.get(day.date)
    const earned = events(day)
    const track = day.trained.includes(day.mood.index) ? day.mood.index : day.trained[0]
    const gesture = earned.find((e) => e.key)
    const style = spiritFor(day.attributes, day.mood)
    const milestone = isMilestone(index)
    const move =
      gesture?.key ||
      (index === 0
        ? 'hello'
        : milestone || best
          ? 'record'
          : signatureFor(track, day.attributes[track]))
    return { ...day, index, earned, style, milestone, move, best }
  })
}

// Keep the opening and closing poses. Select a meaningful date in each
// interval, even when a long history contains hundreds of milestones.
function highlights(history, start, end) {
  const limit = 9
  if (end - start < limit) return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  const score = (d) =>
    d.learned.length * 10 +
    Number(d.milestone) * 6 +
    Number(!!d.best) * 3 +
    d.earned.filter((e) => e.key).length * 4 +
    d.earned.length
  const steps = [start, start + 1]
  const n = limit - 3
  const remaining = end - start - 2
  for (let i = 0; i < n; i++) {
    const left = start + 2 + Math.floor((i * remaining) / n)
    const right = start + 1 + Math.floor(((i + 1) * remaining) / n)
    let winner = Math.floor((left + right) / 2)
    for (let n = left; n <= right; n++) if (score(history[n]) > score(history[winner])) winner = n
    steps.push(winner)
  }
  return [...steps, end]
}

export function chapter(history, range) {
  const start = range ? history.findLastIndex((d) => !d.date || d.date < range.from) : 0
  const end = range ? history.findLastIndex((d) => !d.date || d.date < range.until) : history.length - 1
  const begin = history[start],
    last = history[end]
  const days = end - start
  const gains = tracks.map((_, i) => last.attributes[i] - begin.attributes[i])
  const regions = focusRegions
    .map((key) => ({ key, days: last.focus[key] - begin.focus[key] }))
    .filter((r) => r.days)
    .sort((a, b) => b.days - a.days)
  const moments = history.slice(start + 1, end + 1)
  const unlocked = moments.flatMap((d) =>
    d.earned.filter((e) => e.key).map((e) => ({ ...e, index: d.index })),
  )
  const latestBest = moments.findLast((d) => d.best)
  return {
    start,
    end,
    days,
    gains,
    regions,
    unlocked,
    latestBest,
    steps: highlights(history, start, end),
  }
}

export function memory(day, start, gesture) {
  if (day.index === start)
    return {
      title: start ? 'Opening build' : 'Before training',
      detail: start
        ? 'Your build going into this period.'
        : 'The very beginning of your training story.',
    }
  if (day.best && (gesture || day.move) === 'record') {
    const { name, label, old, value } = day.best
    return { title: name + ' record', detail: label + ' · ' + old + ' → ' + value }
  }
  const move = (gesture && day.earned.find((e) => e.key === gesture)) || day.earned.find((e) => e.key)
  const title = move
    ? move.label + ' learned'
    : day.milestone
      ? day.index + ' training days'
      : day.earned[0]
        ? day.earned[0].label + ' unlocked'
        : day.exercises.slice(0, 2).join(' + ')
  const detail =
    day.earned.length || day.milestone
      ? day.exercises.slice(0, 2).join(' + ') +
        (day.exercises.length > 2 ? ' + ' + (day.exercises.length - 2) + ' more' : '')
      : day.trained.map((i) => tracks[i] + ' +1').join(' · ')
  return { title, detail }
}
