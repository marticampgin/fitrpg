import { performance, stamp, shortTime } from './analytics.js'
import { entry, shift, trackOf, tracks } from './game.js'

export const paths = ['Vanguard', 'Pathfinder', 'Winddancer']
export const thresholds = [1, 5, 15, 30]
export const prizes = [
  ['Ruby clasp', 'Flameguard', 'Phoenix wings', 'Solar wings'],
  ['Sky clasp', 'Galeguard', 'Falcon wings', 'Storm wings'],
  ['Lotus clasp', 'Dawnguard', 'Petal wings', 'Moon wings'],
]
export const forms = [
  { name: 'Hatchling', days: 0, image: 'drake' },
  { name: 'Fledgling', days: 10, image: 'young' },
  { name: 'Guardian', days: 30, image: 'guardian' },
]
export const rankFor = (days) => thresholds.filter((t) => days >= t).length
export const formFor = (days) => forms.findLastIndex((f) => days >= f.days)
export const leading = (attrs) => attrs.indexOf(Math.max(...attrs))

// A preference can only limit earned equipment. Re-evaluate on every read so
// editing old training never leaves an unearned form visible to another player.
export function appearance(p, choice) {
  const follow = !choice || (!p.attributes[choice.track] && choice.rank !== 0)
  const track = follow ? leading(p.attributes) : choice.track
  const earned = rankFor(p.attributes[track])
  return { track, rank: follow ? earned : Math.min(choice.rank, earned), follow }
}

export const trained = (workouts, date, track) =>
  workouts.some((w) => w.date === date && w.items.some((a) => trackOf(a) === track))

// Offer recent work first. Copy a single exercise so the user can confirm or
// adjust the values before the set counts, without importing unrelated sets.
export function suggestions(workouts, track) {
  const choices = new Map()
  for (const w of [...workouts].sort((a, b) => b.date.localeCompare(a.date))) {
    for (const item of w.items)
      if (trackOf(item) === track && !choices.has(item.name)) {
        const items = w.items.filter((a) => a.name === item.name && trackOf(a) === track)
        if (items.reduce((n, a) => n + Math.max(1, a.reps.length), 0) <= 60)
          choices.set(item.name, { name: item.name, items, date: w.date })
        if (choices.size === 3) return [...choices.values()]
      }
  }
  for (const name of [
    ['Push-ups', 'Squats', 'Plank'],
    ['Walk', 'Run', 'Cycling'],
    ['Yoga', 'Stretching', 'Hip stretch'],
  ][track]) {
    if (!choices.has(name)) choices.set(name, { name, items: [entry(name)] })
  }
  return [...choices.values()].slice(0, 3)
}

const voices = [
  {
    name: 'Steadfast',
    trick: 'Ember toss',
    chant: 'Catch this spark!',
    pose: 'forge',
    pet: 'happy',
    line: 'One more log for the fire.',
    reply: 'I’ll count the reps!',
    habit: 'I’ve been stacking firewood between sets.',
  },
  {
    name: 'Adventurous',
    trick: 'Tailwind',
    chant: 'Catch me if you can!',
    pose: 'scout',
    pet: 'soar',
    line: 'Race you to the ridge?',
    reply: 'I’ll scout ahead!',
    habit: 'Afterward I drew a new trail on our map.',
  },
  {
    name: 'Serene',
    trick: 'Petal float',
    chant: 'Light as a leaf…',
    pose: 'settle',
    pet: 'sleep',
    line: 'Breathe with me.',
    reply: 'Watch my tree pose!',
    habit: 'I can balance on the old stump now.',
  },
  {
    name: 'Versatile',
    trick: 'Starlight',
    chant: 'A bit of everything!',
    pose: 'greet',
    pet: 'happy',
    line: 'Let’s try a new trail.',
    reply: 'What’s next?',
    habit: 'A little of everything suits us.',
  },
  {
    name: 'Curious',
    pose: 'greet',
    pet: 'idle',
    line: 'Where shall we start?',
    reply: 'Where shall we go?',
    habit: 'Our story starts with a single workout.',
  },
]
export function temperament(workouts) {
  // A short memory lets a veteran change habits without losing old milestones.
  const dates = [...new Set(workouts.map((w) => w.date))].sort().slice(-8)
  const byTrack = tracks.map(() => new Set())
  for (const w of workouts)
    if (dates.includes(w.date)) for (const a of w.items) byTrack[trackOf(a)].add(w.date)
  const scores = byTrack.map((d) => d.size)
  return recentTemperament(scores, dates.length, dates.at(-1))
}

export function recentTemperament(scores, days, last) {
  const high = Math.max(...scores)
  const index = !high ? 4 : scores.filter((n) => n === high).length > 1 ? 3 : leading(scores)
  return { ...voices[index], index, high, days, last }
}

