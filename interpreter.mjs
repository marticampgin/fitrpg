import { assert, cleanItems, validCrest } from './store.mjs'
import { catalog } from './client/src/game.js'
export const ai = Boolean(process.env.AI_ENDPOINT && process.env.AI_MODEL)
export async function interpret({ text, mode }) {
  assert(ai && typeof text === 'string' && text.length <= 2000, 'AI unavailable.')
  const prompt =
    mode === 'color'
      ? 'Design a pixel art embroidered fantasy crest inspired by the given theme. Choose a color hue (0 red to 360) for the cloth. Draw a recognizable symmetric 9x9 binary crest. 1 means gold thread and 0 means unstitched. Return only JSON {"hue":number,"crest":["000010000",...]} with nine strings of nine binary digits each.'
      : 'Convert to JSON {"items":[{"name":"Run","minutes":0,"km":0,"kg":0,"reps":[]}]}. Use only these names: ' +
        catalog.map((x) => x.name).join(', ') +
        '. Reps is a number array with one entry per set. Use 0 for missing scalar values. Never invent performance.'
  const r = await fetch(process.env.AI_ENDPOINT, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: {
      'content-type': 'application/json',
      ...(process.env.AI_TOKEN ? { Authorization: 'Bearer ' + process.env.AI_TOKEN } : {}),
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL,
      messages: [
        { role: 'system', content: prompt },
        { role: 'user', content: text },
      ],
      max_tokens: 1100,
    }),
  })
  assert(r.ok, 'Interpreter unavailable.')
  const result = JSON.parse((await r.json()).choices[0].message.content)
  if (mode === 'color') {
    assert(Number.isFinite(result.hue) && result.hue >= 0 && result.hue <= 360)
    return { hue: result.hue, crest: validCrest(result.crest) ? result.crest : null }
  }
  return { items: cleanItems(result.items, true) }
}
