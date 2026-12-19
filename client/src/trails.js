import { trackOf } from './game.js'

export const crossings = [1, 3, 7]
export const trails = [
  {
    name: 'Emberwatch',
    gift: 'Maple leaves',
    intro: 'The beacon across the ravine has gone dark. Can a tiny dragon carry a spark that far?',
    first:
      'A warm coal rolls out of the ashes. “I can carry it,” says @. “But what if the wind blows it out?”',
    forks: [
      [
        'Cross the bridge',
        'Halfway across, the bridge starts to swing. @ wraps both wings around the coal. You take the next steps together.',
        'The beacon catches. Far below, the bridge glows like a golden thread. @ brings back a handful of maple leaves.',
      ],
      [
        'Climb the ridge',
        'The climb winds through a grove of red maples. @ tucks the coal inside a little clay pot found beneath a tree.',
        'Light spills across the ridge. @ fills the empty pot with red maple leaves to scatter around camp.',
      ],
    ],
  },
  {
    name: 'Skyfalls',
    gift: 'Sky crystals',
    intro:
      'A windmill floats above the falls. Its sails have stopped, and a rain cloud is stuck underneath.',
    first:
      'Mist beads on your boots. @ squints at the blades. “If I can get up there, I bet I could give them a push.”',
    forks: [
      [
        'Ride the spray',
        'A gust of spray lifts @ up the waterfall. One brave loop and a tug on a rope set the first sail turning.',
        'The cloud drifts free. A shower of tiny ice crystals sparkles over camp. @ tries to catch one on the tip of a horn.',
      ],
      [
        'Follow the birds',
        'Swifts circle the island. @ joins the flock and together they whip up a breeze strong enough to turn the sails.',
        'The swifts bring you a gift from the cloud. @ blows a flurry of bright sky crystals over your tent.',
      ],
    ],
  },
  {
    name: 'Moonwell',
    gift: 'Cherry petals',
    intro: 'A ring of sleeping stars stands by a silver lake. A whisper in the reeds asks for a song.',
    first:
      'You find a tiny silver bell in the shallows. “The stars are listening,” whispers @. “What should we play?”',
    forks: [
      [
        'Ring the bell',
        'One clear note ripples across the water. @ taps the bell with a claw and a second star lights up.',
        'The ring shines with a hundred notes. @ brings back a cherry branch that sheds petals whenever the bell rings.',
      ],
      [
        'Hum a lullaby',
        'You hum the first few notes. @ adds a low trill and the lake reflects a trail of violet lights.',
        'The stars hum your tune back to you. Cherry blossoms drift from the portal, following @ all the way home.',
      ],
    ],
  },
]

export function trailState(u, progress) {
  const routes = trails.map((_, i) => {
    const saved = u.routes?.[i]
    const available = crossings.filter((n) => progress.attributes[i] >= n).length
    const step = Math.min(available, saved?.step || 0)
    return { step, available, fork: step >= 2 ? saved.fork : null }
  })
  const vista = routes[u.vista]?.step === crossings.length ? u.vista : null
  return { routes, vista, lastTrail: routes[u.lastTrail]?.step ? u.lastTrail : null }
}

export function travelLog(workouts, track) {
  const days = new Map()
  for (const w of workouts) {
    const item = w.items.find((a) => trackOf(a) === track)
    if (item && !days.has(w.date)) days.set(w.date, { date: w.date, exercise: item.name })
  }
  const list = [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
  return crossings.map((n) => list[n - 1])
}

export function storyAt(track, step, fork, name) {
  const trail = trails[track]
  const line = step === 0 ? trail.intro : step === 1 ? trail.first : trail.forks[fork][step - 1]
  return line.replaceAll('@', () => name)
}
export const nextTrail = (u) => {
  const active = u.routes[u.lastTrail]
  if (active && active.step < crossings.length) return u.lastTrail
  const ready = u.routes.findIndex((r) => r.step < r.available)
  if (ready >= 0) return ready
  return u.lastTrail ?? u.routes.findIndex((r) => r.step < crossings.length)
}

export function campExchange(u, vibe, beat) {
  const choices = [
    [
      ['Hear that creak?', 'The bridge held!'],
      ['Keep the pot?', 'For our next coal.'],
    ],
    [
      ['Mist on my nose!', 'Worth the climb.'],
      ['The swifts are back!', 'One more loop?'],
    ],
    [
      ['Ring it again?', 'Just one note.'],
      ['Sing our song?', 'You start this time.'],
    ],
  ]
  const recent =
    u.vista ??
    (u.routes[u.lastTrail]?.fork != null ? u.lastTrail : u.routes.findIndex((r) => r.fork != null))
  const lines = [
    [
      ['I counted every rep!', 'Even the wobbly one?'],
      ['Race to the ridge?', 'No flying this time.'],
      ['Can I stretch too?', 'Wings out wide.'],
      ['Which trail next?', 'Your turn to choose.'],
      ['Is that our tent?', 'Home sweet home.'],
    ][vibe.index],
    ['Room by the fire?', 'Always.'],
    ['See that star?', 'Make a wish.'],
  ]
  if (recent >= 0) lines.unshift(choices[recent][u.routes[recent].fork])
  else if (u.workouts.length && vibe.last === u.today) lines.unshift(['We did it!', 'Together.'])
  return lines[beat % lines.length]
}
