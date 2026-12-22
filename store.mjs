import { roomIds, roomIn, badges, cheers } from './client/src/places.js'
import { appearance, formFor, rankFor, paths } from './client/src/evolution.js'
import {
  builds,
  buildFor,
  palProfile,
  learned,
  goods,
  good,
  owned,
  compatible,
  cost,
  species,
  snacks,
} from './client/src/closet.js'
import { crests as clubCrests, clubColors } from './client/src/club.js'
import { validFeatures } from './client/src/features.js'
import { signature, scenes } from './client/src/techniques.js'
import { trailState, crossings } from './client/src/trails.js'
import { companion, scales, canWear } from './client/src/bond.js'
import { DatabaseSync } from 'node:sqlite'
import { randomUUID, randomBytes } from 'node:crypto'
import {
  day,
  monday,
  shift,
  clanStats,
  progression,
  entry,
  templates,
  item,
  categories,
  groups,
  exercise,
  duration,
} from './client/src/game.js'
export function assert(ok, message = 'Invalid request', status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}
const string = (v, n = 60) => {
  assert(typeof v === 'string' && v.trim() && v.trim().length <= n, 'Check the name or text length.')
  return v.trim()
}
const num = (x, max = 1000000) => {
  assert(Number.isFinite(x) && x >= 0 && x <= max, 'Check your measurements.')
  return x
}
const choose = (v, options) => {
  assert(options.includes(v), 'Choose a valid option.')
  return v
}
export function validCrest(value) {
  return (
    Array.isArray(value) &&
    value.length === 9 &&
    value.every((row) => typeof row === 'string' && /^[01]{9}$/.test(row))
  )
}
export function cleanItems(items, partial = false) {
  assert(Array.isArray(items) && items.length && items.length <= 60, 'Add at least one exercise.')
  return items.map((a) => {
    let known = exercise(a.name)
    const { name, category, type, primary, secondary } = known || a
    assert(
      Array.isArray(a.reps) &&
        a.reps.length <= 60 &&
        a.reps.every((n) => Number.isInteger(n) && (partial ? n >= 0 : n > 0) && n < 1000000),
      'Enter reps for each set.',
    )
    const reps = ['weight', 'reps'].includes(type) ? a.reps : []
    assert(
      partial ||
        (type === 'time'
          ? a.minutes > 0
          : type === 'distance'
            ? a.km > 0 || a.minutes > 0
            : reps.length),
      'Fill in the exercise measurements.',
    )
    return {
      name: string(name),
      category: choose(category, categories),
      type: choose(type, ['time', 'reps', 'weight', 'distance']),
      primary: choose(primary, groups),
      secondary: choose(secondary || '', [...groups, '']),
      reps,
      kg: num(a.kg),
      km: num(a.km),
      minutes: num(a.minutes, 1440),
    }
  })
}
function makeUser(handle, zone, demo = false) {
  const u = {
    id: randomUUID(),
    handle,
    name: handle,
    zone,
    demo,
    avatar: 'hero',
    hair: 'natural',
    skin: 0,
    status: 'Hidden',
    goal: 4,
    title: 'Wanderer',
    clan: null,
    joined: null,
    workouts: [],
    routines: templates,
    friends: [],
    inbox: [],
    gear: {},
    purchased: [],
    dyes: {},
    crests: {},
    revision: 0,
  }
  if (demo) {
    u.name = 'Kael'
    u.clan = 'demo-' + u.id
    let today = day(zone),
      first = monday(today)
    let dates = [0, 2, 4].map((n) => shift(first, n)).filter((d) => d <= today)
    for (let i = 1; dates.length < 54; i++)
      for (let n of i <= 8 ? [0, 1, 3, 5] : [0, 2, 4])
        if (dates.length < 54) dates.push(shift(first, n - i * 7))
    u.workouts = dates.map((date, i) => {
      let name = [
          'Push-ups',
          'Run',
          'Yoga',
          'Deadlift',
          'Cycling',
          'Pull-ups',
          'Walk',
          'Stretching',
          'Squats',
        ][i % 9],
        a = entry(name, 2)
      if (a.type === 'distance') a.km = +(3 + (54 - i) / 15).toFixed(1)
      if (a.type === 'weight') a.kg = 60 - i / 2
      if (a.reps.length) a.reps = [12, 10, 8].map((n) => n + Math.floor((54 - i) / 10))
      else a.minutes = [36, 56, 43, 38, 27, 48, 34, 25, 61, 30, 44][i % 11]
      return {
        id: randomUUID(),
        date,
        name,
        effort: [6, 7, 3, 4, 8, 6, 5, 3][i % 8],
        items: [a],
        minutes: a.minutes || [36, 50, 45, 38, 42, 48, 34, 25, 61, 30, 44][i % 11],
        clan: u.clan,
        shared: false,
        owner: u.id,
      }
    })
  }
  return u
}
// Reactions belong to shared sessions. Identity lists stay inside the
// account record and are deliberately absent from the returned log.
function sharedSession(owner, viewer, { id, name, date, minutes, items }) {
  const fans = Object.hasOwn(owner.flames || {}, id) ? owner.flames[id] : []
  return { id, name, date, minutes, items, flames: fans.length, lit: fans.includes(viewer.id) }
}
function guidePost(user, index, today) {
  const [name, minutes, changes] = [
    ['Run', 28, { km: 5, minutes: 28 }],
    ['Push-ups', 18, { reps: [12, 12, 10] }],
    ['Yoga', 30, { minutes: 30 }],
  ][index]
  const id = 'demo-run-' + index
  const lit = !!user.guideCheers?.includes(id)
  return {
    id,
    name,
    minutes,
    date: shift(today, -index),
    items: [{ ...entry(name), ...changes }],
    flames: [2, 1, 1][index] + Number(lit),
    lit,
  }
}
function forgetFlame(member, id) {
  if (!member.flames) return
  for (const [key, fans] of Object.entries(member.flames)) {
    member.flames[key] = fans.filter((person) => person !== id)
    if (!member.flames[key].length) delete member.flames[key]
  }
}

