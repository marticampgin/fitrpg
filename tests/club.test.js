import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../store.mjs'
import { day, entry, monday, shift } from '../client/src/game.js'
import { relayFor, relayHint, relayReceipt, sharedFeed } from '../client/src/club.js'

function team(t) {
  const db = createStore(':memory:')
  t.after(() => db.db.close())
  const make = (name) => db.create(name, null, 'UTC')
  const state = (user) => db.state(db.get(user.id))
  const act = (user, action, options = {}) =>
    db.transaction(() =>
      db.action(db.get(user.id), { action, revision: state(user).revision, ...options }),
    )
  const a = make('owner'),
    b = make('guest'),
    x = make('other')
  const clan = act(a, 'createClan', { name: 'Wild hearts' }).clan
  const join = (user) => act(user, 'join', { code: clan.code })
  join(b)
  let n = 0
  const log = (user, changes = {}) =>
    act(user, 'log', {
      id: 'team-log-' + ++n,
      items: [entry('Squats')],
      name: 'Evening',
      date: day('UTC'),
      repeat: true,
      ...changes,
    })
  const friends = () => {
    act(a, 'request', { handle: b.handle })
    act(b, 'friend', { uid: a.id })
  }
  return { a, b, x, db, make, act, clan, state, log, join, friends }
}

test('A crest belongs to one club. Only its founder can change it, with a matching version.', (t) => {
  const { a, b, x, act, clan, state } = team(t)
  const choice = { club: clan.id, version: 0, color: 'berry', crest: 'wing' }
  const style = (u, options) => act(u, 'clubStyle', { ...choice, ...options })
  for (const u of [b, x]) assert.throws(() => style(u))
  for (const props of [
    { color: 'constructor' },
    { crest: '__proto__' },
    { club: 'other' },
    { color: ['berry'] },
    { version: 1 },
  ])
    assert.throws(() => style(a, props))
  const before = state(a)
  style(a)
  assert.throws(() => style(a))
  assert.deepEqual(state(b).clan.style, { color: 'berry', crest: 'wing' })
  assert.equal(state(b).clan.code, undefined)
  assert.deepEqual(state(a).progress, before.progress)
  assert.equal(style(a, { version: 1, crest: 'peak' }).clan.style.crest, 'peak')
})

test('Activity and reactions use explicit sharing. Private fields, fan identities and private logs stay off the feed', (t) => {
  const { a, b, x, act, state, log } = team(t)
  log(a, { name: 'Private secret', effort: 8, note: 'Secret note' })
  assert.deepEqual(sharedFeed(state(b)), [])
  assert.equal(state(b).clan.current, 1)
  const id = 'shared-team'
  const post = {
    id,
    shared: true,
    name: 'Team training',
    items: [entry('Run')],
    minutes: 12,
    date: day('UTC'),
    effort: 9,
    note: 'Secret note',
  }
  log(a, post)
  const cheer = (user, on = true) => act(user, 'flame', { uid: a.id, id, on })
  assert.throws(() => cheer(a))
  assert.throws(() => cheer(x))
  assert.throws(() => cheer(b, 'yes'))
  assert.throws(() => act(b, 'flame', { uid: a.id, id: 'team-log-1', on: true }))
  assert.equal(sharedFeed(cheer(b))[0].session.lit, true)
  assert.equal(sharedFeed(cheer(b))[0].session.flames, 1)
  assert.equal(state(a).shared[0].flames, 1)
  assert.equal(state(a).shared[0].lit, false)
  assert.equal(state(a).workouts[0].note, post.note)
  assert.equal(state(a).flames, undefined)
  const exposed = JSON.stringify(state(b))
  assert.ok(!exposed.includes('Secret note') && !exposed.includes('Private secret'))
  assert.deepEqual(Object.keys(sharedFeed(state(b))[0].session).sort(), [
    'date',
    'flames',
    'id',
    'items',
    'lit',
    'minutes',
    'name',
  ])
  assert.equal(sharedFeed(cheer(b, false))[0].session.flames, 0)
  cheer(b)
  act(a, 'edit', { ...post, shared: false })
  assert.deepEqual(sharedFeed(state(b)), [])
  assert.throws(() => cheer(b))
  act(a, 'edit', post)
  assert.equal(sharedFeed(state(b))[0].session.flames, 0)
  cheer(b)
  act(a, 'delete', { id })
  assert.throws(() => cheer(b))
  assert.deepEqual(sharedFeed(state(a)), [])
})

