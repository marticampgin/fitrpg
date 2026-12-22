import { monday, shift } from './game.js'

export const crests = {
  bolt: 'Bolt',
  comet: 'Comet',
  crown: 'Crown',
  peak: 'Summit',
  wing: 'Wing',
  heart: 'Heart',
}
export const clubColors = {
  citrus: ['Citrus', '#bbff50', '#ff9031', '#351c3d'],
  lagoon: ['Lagoon', '#58f3e4', '#4ca2ff', '#152349'],
  berry: ['Berry', '#ffdf69', '#ff6e94', '#611948'],
  violet: ['Violet', '#e9c2ff', '#a078ff', '#321d60'],
  chalk: ['Chalk', '#fff3d4', '#cdb78b', '#1d1b28'],
}
export const originalClub = { crest: 'bolt', color: 'citrus' }
export const relayMoves = [
  { days: 0, key: 'hello', title: 'Crew greeting', reward: 'Meet your crew' },
  { days: 3, key: 'crowdwave', title: 'Stadium wave', reward: 'Wave together' },
  { days: 6, key: 'stepout', title: 'Step out', reward: 'Unlock the crew move' },
  { days: 10, key: 'record', title: 'Victory jump', reward: '50 coins + 100 XP per contributor' },
]
export const upgrades = [
  { days: 0, title: 'Rooftop track' },
  { days: 3, title: 'Club pennants' },
  { days: 12, title: 'City lights' },
  { days: 25, title: 'Golden laurels' },
  { days: 50, title: 'Sky beams' },
  { days: 100, title: 'Star shower' },
]

export function relayFor(user) {
  const { clan, today, workouts } = user
  if (!clan) return null
  const week = monday(today)
  const dates = new Set(
    workouts.filter((w) => w.clan === clan.id && monday(w.date) === week).map((w) => w.date),
  )
  const count = clan.current
  const record = Object.values(clan.weeks).reduce((a, b) => Math.max(a, b), 0)
  const moveFor = (n) => relayMoves.findLast((move) => n >= move.days)
  const next = relayMoves.find((m) => m.days > count)
  const tier = upgrades.findLastIndex((level) => clan.total >= level.days)
  return {
    week,
    until: shift(week, 6),
    count,
    days: dates.size,
    trained: dates.has(today),
    current: moveFor(count),
    best: moveFor(record),
    record,
    next,
    tier,
  }
}

// Keep this separate from individual XP. The first log for a club date
// earns a relay step, even if an earlier workout preceded membership.
export function relayReceipt(before, after, id) {
  if (!before.clan || before.clan.id !== after.clan?.id) return null
  const saved = after.workouts.find((w) => w.id === id)
  if (
    !saved ||
    saved.clan !== after.clan.id ||
    monday(saved.date) !== monday(after.today) ||
    before.workouts.some((w) => w.clan === saved.clan && w.date === saved.date)
  )
    return null
  return relayFor(after)
}

export function sharedFeed(user) {
  const posts = []
  for (const player of [user, ...user.contacts]) {
    for (const session of player.shared) posts.push({ player, session })
  }
  return posts.sort((a, b) => b.session.date.localeCompare(a.session.date))
}

export function relayHint(relay) {
  if (!relay.next)
    return relay.days ? 'Relay won · Your bonus is included' : 'Relay won · Log a day to contribute'
  const n = relay.next.days - relay.count
  return (
    n +
    ' more ' +
    (n === 1 ? 'day' : 'days') +
    ' to ' +
    { 3: 'start the stadium wave', 6: 'unlock the crew move', 10: 'earn the team bonus' }[
      relay.next.days
    ]
  )
}