// Each player has seven local dates beginning when both have agreed.
// Only capped counts leave the server. No workout IDs or peer dates are sent.
function duo(u, v) {
  const starts = u.duos?.[v.id]
  if (!starts || !v.duos?.[u.id]) return null
  const days = (user, from) =>
    Math.min(
      3,
      new Set(user.workouts.filter((w) => w.date >= from && w.date < shift(from, 7)).map((w) => w.date))
        .size,
    )
  const mine = days(u, starts.mine),
    theirs = days(v, starts.theirs)
  const complete = mine === 3 && theirs === 3
  const until = shift(starts.mine, 6)
  return {
    mine,
    theirs,
    until,
    complete,
    expired: day(u.zone) > until && day(v.zone) > shift(starts.theirs, 6),
  }
}

function notice(u, from, type, text = '', extra = {}) {
  u.inbox = [
    { id: randomUUID(), from: from.id, name: from.name, type, text, time: Date.now(), ...extra },
    ...u.inbox,
  ].slice(0, 100)
}
export function createStore(path) {
  const db = new DatabaseSync(path)
  db.exec(
    'PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,handle TEXT UNIQUE COLLATE NOCASE,secret TEXT,body TEXT);CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY,uid TEXT,expires INTEGER);CREATE TABLE IF NOT EXISTS clans(id TEXT PRIMARY KEY,code TEXT UNIQUE,body TEXT); CREATE TABLE IF NOT EXISTS submissions(uid TEXT,id TEXT,PRIMARY KEY(uid,id));',
  )
  const one = (sql, ...args) => db.prepare(sql).get(...args)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const get = (id) => JSON.parse(one('SELECT body FROM users WHERE id=?', id)?.body || 'null')
  const clan = (id) =>
    id ? JSON.parse(one('SELECT body FROM clans WHERE id=?', id)?.body || 'null') : null
  const setClan = (c) => run('UPDATE clans SET body=? WHERE id=?', JSON.stringify(c), c.id)
  const save = (u) => run('UPDATE users SET body=? WHERE id=?', JSON.stringify(u), u.id)
  function create(handle, secret, zone, demo = false) {
    try {
      day(zone)
    } catch {
      assert(false, 'Unknown time zone.')
    }
    let u = makeUser(handle, zone, demo)
    assert(!one('SELECT id FROM users WHERE handle=?', handle), 'That username is taken.', 409)
    run('INSERT INTO users VALUES(?,?,?,?)', u.id, handle, secret, JSON.stringify(u))
    if (demo)
      run(
        'INSERT INTO clans VALUES(?,?,?)',
        u.clan,
        u.id,
        JSON.stringify({
          name: 'Pinewatch',
          id: u.clan,
          owner: u.id,
          members: [u.id],
          messages: [],
          code: u.id,
        }),
      )
    return u
  }
  function state(u) {
    const today = day(u.zone),
      c = clan(u.clan)
    let peers = {},
      stats = {}
    function loadClan(id) {
      if (!id || stats[id]) return
      const group = clan(id)
      if (!group) return
      let entries = group.members.flatMap((uid) => {
        const member = uid === u.id ? u : get(uid)
        peers[uid] = member
        return member.workouts.filter((w) => w.clan === id)
      })
      if (u.demo) for (let i = 0; i < 4; i++) entries.push({ owner: 'guide' + i, date: today })
      stats[id] = clanStats(entries, today)
    }
    loadClan(u.clan)
    for (let id of u.friends) peers[id] ??= get(id)
    for (let w of u.workouts) loadClan(w.clan)
    let progress = progression(u, stats)
    function profile(member) {
      let { id, name, avatar, gear, hair, skin, status, handle, title, dyes, crests } = member
      let p = progression(member, stats)
      const look = appearance(p, member.look)
      const self = member.id === u.id
      const friend = !self && u.friends.includes(id) && member.friends.includes(u.id)
      const home = member.pal?.home || roomIn(member.pal?.gear) || 'den'
      const medals = badges(p, member.duoWon ? 1 : 0)
      const pal = palProfile(member, p)
      const visiting = friend && member.pal?.openRoom
      if (!self && !visiting && roomIn(pal.gear))
        pal.gear = pal.gear.map((id) => (roomIds.includes(id) ? 'loft' : id))
      return {
        ...(self
          ? { home, medals, openRoom: !!member.pal?.openRoom }
          : friend
            ? {
                duo: duo(u, member),
                invited: member.inbox.some((n) => n.from === u.id && n.type === 'challenge'),
                ...(visiting ? { home, medals: medals.filter((m) => m.earned).map((m) => m.key) } : {}),
              }
            : {}),
        id,
        name,
        avatar,
        hair,
        skin,
        status,
        handle,
        dyes,
        crests,
        look,
        perk: p.perks.includes(member.perk) ? member.perk : null,
        title: p.titles.includes(title) ? title : 'Wanderer',
        gear: Object.fromEntries(Object.entries(gear).filter(([, id]) => p.owned.includes(id))),
        level: p.level,
        titles: p.titles,
        focus: look.rank ? paths[look.track] : p.focus,
        pal,
        shared: member.workouts
          .filter((w) => w.shared)
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, 10)
          .map((w) => sharedSession(member, u, w)),
      }
    }
    const { workouts, routines, inbox, goal, friends, revision, zone, demo } = u
    let contacts = [...new Set([...(c?.members || []), ...friends])]
      .filter((id) => id !== u.id)
      .map((id) => profile(peers[id]))
    if (u.demo)
      contacts.push(
        ...['Lysa', 'Borin', 'Elen'].map((name, i) => ({
          name,
          id: 'guide' + i,
          home: ['garden', 'roof', 'station'][i],
          medals: ['first', 'power', 'road', 'spring'].slice(0, 2 + i),
          pal: {
            kind: ['fox', 'wolf', 'monkey'][i],
            body: buildFor(
              'auto',
              [
                [9, 66, 21],
                [114, 14, 24],
                [9, 39, 92],
              ][i],
            ),
            finish: 'lowpoly',
            name: ['Lily', 'Fin', 'Boo'][i],
            gear: [
              ['beach', 'gilet_oat', 'loose', 'gum', 'bubbles'],
              ['court', 'jersey_night', 'wide_night', 'phones', 'sneaks', 'sunrays'],
              ['snow', 'track', 'phones', 'sneaks', 'glitter', 'dusk'],
            ][i],
          },
          handle: 'guide',
          avatar: i === 1 ? 'hero' : 'scout',
          hair: ['natural', 'copper', 'black'][i],
          gear: { cape: ['violet', 'crimson', null][i] },
          level: 8 + i,
          shared: [guidePost(u, i, today)],
          titles: ['Trailblazer'],
          title: 'Trailblazer',
          status: 'Guide',
        })),
      )
    return {
      ...profile(u),
      build: u.pal?.build || 'auto',
      closet: u.pal?.closet || [],
      faces: u.pal?.faces || {},
      keepsakes: u.keepsakes || [],
      outfits: u.pal?.outfits || [null, null, null],
      snacks: snacks(u, progress),
      dragon: companion(u, progress),
      ...trailState(u, progress),
      scene: u.scene || 'auto',
      signature: signature(u, progress),
      autoMove: u.signature == null || !progress.attributes[u.signature],
      contacts,
      progress,
      workouts,
      routines,
      inbox,
      goal,
      friends,
      revision,
      zone,
      demo,
      today,
      clan: c ? { ...c, code: c.owner === u.id ? c.code : undefined, ...stats[c.id] } : null,
    }
  }
  function action(u, b) {
    const s = state(u),
      c = clan(u.clan)
    const social = () => assert(!u.demo, 'Create an account to connect with other players.')
    const target = () => {
      social()
      let v = get(b.uid)
      assert(v && !v.demo && v.id !== u.id, 'Player unavailable.')
      return v
    }
    const owner = () => {
      social()
      assert(c && c.owner === u.id, 'Only the clan founder can do this.', 403)
    }
    const current = () =>
      assert(
        b.revision === u.revision,
        'This page changed on another device. Refresh before editing.',
        409,
      )
    switch (b.action) {
      case 'log':
      case 'edit': {
        let id = string(b.id)
        assert(/^[a-z0-9-]{8,60}$/i.test(id))
        const old = u.workouts.find((w) => w.id === id)
        if (b.action === 'log') {
          if (one('SELECT id FROM submissions WHERE uid=? AND id=?', u.id, id)) return s
          run('INSERT INTO submissions VALUES(?,?)', u.id, id)
          assert(!old)
        } else {
          current()
          assert(old, 'Workout no longer exists.')
        }
        const items = cleanItems(b.items),
          date = string(b.date)
        assert(
          /^\d{4}-\d\d-\d\d$/.test(date) &&
            date >= '1900-01-01' &&
            date <= s.today &&
            Number.isFinite(Date.parse(date)) &&
            shift(date, 0) === date,
          'Choose a valid date up to today.',
        )
        assert(
          !u.workouts.some(
            (w) => w.id !== id && w.date === date && JSON.stringify(w.items) === JSON.stringify(items),
          ) || b.repeat === true,
          'This workout is already in your history for that day.',
          422,
        )
        const w = {
          id,
          owner: u.id,
          items,
          date,
          name: string(b.name),
          minutes: num(b.minutes || duration(items), 1440),
          shared: b.shared === true,
          effort: choose(b.effort === undefined ? (old?.effort ?? null) : b.effort, [
            null,
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10,
          ]),
          note: b.note === undefined ? old?.note || '' : b.note === '' ? '' : string(b.note, 300),
          clan: old ? old.clan : u.clan && (!u.joined || date >= u.joined) ? u.clan : null,
        }
        if (old && u.joined && date < u.joined) w.clan = null
        if (!w.shared && u.flames) delete u.flames[id]
        u.workouts = [w, ...u.workouts.filter((w) => w.id !== id)]
        break
      }
      case 'room': {
        current()
        const home = choose(b.home, roomIds)
        assert(typeof b.openRoom === 'boolean', 'Choose who can visit.')
        const gear = [home, ...(u.pal?.gear || s.pal.gear).filter((id) => good(id)?.slot !== 'place')]
        u.pal = { ...u.pal, gear, home, openRoom: b.openRoom, finish: s.pal.finish }
        break
      }
      case 'style': {
        current()
        const { gear, kind, name, save } = b
        assert(
          Array.isArray(gear) && gear.length <= goods.length && compatible(gear),
          'Check the items in your outfit.',
        )
        const price = cost(gear, s.closet)
        assert(price === b.price && price <= s.progress.coins, 'Check the price and your balance.')
        const closet = [...new Set([...s.closet, ...gear.filter((id) => good(id).price)])]
        assert(
          gear.every((id) => owned(good(id), closet, s.progress.attributes)),
          'Train more days to use this item.',
        )
        const faces = { ...s.faces }
        if (b.faces !== undefined) {
          assert(
            b.faces && typeof b.faces === 'object' && !Array.isArray(b.faces),
            'Check your pal’s appearance.',
          )
          for (const [id, choice] of Object.entries(b.faces)) {
            assert(Object.hasOwn(species, id) && validFeatures(choice), 'Check your pal’s appearance.')
            faces[id] = choice
          }
        }
        const outfits = [...s.outfits]
        if (save != null) outfits[choose(save, [0, 1, 2])] = gear
        u.pal = {
          ...u.pal,
          faces,
          build: choose(b.build ?? 'auto', Object.keys(builds)),
          // An unavailable favorite is hidden from the profile until earned again.
          // An unrelated wardrobe edit should preserve that private preference.
          idle:
            b.idle == null
              ? (u.pal?.idle ?? 'auto')
              : choose(b.idle, ['auto', ...learned(s.progress.attributes, u.workouts)]),
          finish: choose(b.finish ?? s.pal.finish, ['lowpoly', 'pixel', 'ink']),
          closet,
          outfits,
          name: string(name, 14),
          kind: choose(kind, Object.keys(species)),
          ...(roomIn(gear) ? { home: roomIn(gear) } : {}),
          gear,
        }
        break
      }
      case 'snack': {
        current()
        const treats = u.pal?.treats || []
        const date = Object.keys(s.progress.xpByDay).find((d) => !treats.includes(d))
        assert(date, 'Each training day earns a snack.')
        u.pal = { ...u.pal, treats: [...treats, date] }
        break
      }
      case 'look': {
        if (b.follow === true) delete u.look
        else {
          const track = choose(b.track, [0, 1, 2])
          const rank = choose(b.rank, [0, 1, 2, 3, 4])
          assert(rank <= rankFor(s.progress.attributes[track]), 'Train more days to wear this look.')
          u.look = { track, rank }
        }
        break
      }
      case 'travel': {
        current()
        const track = choose(b.track, [0, 1, 2])
        const { step, available, fork } = s.routes[track]
        assert(
          b.step === step + 1 && step < available,
          'Unlock the next crossing by training this trait.',
        )
        u.routes ??= {}
        u.routes[track] = { step: b.step, fork: step === 1 ? choose(b.fork, [0, 1]) : fork }
        u.lastTrail = track
        break
      }
      case 'vista': {
        const track = choose(b.track, [null, 0, 1, 2])
        assert(
          track === null || s.routes[track].step === crossings.length,
          'Finish this adventure first.',
        )
        u.vista = track
        break
      }
      case 'camp':
        u.scene = choose(b.scene, Object.keys(scenes))
        assert(
          b.signature === null ||
            ([0, 1, 2].includes(b.signature) && s.progress.attributes[b.signature] > 0),
          'Train this trait to equip its move.',
        )
        u.signature = b.signature
        break
      case 'companion': {
        const color = scales.find((t) => t.hue === b.hue)
        assert(color && canWear(s.progress, color), 'This scale color is still locked.')
        const form = b.form === undefined ? (u.dragon?.form ?? null) : choose(b.form, [null, 0, 1, 2])
        assert(form === null || form <= formFor(s.progress.days), 'This form is still locked.')
        u.dragon = { name: string(b.name, 16), hue: b.hue, form }
        if (b.follow === true) delete u.gear.pet
        break
      }
      case 'keepsake': {
        current()
        assert(
          u.workouts.some((w) => w.id === b.id) && typeof b.keep === 'boolean',
          'Choose a workout from your history.',
        )
        const saved = new Set(u.keepsakes || [])
        if (b.keep) saved.add(b.id)
        else saved.delete(b.id)
        u.keepsakes = [...saved]
        break
      }
      case 'favorite':
        assert(
          b.id === null || u.workouts.some((w) => w.id === b.id),
          'Choose a workout from your history.',
        )
        u.favorite = b.id
        break
      case 'delete':
        current()
        if (u.favorite === b.id) u.favorite = null
        if (u.flames) delete u.flames[b.id]
        if (u.keepsakes) u.keepsakes = u.keepsakes.filter((id) => id !== b.id)
        u.workouts = u.workouts.filter((w) => w.id !== b.id)
        break
      case 'routine': {
        const name = string(b.name)
        u.routines = [
          { name, items: cleanItems(b.items) },
          ...u.routines.filter((x) => x.name !== name),
        ].slice(0, 100)
        break
      }
      case 'removeRoutine':
        u.routines = u.routines.filter((x) => x.name !== b.name)
        break
      case 'profile': {
        u.name = string(b.name, 16)
        u.avatar = choose(b.avatar, ['hero', 'scout'])
        u.hair = choose(b.hair, ['natural', 'black', 'gold', 'copper', 'silver'])
        u.skin = choose(b.skin, [0, 1, 2, 3])
        u.status = choose(b.status, ['Hidden', 'Available', 'Training', 'Resting'])
        u.title = choose(b.title, s.progress.titles)
        break
      }
      case 'goal':
        u.goal = choose(b.goal, [1, 2, 3, 4, 5, 6, 7])
        break
      case 'buy': {
        const it = item(b.key)
        assert(
          it?.price && !s.progress.owned.includes(b.key) && s.progress.coins >= it.price,
          'Check your balance and backpack.',
        )
        u.purchased.push(it.id)
        break
      }
      case 'perk':
        u.perk = choose(b.key, [null, ...s.progress.perks])
        break
      case 'equip': {
        assert(s.progress.owned.includes(b.key), 'Unlock this item first.', 403)
        const slot = item(b.key).slot
        if (b.on) u.gear[slot] = b.key
        else delete u.gear[slot]
        break
      }
      case 'dye':
        assert(s.progress.owned.includes(b.key) && ['cape', 'armor'].includes(item(b.key).slot))
        u.dyes[b.key] = num(b.hue, 360)
        u.crests ??= {}
        if (b.crest) {
          assert(validCrest(b.crest), 'Check the embroidery.')
          u.crests[b.key] = b.crest
        } else delete u.crests[b.key]
        break
      case 'request': {
        social()
        let v = get(one('SELECT id FROM users WHERE handle=?', string(b.handle))?.id || '')
        assert(
          v && !v.demo && v.id !== u.id && !u.friends.includes(v.id),
          'Check that username against your friends.',
        )
        assert(!v.inbox.some((n) => n.type === 'friend' && n.from === u.id), 'Request already sent.')
        notice(v, u, 'friend')
        save(v)
        break
      }
      case 'friend': {
        const v = target()
        assert(u.inbox.some((n) => n.type === 'friend' && n.from === v.id))
        if (!u.friends.includes(v.id)) {
          u.friends.push(v.id)
          v.friends.push(u.id)
        }
        u.inbox = u.inbox.filter((n) => n.from !== v.id || n.type !== 'friend')
        v.inbox = v.inbox.filter((n) => n.from !== u.id || n.type !== 'friend')
        notice(v, u, 'accepted')
        save(v)
        break
      }
      case 'cheer':
      case 'challenge':
      case 'pair': {
        const v = target()
        assert(
          u.friends.includes(v.id) && v.friends.includes(u.id),
          'Add each other as friends first.',
          403,
        )
        if (b.action === 'cheer') {
          const key = choose(b.move, Object.keys(cheers))
          assert(
            !v.inbox.some((n) => n.from === u.id && n.type === 'cheer' && Date.now() - n.time < 60000),
            'Just sent a cheer. Try again in a minute.',
          )
          notice(v, u, 'cheer', cheers[key], { move: key })
        } else {
          const previous = duo(u, v)
          assert(!previous || previous.expired, 'You already have a duo challenge together.')
          if (b.action === 'challenge') {
            assert(
              !v.inbox.some((n) => n.type === 'challenge' && n.from === u.id),
              'Your invitation is pending.',
            )
            assert(
              !u.inbox.some((n) => n.type === 'challenge' && n.from === v.id),
              'Accept their invitation under Notifications.',
            )
            notice(v, u, 'challenge')
          } else {
            assert(
              u.inbox.some((n) => n.from === v.id && n.type === 'challenge'),
              'Invitation unavailable.',
            )
            const me = day(u.zone),
              them = day(v.zone)
            ;(u.duos ??= {})[v.id] = { mine: me, theirs: them }
            ;(v.duos ??= {})[u.id] = { mine: them, theirs: me }
            u.inbox = u.inbox.filter((n) => n.from !== v.id || n.type !== 'challenge')
            notice(v, u, 'paired')
          }
        }
        save(v)
        break
      }
      case 'flame': {
        current()
        assert(typeof b.on === 'boolean' && typeof b.id === 'string', 'Choose a shared workout.')
        const contact = s.contacts.find((v) => v.id === b.uid)
        assert(
          contact?.shared.some((w) => w.id === b.id),
          'This activity is no longer available.',
          403,
        )
        if (u.demo) {
          const lit = new Set(u.guideCheers)
          if (b.on) lit.add(b.id)
          else lit.delete(b.id)
          u.guideCheers = [...lit]
          break
        }
        const v = target()
        assert(
          (v.friends.includes(u.id) && u.friends.includes(v.id)) ||
            (c && c.members.includes(v.id) && v.clan === c.id),
          'Connect first.',
          403,
        )
        const fans = new Set(Object.hasOwn(v.flames || {}, b.id) ? v.flames[b.id] : [])
        if (b.on) fans.add(u.id)
        else fans.delete(u.id)
        v.flames ??= {}
        if (fans.size) v.flames[b.id] = [...fans]
        else delete v.flames[b.id]
        save(v)
        break
      }
      case 'removeFriend': {
        const v = target()
        u.friends = u.friends.filter((id) => id !== v.id)
        v.friends = v.friends.filter((id) => id !== u.id)
        for (const [member, other] of [
          [u, v],
          [v, u],
        ]) {
          if (!c?.members.includes(v.id)) forgetFlame(member, other.id)
          if (member.duos) delete member.duos[other.id]
          member.inbox = member.inbox.filter(
            (n) => n.from !== other.id || !['challenge', 'paired', 'cheer'].includes(n.type),
          )
        }
        save(v)
        break
      }
      case 'train':
      case 'invite': {
        const v = target()
        assert(u.friends.includes(v.id) || c?.members.includes(v.id), 'Connect first.', 403)
        if (b.action === 'invite') owner()
        assert(
          !v.inbox.some((n) => n.from === u.id && n.type === b.action && Date.now() - n.time < 60000),
          'Just sent. Try again in a minute.',
        )
        notice(
          v,
          u,
          b.action,
          b.action === 'invite' ? c.name : '',
          b.action === 'invite' ? { code: c.code } : {},
        )
        save(v)
        break
      }
      case 'dismiss':
        u.inbox = u.inbox.filter((n) => n.id !== b.id)
        break
      case 'createClan':
      case 'join': {
        social()
        assert(!c, 'Leave your current clan first.')
        if (b.action === 'createClan') {
          const id = randomUUID(),
            code = randomBytes(6).toString('hex')
          run(
            'INSERT INTO clans VALUES(?,?,?)',
            id,
            code,
            JSON.stringify({
              id,
              code,
              name: string(b.name, 28),
              owner: u.id,
              members: [u.id],
              messages: [],
            }),
          )
          u.clan = id
        } else {
          let g = clan(one('SELECT id FROM clans WHERE code=?', string(b.code).toLowerCase())?.id)
          assert(g && !g.id.startsWith('demo-') && g.members.length < 50, 'Check your invitation code.')
          g.members.push(u.id)
          setClan(g)
          u.clan = g.id
        }
        u.joined = s.today
        break
      }
      case 'clubStyle':
        current()
        assert(c && c.id === b.club, 'Check your current club.')
        if (!u.demo) owner()
        assert(
          typeof b.crest === 'string' &&
            Object.hasOwn(clubCrests, b.crest) &&
            typeof b.color === 'string' &&
            Object.hasOwn(clubColors, b.color),
          'Choose a club badge and color.',
        )
        assert(
          (c.styleVersion || 0) === b.version,
          'The club look changed. Refresh before editing.',
          409,
        )
        c.style = { crest: b.crest, color: b.color }
        c.styleVersion = (c.styleVersion || 0) + 1
        setClan(c)
        break
      case 'rename':
        owner()
        c.name = string(b.name, 28)
        setClan(c)
        break
      case 'leave':
        social()
        assert(c)
        assert(
          c.owner !== u.id || c.members.length === 1,
          'The founder must stay while others are members.',
        )
        c.members = c.members.filter((id) => id !== u.id)
        for (const id of c.members) {
          if (u.friends.includes(id)) continue
          forgetFlame(u, id)
          const peer = get(id)
          if (peer.flames) {
            forgetFlame(peer, u.id)
            save(peer)
          }
        }
        if (!c.members.length) run('DELETE FROM clans WHERE id=?', c.id)
        else setClan(c)
        u.clan = null
        u.joined = null
        break
      case 'chat':
        social()
        assert(c)
        c.messages.unshift({
          name: u.name,
          text: string(b.text, 500),
          time: Date.now(),
          items: b.items ? cleanItems(b.items) : undefined,
        })
        c.messages = c.messages.slice(0, 80)
        setClan(c)
        break
      default:
        assert(false)
    }
    if (['log', 'edit'].includes(b.action) && u.duos) {
      for (const id of Object.keys(u.duos)) {
        if (!u.friends.includes(id)) continue
        const v = get(id)
        if (duo(u, v)?.complete) {
          u.duoWon = true
          if (!v.duoWon) {
            v.duoWon = true
            save(v)
          }
        }
      }
    }
    u.revision++
    save(u)
    return state(u)
  }
  function transaction(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      let result = fn()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  return { get, one, run, create, state, action, transaction, db }
}
