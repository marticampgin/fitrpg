import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildHistory, previewBody } from '../client/src/build-history.js'
import { forecasts, forecast } from '../client/src/forecast.js'
import { catalog, entry, progression, shift } from '../client/src/game.js'
import {
  bodyChannels,
  buildFor,
  focusFor,
  focusRegions,
  projectFocus,
  trainingFocus,
} from '../client/src/physique.js'

test('Regional credits follow distinct local dates through backfills, edits and deletion', () => {
  assert.ok(catalog.every((item) => focusRegions.includes(focusFor(item))))
  const workouts = [
    { date: '2026-03-19', items: [entry('Squats'), entry('Run')] },
    { date: '2021-08-02', items: [entry('Shoulder press'), entry('Push-ups')] },
    { date: '2021-08-02', items: [entry('Bench press'), entry('Lunges')] },
    { date: '2026-03-19', items: [entry('Deadlift'), entry('Swim'), entry('Yoga')] },
  ]
  const focus = trainingFocus(workouts)
  assert.deepEqual(focus, { arms: 0, shoulders: 1, chest: 1, back: 1, core: 1, legs: 2 })
  const today = '2026-12-01'
  function verify() {
    const history = buildHistory(workouts)
    for (const { date, focus, attributes } of history) {
      const log = workouts.filter((w) => w.date <= date)
      assert.deepEqual(focus, trainingFocus(log))
      assert.deepEqual(attributes, progression({ today, workouts: log, purchased: [] }).attributes)
    }
    return history
  }
  const before = verify()
  assert.deepEqual(
    before.map((x) => x.date),
    [null, '2021-08-02', '2026-03-19'],
  )
  workouts[2].items = [entry('Dips'), entry('Biceps curl')]
  workouts.pop()
  const after = verify().at(-1)
  assert.deepEqual(after.focus, { arms: 1, shoulders: 1, chest: 1, back: 0, core: 0, legs: 1 })
  assert.deepEqual(before.at(-1).focus, focus)
})

test('Every exercise preview agrees with replay and leaves the original look and log alone', () => {
  const today = '2026-01-03'
  const workouts = [{ date: today, items: [entry('Run')] }]
  const progress = progression({ today, workouts, purchased: [] })
  const focus = trainingFocus(workouts)
  const pal = { body: buildFor('auto', progress.attributes, focus), gear: ['loft', 'runner'] }
  const profile = { today, workouts, pal, progress, build: 'auto' }
  for (const [track, names] of forecasts.entries()) {
    for (const name of names) {
      const preview = forecast(profile, track, 90, false, name)
      const days = Array.from({ length: 90 }, (_, i) => ({
        date: shift(today, i + 1),
        items: [entry(name)],
      }))
      const actual = buildHistory([...workouts, ...days]).at(-1)
      assert.deepEqual(preview.focus, actual.focus, name)
      assert.deepEqual(preview.pal, previewBody(pal, actual.attributes, false, actual.focus), name)
      assert.equal(preview.focus[focusFor(entry(name))], focus[focusFor(entry(name))] + 90)
    }
  }
  assert.deepEqual(trainingFocus(workouts), focus)
  assert.deepEqual(pal.body, buildFor('auto', [0, 1, 0], focus))
})

test('Auto contours keep developing for years and manual presets ignore focus', () => {
  const empty = trainingFocus()
  assert.deepEqual(buildFor('auto', [0, 0, 0], empty), buildFor('auto'))
  assert.deepEqual(buildFor('auto', [1, 2, 3], empty), buildFor('auto', [1, 2, 3]))
  assert.equal(projectFocus(empty, entry('Run'), 0), empty)
  let previous = empty
  for (const days of [1, 7, 30, 365, 3650, 10000, 10001]) {
    const focus = Object.fromEntries(focusRegions.map((k) => [k, days]))
    const attributes = [days, days, days]
    const body = buildFor('auto', attributes, focus)
    const channels = bodyChannels(body)
    for (const region of focusRegions) {
      assert.ok(channels[region] > previous[region] && channels[region] < 1)
      assert.ok(body.contour[region] > 0 && body.contour[region] < 1)
    }
    // The shared profile contains style weights, never the source exercises or counts.
    assert.deepEqual(Object.keys(body.contour), focusRegions)
    for (const preset of ['slim', 'agile', 'power', 'balanced'])
      assert.deepEqual(buildFor(preset, attributes, focus), buildFor(preset))
    previous = channels
  }
})
