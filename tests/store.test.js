import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createStore, cleanItems, validCrest } from '../store.mjs'
import { entry, parseWorkout, shift, monday, day } from '../client/src/game.js'
const store = createStore(':memory:')
const make = (name) => store.create(name, null, 'UTC')
const act = (user, b) => store.transaction(() => store.action(store.get(user.id), b))
const log = (id, date = day()) => ({
  action: 'log',
  name: 'Session',
  date,
  items: [entry('Push-ups')],
  id: 'workout-' + id,
})
test('voice example', () => {
  let items = parseWorkout(
    'Four sets of pull-ups: 20, 15, 12 and 10 repetitions. Three sets of dips with 20 repetitions each, followed by a three-kilometer easy run.',
  )
  assert.deepEqual(
    items.map((i) => i.reps),
    [[20, 15, 12, 10], [20, 20, 20], []],
  )
  assert.equal(items[2].km, 3)
})
test('retry, edit, delete, same-day cap and retained purchase accounting', () => {
  const u = make('river')
  let a = act(u, log(1))
  assert.equal(a.progress.level, 2)
  assert.equal(act(u, log(1)).workouts.length, 1)
  assert.throws(() => act(u, log(2)))
  assert.equal(
    act(u, { ...log(1), action: 'edit', items: [entry('Run')], revision: 1 }).progress.totalXP,
    140,
  )
  assert.throws(() => act(u, { ...log(1), action: 'edit', revision: 1 }))
  assert.equal(act(u, log(2)).progress.coins, 20)
  assert.throws(() => act(u, { action: 'buy', key: 'crimson' }))
  for (let i = 1; i <= 4; i++) a = act(u, log(2 + i, shift(day(), -i)))
  assert.ok(a.progress.earned.includes('wisp'))
  a = act(u, { action: 'buy', key: 'crimson' })
  assert.throws(() => act(u, { action: 'buy', key: 'crimson' }))
  a = act(u, { action: 'equip', key: 'crimson', on: true })
  const before = a.progress.coins
  a = act(u, { action: 'delete', revision: a.revision, id: 'workout-6' })
  assert.equal(a.gear.cape, 'crimson')
  assert.ok(!a.progress.earned.includes('wisp'))
  assert.equal(act(u, log(6, shift(day(), -4))).workouts.length, 5)
  assert.equal(act(u, log(7, shift(day(), -4))).progress.coins, before)
})
test('consent, private clan and cooperative contributions', () => {
  const a = make('oak'),
    b = make('pine'),
    c = make('elm')
  assert.throws(() => act(b, { action: 'friend', uid: a.id }))
  act(a, { action: 'request', handle: 'pine' })
  act(b, { action: 'friend', uid: a.id })
  let clan = act(a, { action: 'createClan', name: 'Grove' }).clan
  assert.throws(() => act(c, { action: 'join', code: 'wrong' }))
  act(b, { action: 'join', code: clan.code })
  assert.throws(() => act(b, { action: 'rename', name: 'Bad' }))
  assert.throws(() => act(c, { action: 'chat', text: 'Hi' }))
  act(a, log(1))
  let data = act(b, log(2))
  assert.equal(data.clan.current, 2)
  assert.equal(data.contacts[0].shared.length, 0)
  act(a, { ...log(3), items: [entry('Run')], shared: true, effort: 8, note: 'For my eyes only' })
  data = store.state(store.get(b.id))
  assert.equal(data.contacts[0].shared.length, 1)
  assert.ok(!('effort' in data.contacts[0].shared[0]))
  assert.ok(!('note' in data.contacts[0].shared[0]))
  assert.equal(store.state(store.get(a.id)).workouts[0].note, 'For my eyes only')
  assert.equal(data.clan.current, 2)
  assert.equal(data.clan.code, undefined)
  for (let i = 0; i < 8; i++) {
    const member = make('clan' + i)
    act(member, { action: 'join', code: clan.code })
    act(member, log(1))
  }
  data = store.state(store.get(b.id))
  assert.equal(data.progress.totalXP, 240)
  assert.ok(data.progress.owned.includes('crown'))
  assert.equal(store.state(store.get(c.id)).contacts.length, 0)
})
test('Monday and local midnight', () => {
  assert.equal(monday('2026-01-04'), '2025-12-29')
  assert.equal(day('America/Los_Angeles', new Date('2026-01-01T04:00Z')), '2025-12-31')
})
test('mixed clauses keep weights, durations, distances and reps separate', () => {
  const [run, dips] = parseWorkout('Ran 3 km in 20 minutes, then did 10 dips')
  assert.deepEqual([run.km, run.minutes, dips.km, dips.minutes], [3, 20, 0, 0])
  assert.deepEqual(dips.reps, [10])
  const [press, jog] = parseWorkout('3×8 bench press at 60 kg and a 5km run')
  assert.deepEqual(press.reps, [8, 8, 8])
  assert.equal(press.kg, 60)
  assert.equal(jog.km, 5)
  const list = parseWorkout('20 pushups, 12 squats and 5 pullups, 30 seconds plank')
  assert.deepEqual(
    list.map((i) => i.reps),
    [[20], [12], [5], []],
  )
  assert.equal(list.at(-1).minutes, 0.5)
  const [pull, push, runAfter] = parseWorkout('5 pull ups + 20 pushups + 3km run')
  assert.deepEqual([pull.reps, push.reps, runAfter.km], [[5], [20], 3])
  assert.deepEqual(parseWorkout('5 pull ups + 3')[0].reps, [5, 3])
})
test('persistent gear, idempotency keys and seasonal titles survive reopening SQLite', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'waybound-test-'))
  const file = join(dir, 'unit.sqlite')
  let local = createStore(file)
  t.after(() => {
    local.db.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const { id } = local.create('poppy', null, 'UTC')
  const apply = (body) => local.transaction(() => local.action(local.get(id), body))
  let result
  for (let n = 0; n < 12; n++) result = apply(log(n, shift('2025-01-01', n)))
  assert.ok(result.progress.titles.includes('Frostwalker'))
  const before = result.progress.coins
  apply({ action: 'buy', key: 'crimson' })
  apply({ action: 'equip', key: 'crimson', on: true })
  const crest = Array(9).fill('001010100')
  apply({ action: 'dye', key: 'crimson', hue: 52, crest })
  local.db.close()
  local = createStore(file)
  result = apply(log(1, '2025-01-02'))
  assert.equal(result.workouts.length, 12)
  assert.equal(result.gear.cape, 'crimson')
  assert.equal(result.dyes.crimson, 52)
  assert.deepEqual(result.crests.crimson, crest)
  assert.equal(result.progress.coins, before - 60)
})
test('untrusted interpretation stays within the exercise and cosmetic schema', () => {
  const draft = cleanItems([{ ...entry('Push-ups'), xp: 4000, coins: 900, primary: 'Legs' }], true)
  assert.deepEqual(draft, [entry('Push-ups')])
  assert.throws(() => cleanItems([{ ...entry('Run'), km: -1 }], true))
  assert.equal(validCrest(['ABC']), false)
  assert.equal(validCrest(Array(9).fill('011101110')), true)
})
test('a companion grows with training, keeps its name and loses ineligible colors after edits', () => {
  const u = make('riverdrake')
  assert.throws(() => act(u, { action: 'companion', name: 'Fern', hue: 193 }))
  assert.throws(() => act(u, { ...log(90), effort: 11 }))
  assert.throws(() => act(u, { ...log(90), note: 'a'.repeat(301) }))
  for (let i = 0; i < 3; i++) act(u, log(i, shift(day(), -i)))
  let s = act(u, { action: 'companion', name: 'Fern', hue: 193 })
  assert.equal(s.dragon.name, 'Fern')
  assert.equal(s.dragon.hue, 193)
  assert.equal(s.dragon.tier, 1)
  assert.throws(() => act(u, { action: 'favorite', id: 'unknown' }))
  s = act(u, { action: 'favorite', id: 'workout-0' })
  assert.equal(s.dragon.favorite, 'workout-0')
  s = act(u, { action: 'delete', id: 'workout-0', revision: s.revision })
  assert.equal(s.dragon.favorite, null)
  assert.equal(s.dragon.hue, 0)
  assert.equal(s.dragon.name, 'Fern')
})
test('signature entitlement is based on live training data', () => {
  const u = make('nightfall')
  assert.throws(() => act(u, { action: 'camp', scene: 'moon', signature: 0 }))
  act(u, log(1))
  assert.throws(() => act(u, { action: 'camp', scene: 'morning', signature: 1 }))
  assert.throws(() => act(u, { action: 'camp', scene: 'elsewhere', signature: 0 }))
  const s = act(u, { action: 'camp', scene: 'moon', signature: 0 })
  assert.equal(s.scene, 'moon')
  assert.equal(s.signature, 0)
  const later = act(u, { action: 'delete', id: 'workout-1', revision: s.revision })
  assert.equal(later.scene, 'moon')
  assert.equal(later.signature, null)
})
