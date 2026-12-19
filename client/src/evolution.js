import { shift, trackOf, tracks } from './game.js'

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

const voices = [
  {
    name: 'Steadfast',
    pose: 'forge',
    pet: 'happy',
    line: 'One more log for the fire.',
    reply: 'I’ll count the reps!',
    habit: 'I’ve been stacking firewood between sets.',
  },
  {
    name: 'Restless',
    pose: 'scout',
    pet: 'soar',
    line: 'Race you to the ridge?',
    reply: 'I’ll scout ahead!',
    habit: 'Afterward I drew a new trail on our map.',
  },
  {
    name: 'Serene',
    pose: 'settle',
    pet: 'sleep',
    line: 'Breathe with me.',
    reply: 'Watch my tree pose!',
    habit: 'I can balance on the old stump now.',
  },
  {
    name: 'Versatile',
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
  const high = Math.max(...scores)
  const index = !high ? 4 : scores.filter((n) => n === high).length > 1 ? 3 : leading(scores)
  return { ...voices[index], index, high, days: dates.length, last: dates.at(-1) }
}

function detail(a) {
  if (a.km) return a.km + ' km'
  if (a.minutes) return a.minutes + ' min'
  const reps = a.reps.reduce((n, r) => n + r, 0)
  if (reps) return reps + (reps === 1 ? ' rep' : ' reps') + (a.kg ? ' at ' + a.kg + ' kg' : '')
  return ''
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
  const mark = detail(a)
  const memory = a.name + (mark ? ' · ' + mark : '')
  const ago = v.last === u.today ? 'Today' : v.last === shift(u.today, -1) ? 'Yesterday' : v.last
  const back = v.last < shift(u.today, -6)
  const hard = last.effort >= 8
  const line = back ? 'I kept the fire lit.' : hard ? 'A quiet night by the fire?' : v.line
  const story = back
    ? name + ' saved your spot by the fire. I still remember our last outing.'
    : hard
      ? 'That felt tough. ' + name + ' and I found a quiet spot by the water.'
      : count === 1
        ? 'Our first time with ' + a.name + '! ' + name + ' was watching every move.'
        : count + ' days with ' + a.name + ' already. ' + v.habit
  return { ...v, story, memory, ago, greeting: line, lastWorkout: last }
}
