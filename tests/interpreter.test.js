import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'

test('local provider adapter only accepts a draft or bounded embroidery', async (t) => {
  let answer, request
  const server = createServer(async (req, res) => {
    let body = ''
    for await (const part of req) body += part
    request = JSON.parse(body)
    res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }))
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  process.env.AI_ENDPOINT = 'http://127.0.0.1:' + server.address().port
  process.env.AI_MODEL = 'fixture'
  delete process.env.AI_TOKEN
  const { interpret } = await import('../interpreter.mjs')
  answer = { coins: 500, items: [{ name: 'Run', minutes: 15, km: 2, kg: 0, reps: [], level: 12 }] }
  let draft = await interpret({ text: 'ran two km in 15 min', private: 'excluded' })
  assert.equal(draft.items[0].km, 2)
  assert.equal(draft.items[0].level, undefined)
  assert.equal(draft.coins, undefined)
  assert.equal(JSON.stringify(request).includes('excluded'), false)
  answer = { crest: Array(9).fill('001010100'), hue: 100 }
  assert.deepEqual(await interpret({ mode: 'color', text: 'forest' }), answer)
  answer = { hue: 720 }
  await assert.rejects(interpret({ mode: 'color', text: 'forest' }))
  answer = { items: [] }
  await assert.rejects(interpret({ text: 'something unknown' }))
})