test('A reaction only survives while a mutual friend or club relationship remains', (t) => {
  const { a, b, act, state, log, join, friends } = team(t)
  const id = 'shared-session'
  log(a, { id, shared: true })
  const cheer = () => act(b, 'flame', { uid: a.id, id, on: true })
  cheer()
  act(b, 'leave')
  assert.throws(cheer)
  assert.equal(state(a).shared[0].flames, 0)
  join(b)
  friends()
  cheer()
  act(a, 'removeFriend', { uid: b.id })
  assert.equal(state(a).shared[0].flames, 1)
  friends()
  act(b, 'leave')
  assert.equal(state(a).shared[0].flames, 1)
  act(a, 'removeFriend', { uid: b.id })
  assert.equal(state(a).shared[0].flames, 0)
  assert.throws(cheer)
})

test('Relay credit uses member days, preserves ten-step rewards and undoes deleted steps', (t) => {
  const { a, b, log, join, state, make, act } = team(t)
  const before = state(a)
  const once = log(a)
  assert.equal(relayReceipt(before, once, once.workouts[0].id).count, 1)
  const twice = log(a)
  assert.equal(relayReceipt(once, twice, twice.workouts[0].id), null)
  assert.equal(relayFor(twice).days, 1)
  assert.equal(relayFor(twice).trained, true)
  log(b)
  const crew = Array.from({ length: 8 }, (_, i) => make('pal' + i))
  crew.forEach((v, i) => {
    join(v)
    log(v)
    const relay = relayFor(state(a))
    assert.equal(relay.count, i + 3)
    assert.equal(relay.current.key, i < 3 ? 'crowdwave' : i < 7 ? 'stepout' : 'record')
    if (i === 2) assert.ok(relayHint(relay).startsWith('1 more day'))
  })
  const win = state(a)
  assert.equal(win.progress.coins, once.progress.coins + 50)
  assert.equal(win.progress.totalXP, once.progress.totalXP + 100)
  assert.equal(win.clan.wins, 1)
  assert.equal(relayFor(win).tier, 1)
  assert.equal(log(a).progress.totalXP, win.progress.totalXP)
  act(crew[7], 'delete', { id: state(crew[7]).workouts[0].id })
  assert.equal(relayFor(state(a)).count, 9)
  assert.equal(state(a).progress.totalXP, once.progress.totalXP)
})

test('Last week’s moves stay available after Monday while the relay and daily credit reset', () => {
  const today = '2027-01-04',
    previous = monday(shift(today, -1))
  const mock = {
    today,
    workouts: [
      { clan: 'p', date: previous },
      { clan: null, date: today },
    ],
    clan: { id: 'p', current: 0, total: 29, weeks: { [previous]: 7 } },
  }
  const r = relayFor(mock)
  assert.equal(r.best.key, 'stepout')
  assert.equal(r.current.key, 'hello')
  assert.equal(r.days, 0)
  assert.equal(r.tier, 3)
  assert.equal(r.until, '2027-01-10')
  assert.equal(r.next.days, 3)
})

test('Demo reactions and club designs stay in the individual demo', (t) => {
  const { db, state, act } = team(t)
  const a = db.create('demo-test1', null, 'UTC', true),
    b = db.create('demo-test2', null, 'UTC', true)
  const { session, player } = sharedFeed(state(a))[0]
  act(a, 'flame', { uid: player.id, id: session.id, on: true })
  assert.equal(sharedFeed(state(a))[0].session.lit, true)
  assert.equal(sharedFeed(state(b))[0].session.lit, false)
})
