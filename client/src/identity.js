import { designOf } from './palette.js'

// Distinct movement, cadence and the pal's own line in Play & care.
export const personalities = {
  raccoon: ['brim', 'Hat trick', 'Mischievous', 'Did you see where I hid that snack?', 1.12],
  cat: ['wash', 'Paw polish', 'Unimpressed', 'One moment. There’s a spot on my paw.', 0.78],
  fox: ['strut', 'Collar check', 'Confident', 'Ready for my close-up.', 0.97],
  wolf: ['brace', 'Knuckle press', 'Disciplined', 'One good rep at a time.', 0.89],
  dog: ['pounce', 'Happy hops', 'Enthusiastic', 'You’re here! Again! Best day!', 1.36],
  shark: ['spar', 'One-two', 'Bold', 'Think you can dodge these fins?', 1.09],
  turtle: ['zen', 'Quiet moment', 'Easygoing', 'Take a breath with me.', 0.65],
  monkey: ['flipstand', 'Kick up', 'Playful', 'Looks better upside down!', 1.23],
}
export function personality(kind, gear) {
  const [key, label, trait, line, tempo] = personalities[kind] || personalities.raccoon
  const bare =
    kind === 'raccoon' &&
    gear &&
    !gear.some((id) => ['peak', 'cap', 'west', 'bucket', 'kasa', 'pitlid'].includes(designOf(id)))
  return { key, label: bare ? 'Brow tap' : label, trait, line, tempo }
}

export const runway = [
  ['ronin', 'bow', 'Palm salute'],
  ['cyber', 'scan', 'Lens scan'],
  ['racer', 'drift', 'Hairpin turn'],
  ['helios', 'launch', 'Liftoff'],
  ['agent', 'watch', 'Time check'],
  ['cable', 'drive', 'Tee off'],
  ['rocker', 'solo', 'Air guitar'],
  ['aloha', 'sway', 'Island wave'],
].map(([top, key, label]) => ({ top, key, label }))

// These collectibles depend on logged activities, never on a self-reported
// physique or inferred performance. Difficult tricks are performed by the pal.
export const skills = [
  { key: 'pull', label: 'First pull-up', goal: 1, hint: 'Pull-ups', exercises: ['Pull-ups'] },
  {
    key: 'box',
    label: 'Boxing combo',
    goal: 4,
    hint: 'Push-ups or boxing',
    exercises: ['Push-ups', 'Boxing', 'Shadowboxing'],
  },
  {
    key: 'invert',
    label: 'Handstand',
    goal: 5,
    hint: 'Yoga or plank',
    exercises: ['Yoga', 'Plank', 'Handstand'],
  },
  { key: 'muscle', label: 'Muscle-up', goal: 12, hint: 'Pull-ups', exercises: ['Pull-ups'] },
]
export const practices = (skill, item) =>
  skill.exercises.some((name) => name.toLowerCase() === item.name.toLowerCase())

export function mastery(workouts = []) {
  return skills.map((skill) => {
    const dates = new Set()
    for (const w of workouts) if (w.items.some((item) => practices(skill, item))) dates.add(w.date)
    return { ...skill, days: dates.size, earned: dates.size >= skill.goal }
  })
}
export const earnedSkills = (workouts) => mastery(workouts).filter((s) => s.earned)
