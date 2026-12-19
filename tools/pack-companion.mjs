import sharp from 'sharp'
const [, , source, yard] = process.argv
// The motion atlas uses four 4-frame sequences. Register their feet along
// a shared baseline while retaining the different heights of each pose.
const sheet = sharp(source)
const { width, height } = await sheet.metadata()
const frames = []
for (let i = 0; i < 16; i++) {
  const x = i % 4,
    y = Math.floor(i / 4)
  const left = Math.round((width * x) / 4),
    top = Math.round((height * y) / 4)
  const raw = await sheet
    .clone()
    .extract({
      left,
      top,
      width: Math.round((width * (x + 1)) / 4) - left,
      height: Math.round((height * (y + 1)) / 4) - top,
    })
    .png()
    .toBuffer()
  const { data, info } = await sharp(raw)
    .trim({ threshold: 20 })
    .resize({ width: 186, height: 173, fit: 'inside', withoutEnlargement: true })
    .png()
    .toBuffer({ resolveWithObject: true })
  frames.push({
    input: data,
    left: 192 * x + Math.round((192 - info.width) / 2),
    top: 192 * y + 178 - info.height,
  })
}
await sharp({ create: { width: 768, height: 768, channels: 4, background: '#0000' } })
  .composite(frames)
  .webp({ quality: 95, alphaQuality: 100 })
  .toFile('client/public/art/drake.webp')
await sharp(yard).resize(1440).webp({ quality: 92 }).toFile('client/public/art/yard.webp')
