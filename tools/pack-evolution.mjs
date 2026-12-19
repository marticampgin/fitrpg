import sharp from 'sharp'

// node tools/pack-evolution.mjs equipment.png fledgling.png guardian.png spells.png
// Use a stable baseline for the drakes. Register each wing separately at runtime.
const [gear, young, guardian, spell] = process.argv.slice(2)
async function atlas(input, count, name) {
  const size = count === 4 ? 192 : 320
  const sheet = sharp(input)
  const { width, height } = await sheet.metadata()
  const frames = []
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count; col++) {
      const x = Math.round((col * width) / count),
        y = Math.round((row * height) / count)
      const raw = await sheet
        .clone()
        .extract({
          left: x,
          top: y,
          width: Math.round(((col + 1) * width) / count) - x,
          height: Math.round(((row + 1) * height) / count) - y,
        })
        .png()
        .toBuffer()
      const { data, info } = await sharp(raw)
        .trim({ threshold: 42 })
        .resize({ width: size - 6, height: count === 4 ? 173 : size - 6, fit: 'inside' })
        .png()
        .toBuffer({ resolveWithObject: true })
      frames.push({
        input: data,
        left: col * size + Math.round((size - info.width) / 2),
        top: row * size + (count === 4 ? 178 - info.height : Math.round((size - info.height) / 2)),
      })
    }
  await sharp({
    create: { width: count * size, height: count * size, channels: 4, background: '#0000' },
  })
    .composite(frames)
    .webp({ quality: 94, alphaQuality: 100 })
    .toFile('client/public/art/' + name + '.webp')
}
await atlas(gear, 3, 'regalia')
await atlas(young, 4, 'young')
await atlas(guardian, 4, 'guardian')
await sharp(spell)
  .resize(768, 768, { fit: 'fill' })
  .webp({ quality: 94, alphaQuality: 100 })
  .toFile('client/public/art/spells.webp')
