import { test } from 'node:test'
import assert from 'node:assert/strict'
import { entry, progression, shift } from '../client/src/game.js'
import { temperament } from '../client/src/evolution.js'
import { chapter, story, memory, signatureFor, spiritFor } from '../client/src/pal-story.js'
import { betweenBuilds } from '../client/src/build-history.js'
import { trainingFocus, buildFor } from '../client/src/physique.js'
import { reportRange } from '../client/src/report.js'
import { specialties } from '../client/src/closet.js'
import { durations, express, sampleMotion, stillTime } from '../client/src/pal-motion.js'

const date = (i) => shift('2025-03-03', i)
const log = (n, ...names) => ({ date: date(n), items: names.map((name) => entry(name)) })
const batch = (count, ...names) => Array.from({ length: count }, (_, i) => log(i, ...names))

test('The replay reconstructs credits, moods and movement discoveries without seeing future sessions', () => {
  const workouts = [
    log(19, 'Pull-ups', 'Yoga'),
    log(4, 'Run'),
    log(4, 'Run', 'Walk'),
    ...batch(8, 'Push-ups').reverse(),
    log(19, 'Push-ups'),
    ...batch(12, 'Run'),
    log(151, 'Yoga'),
  ]
  const copy = structuredClone(workouts)
  const history = story(workouts)
  assert.deepEqual(history, story([...workouts].reverse()))
  for (const d of history) {
    const past = workouts.filter((w) => w.date <= d.date)
    const p = progression({ workouts: past, purchased: [] })
    assert.equal(d.index, p.days)
    assert.deepEqual(d.attributes, p.attributes)
    assert.deepEqual(d.focus, trainingFocus(past))
    assert.deepEqual(d.mood, temperament(past))
    assert.ok(durations[d.move])
  }
  assert.equal(history[4].learned[0].key, 'box')
  assert.deepEqual(history[5].exercises, ['Push-ups', 'Run', 'Walk'])
  assert.deepEqual(history[12].attributes, [8, 12, 0])
  assert.equal(history[12].style.trait, 'Speedy')
  assert.equal(history[13].learned[0].key, 'pull')
  assert.equal(memory(history[13], 0, 'stretch').title, 'Stretch learned')
  assert.ok(history.slice(0, 13).every((d) => !d.earned.some((m) => m.key === 'pull')))
  const corrected = story(workouts.filter((w) => w.date !== date(3)))
  assert.equal(corrected[4].date, date(4))
  assert.equal(corrected[4].learned[0].key, 'box')
  assert.ok(!chapter(corrected).unlocked.some((m) => m.key === 'stride'))
  assert.deepEqual(workouts, copy)
})

test('The latest personal best respects earlier baselines, date edits and period boundaries', () => {
  const workouts = batch(5, 'Run')
  for (const [i, t] of [30, 29, 30, 27, 28].entries()) {
    workouts[i].items[0].km = 5
    workouts[i].items[0].minutes = t
  }
  const history = story(workouts)
  assert.equal(history[1].best, undefined)
  assert.equal(history[2].best.label, 'Pace')
  assert.equal(history[2].move, 'record')
  assert.equal(memory(history[2], 0).detail, 'Pace · 6:00 /km → 5:48 /km')
  assert.equal(chapter(history).latestBest.index, 4)
  assert.equal(chapter(history, { from: date(0), until: date(3) }).latestBest.index, 2)
  workouts[3].items[0].minutes = 30
  assert.equal(chapter(story(workouts)).latestBest.index, 5)
})

test('Chapters retain the opening build, count a mixed date once and isolate past report windows', () => {
  const history = story([...batch(16, 'Run'), log(8, 'Push-ups', 'Pull-ups'), log(10, 'Push-ups')])
  const prior = chapter(history, reportRange(date(15), 0, -1))
  assert.deepEqual([prior.start, prior.end, prior.days], [7, 14, 7])
  assert.deepEqual(prior.gains, [2, 7, 0])
  assert.deepEqual(prior.regions, [
    { key: 'legs', days: 7 },
    { key: 'chest', days: 2 },
    { key: 'back', days: 1 },
  ])
  assert.deepEqual(
    prior.unlocked.map((m) => m.key),
    ['pull', 'flex', 'stride'],
  )
  const empty = chapter(history, reportRange(date(48), 0, 0))
  assert.deepEqual([empty.start, empty.end, empty.days], [16, 16, 0])
  assert.deepEqual(empty.steps, [16])
  assert.deepEqual(chapter(story([])).steps, [0])
  assert.equal(chapter(history, reportRange(date(15), 0, 0)).days, 2)
  assert.equal(chapter(history, reportRange(date(15), 1, 0)).days, 16)
})

test('Even long highlight reels include the first training day, stay bounded and progress in order', () => {
  const history = story(batch(999, 'Pull-ups', 'Yoga', 'Run'))
  for (let n = 0; n < history.length; n++) {
    const { steps } = chapter(history, { from: date(0), until: date(n) })
    assert.equal(steps.length, Math.min(9, n + 1))
    assert.equal(steps[0], 0)
    if (n) assert.equal(steps[1], 1)
    assert.equal(steps.at(-1), n)
    assert.ok(steps.every((v, i) => !i || v > steps[i - 1]))
  }
  assert.equal(history[365].milestone, true)
  assert.equal(history[700].milestone, true)
  assert.equal(chapter(history).unlocked.length, 18)
  assert.deepEqual(
    history[30].earned.filter((m) => m.days === 30).map((m) => m.key),
    ['press', 'relay', 'crane'],
  )
})

test('Each specialty tracks further practice in the corresponding discipline, including the reduced motion pose', () => {
  for (const { track, key } of specialties) {
    const attrs = [0, 0, 0]
    const mood = { index: track, high: 8, days: 8 }
    const level = (n) => {
      attrs[track] = n
      return spiritFor(attrs, mood).practice[key]
    }
    assert.notEqual(signatureFor(track, 11), key)
    assert.equal(signatureFor(track, 12), key)
    assert.equal(level(12), 0)
    assert.ok(
      level(13) > 0 && level(13) < level(20) && level(20) < level(300) && level(300) < level(301),
    )
    assert.equal(level(36), 0.5)
    const pose = (n) => sampleMotion(key, stillTime(key), durations[key], 0, level(n))
    assert.notDeepEqual(pose(12), pose(36))
    assert.deepEqual(express(pose(36), spiritFor(attrs, mood), 1), pose(36))
  }
  const idle = sampleMotion('idle', 0)
  const styles = [0, 1, 2, 3, 4].map((index) =>
    spiritFor([4, 3, 1], { index, days: index === 4 ? 0 : 8, high: 6 }),
  )
  const poses = styles.map((style) => JSON.stringify(express(idle, style, 1)))
  assert.equal(new Set(poses).size, 5)
  assert.equal(poses[4], JSON.stringify(idle))
})

test('The in-place transformation follows the same build curves and leaves saved credits unchanged', () => {
  const days = story(batch(44, 'Biceps curl', 'Push-ups', 'Shoulder press'))
  const from = days[0],
    to = days.at(-1)
  const pair = { from, to }
  const frame = (d) => buildFor('auto', d.attributes, d.focus)
  assert.deepEqual(betweenBuilds(pair, 0), frame(from))
  assert.deepEqual(betweenBuilds(pair, 0.5), frame(days[22]))
  assert.deepEqual(betweenBuilds(pair, 1), frame(to))
  assert.deepEqual(from.attributes, [0, 0, 0])
  assert.deepEqual(to.attributes, [44, 0, 0])
})
