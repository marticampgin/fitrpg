import test from 'node:test'
import assert from 'node:assert/strict'
import { samplePose, durationOf } from '../client/src/motion.js'

test('takeoff, downstroke, landing and recovery are on the body timeline', () => {
  const at = (ms) => samplePose(1, 'gale', ms)
  assert.equal(at(209).frame, 13)
  assert.equal(at(210).frame, 14)
  assert.equal(at(210).lift, 0)
  assert.ok(at(210).angle > 0)
  assert.equal(at(510).lift, 9)
  assert.ok(at(510).angle < 0)
  assert.equal(at(809).frame, 14)
  assert.equal(at(810).frame, 13)
  assert.equal(at(810).lift, 0)
  assert.ok(at(810).span < 1)
  assert.equal(at(980).frame, 0)
  assert.equal(at(durationOf('gale')).frame, 1)
  assert.deepEqual(at(40000), samplePose(1, null, 40000 - durationOf('gale')))
})

test('turns stay put, idle poses mirror and reduced motion has no flight', () => {
  for (let direction = 0; direction < 8; direction++) {
    for (const t of [0, 650, 2901, 5600, 9210]) {
      const side = Math.min(direction, 8 - direction)
      const { frame } = samplePose(direction, null, t)
      if (side !== 1) assert.equal(frame, side)
      else assert.ok([1, 5, 6, 7].includes(frame))
      assert.deepEqual(samplePose(direction, null, t, true), samplePose(direction, null, 0, true))
    }
  }
  assert.equal(samplePose(1, 'gale', 510, true).lift, 0)
  assert.equal(samplePose(1, 'rest', 280, true).frame, 12)
  assert.equal(samplePose(1, 'gale', 9000, true).next, Infinity)
})

test('all action beats keep one finite hold for every visible cel', () => {
  for (const kind of ['cheer', 'rest', 'greet', 'flare', 'gale', 'veil', 'scout', 'forge', 'settle']) {
    for (let ms = 0; ms < durationOf(kind); ms += 7) {
      const x = samplePose(1, kind, ms)
      assert.equal(samplePose(1, kind, ms, false, false).frame, x.frame)
      assert.ok(Object.values(x).every(Number.isFinite) && x.next > 0)
      if (x.frame !== 14) assert.equal(x.lift, 0)
      if (x.frame === 12) assert.ok(x.span < 0.8)
    }
  }
})