function moment(w, a = w.items[0]) {
  const rows = w.items.filter((m) => m.name === a.name)
  const total = (key) => rows.reduce((n, r) => n + r[key], 0)
  const reps = rows.flatMap((m) => m.reps).reduce((n, r) => n + r, 0)
  const mark = total('km')
    ? Number(total('km').toFixed(2)) + ' km'
    : reps
      ? reps + (reps === 1 ? ' rep' : ' reps')
      : total('minutes')
        ? shortTime(total('minutes'))
        : ''
  return a.name + (mark ? ' · ' + mark : '')
}

// Each entry points at the session behind the line. Never turn a private
// journal note into a line of speech or guess at a workout's location.
export function stories(u, v) {
  if (!v.days) return [{ story: v.story, pose: 'idle' }]
  const list = [...u.workouts].sort((a, b) => b.date.localeCompare(a.date))
  const first = list.at(-1),
    pin = list.find((w) => w.id === u.dragon.favorite)
  const tales = [{ story: v.story, memory: v.memory, date: v.last, when: v.ago, pose: v.pet }]
  function add(w, story, pose, exercise) {
    tales.push({
      date: w.date,
      when: stamp(w.date, { dateStyle: 'medium' }),
      memory: moment(w, exercise),
      story,
      pose,
    })
  }
  if (pin)
    add(
      pin,
      'You picked “' + pin.name + '” for us to remember. ' + u.dragon.name + ' still guards that page.',
      'happy',
    )
  const seen = new Set()
  for (const a of list.flatMap((w) => w.items)) {
    if (seen.has(a.name)) continue
    seen.add(a.name)
    const metric = performance(list, a.name).find(
      (m) =>
        m.points.length >= 2 &&
        m.points[0].date !== m.best.date &&
        m.format(m.points[0].value) !== m.format(m.best.value),
    )
    if (metric) {
      const start = metric.format(metric.points[0].value)
      const best = metric.format(metric.best.value)
      const mark =
        metric.key === 'best'
          ? 'best set'
          : metric.key === 'pace'
            ? 'fastest pace'
            : metric.label.toLowerCase()
      const story =
        metric.key === 'time'
          ? 'We started with ' +
            start +
            ' of ' +
            a.name +
            '. Our longest session so far lasted ' +
            best +
            '.'
          : a.name + ' is in my journal. Our ' + mark + ' went from ' + start + ' to ' + best + '.'
      add(metric.best.w, story, 'soar', a)
      break
    }
    if (seen.size === 8) break
  }
  const names = new Set(list.flatMap((w) => w.items.map((a) => a.name)))
  if (names.size > 1)
    add(
      v.lastWorkout,
      'We’ve tried ' + names.size + ' different exercises together. ' + v.habit,
      'happy',
    )
  if (first.id !== pin?.id)
    add(
      first,
      'The day we first logged ' +
        first.name +
        ' was the day ' +
        u.dragon.name +
        ' took flight. I still remember that little wobble.',
      'soar',
    )
  if (tales.length === 1)
    add(first, 'I keep coming back to this page. It was our first training day together.', 'happy')
  return tales
}

export function fireside(u) {
  const v = temperament(u.workouts)
  const name = u.dragon.name
  if (!v.days)
    return {
      ...v,
      story: 'I wonder what ' + name + ' will do when we log our first workout.',
      greeting: 'Good to see you.',
    }
  const last = u.workouts.find((w) => w.date === v.last)
  const a = last.items[0]
  const count = new Set(
    u.workouts.filter((w) => w.items.some((m) => m.name === a.name)).map((w) => w.date),
  ).size
  const memory = moment(last)
  const ago = v.last === u.today ? 'Today' : v.last === shift(u.today, -1) ? 'Yesterday' : v.last
  const back = v.last < shift(u.today, -6)
  const hard = last.effort >= 8
  const line = back
    ? 'I kept the fire lit.'
    : hard
      ? 'A quiet night by the fire?'
      : v.last === u.today
        ? 'We did it, ' + name + '!'
        : v.line
  const first = {
    __proto__: null,
    Walk: 'walk',
    Run: 'run',
    Swim: 'swim',
    Cycling: 'ride',
    Yoga: 'yoga session',
  }[a.name]
  const story = back
    ? name + ' saved your spot by the fire. I still remember our last outing.'
    : hard
      ? 'That felt tough. ' + name + ' and I found a quiet spot by the water.'
      : count === 1
        ? (first ? 'Our first ' + first + ' together! ' : 'Our first session of ' + a.name + '! ') +
          name +
          ' was watching every move.'
        : count +
          ' days of ' +
          (first ? a.name.toLowerCase() : a.name) +
          ' already. ' +
          [
            name + ' has started counting along with us.',
            name + ' always wants to go a little farther.',
            name + ' curls up beside me every time.',
          ][trackOf(a)]
  return { ...v, story, memory, ago, greeting: line, lastWorkout: last }
}
