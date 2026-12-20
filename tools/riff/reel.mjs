// Capture real-time materials, skinning, IK and clip playback on a fixed clock.
// Use alongside npm run dev. ffmpeg must be on PATH for video.
import { chromium } from 'playwright'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs/promises'
import { lookbook } from './lookbook.mjs'

const base = process.env.PEPSTEP_URL || 'http://127.0.0.1:5173'
const folder = process.argv[2]
const mode =
  ['cast', 'costumes', 'wardrobe', 'mix', 'showcase'].find((m) => process.argv.includes('--' + m)) ||
  'street'
if (!folder) throw new Error('Provide an output folder for the street preview.')
await fs.mkdir(folder, { recursive: true })
const browser = await chromium.launch(process.env.CHROME ? { channel: 'chrome' } : {})
try {
  const p = await browser.newPage()
  await p.route('**/preview.html', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  )
  await p.goto(base + '/preview.html')
  const prepare = async (mode) => {
    const { makeToy } = await import('/src/toy.js')
    const { loadRiff } = await import('/src/riff.js')
    const { collections, featuredLooks, costumeLooks, mix } = await import('/src/closet.js')
    const [court, trail, campus] = featuredLooks.map(([, ids]) => ids)
    const edits = [
      mix(court, ['deck', 'pack', 'bucket', 'wide']),
      mix(campus, ['shorts', 'bands', 'courts', 'flip', 'alpine']),
      mix(trail, ['phones', 'readers', 'wide', 'orchid', 'peak']),
    ]
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/src/pep.css'
    await new Promise((r) => {
      link.onload = r
      document.head.append(link)
    })
    await document.fonts.load('italic 800 36px "Barlow Condensed"')
    await document.fonts.load('850 26px "Nunito Variable"')
    const c = document.createElement('canvas')
    c.width = 1584
    c.height = 684
    const ctx = c.getContext('2d')
    const set = mode === 'costumes' || mode === 'cast'
    const second = [
      ['loft', 'dinner_ivory', 'guards_obsidian', 'oxford', 'readers'],
      ['loft', 'spacesuit_probe', 'loose', 'hikers'],
      ['loft', 'varsity', 'shorts_night', 'courts', 'bands', 'phones'],
    ]
    const views = await Promise.all(
      [9, 10, 11].map(async (id, i) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 740
        const gear =
          mode === 'costumes'
            ? costumeLooks[i][1]
            : mode === 'cast'
              ? second[i]
              : mode === 'street'
                ? collections[id][1]
                : mode === 'mix'
                  ? edits[i]
                  : featuredLooks[i][1]
        const kind =
          mode === 'costumes'
            ? ['fox', 'wolf', 'shark'][i]
            : mode === 'cast'
              ? ['dog', 'turtle', 'monkey'][i]
              : i === (mode === 'mix' ? 0 : 2)
                ? 'cat'
                : 'raccoon'
        const m = makeToy(canvas, {
          asset: await loadRiff(kind, gear),
          kind,
          gear,
          body: { form: ['balanced', 'power', 'slim'][i], amount: 1 },
          finish: 'lowpoly',
        })
        return { canvas, m }
      }),
    )
    const text = (x, y, msg, font, color) => {
      ctx.font = font
      ctx.fillStyle = color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(msg, x, y)
    }
    const bold = 'italic 800 38px "Barlow Condensed"',
      small = '850 24px "Nunito Variable"'
    const titles = {
      costumes: ['FOX    /    BLACK TIE', 'WOLF    /    ROUND TABLE', 'SHARK    /    ORBIT'],
      cast: ['DOG    /    IVORY', 'TURTLE    /    PROBE', 'MONKEY    /    CAMPUS'],
      street: ['RIFF    /    SWITCHBACK', 'RIFF    /    EVERGREEN', 'TUXEDO    /    NIGHT SHIFT'],
      wardrobe: ['RIFF    /    FULL COURT', 'RIFF    /    TRAIL MIX', 'TUXEDO    /    CAMPUS'],
      mix: ['TUXEDO    /    01', 'RIFF    /    02', 'RIFF    /    03'],
    }
    const details = {
      costumes: ['Sharp finish   ·   Agility', 'Royal bow   ·   Strength', 'Moon spin   ·   Endurance'],
      cast: [
        'Dinner jacket   +   Greaves',
        'Flight suit   +   Stack cargos',
        'Letter jacket   +   Court highs',
      ],
      street: ['Apex shell   ·   Classic', 'Hoodie   ·   Power', 'Bolt tee   ·   Slim'],
      wardrobe: [
        'No. 07 jersey   ·   Court highs',
        'Summit vest   ·   Daypack',
        'Letter jacket   ·   Round frames',
      ],
      mix: [
        'Wide jeans   +   Skateboard',
        'Letter jacket   +   Hoop shorts',
        'Summit vest   +   Headphones',
      ],
    }
    const tracks =
      mode === 'costumes'
        ? [
            [0.84, 'tie', 'oath', 'bound'],
            [7.94, 'Sidebeat', 'flex', 'run'],
          ]
        : mode === 'cast'
          ? [
              [0.84, 'hello', 'Scout', 'Sidebeat'],
              [7.94, 'tie', 'bound', 'jump'],
            ]
          : mode === 'mix'
            ? [
                [1.32, 'Sidebeat', 'flex', 'stretch'],
                [6.36, 'jump', 'run', 'hello'],
              ]
            : [
                [1.32, 'Nod', 'Scout', 'nuzzle'],
                [8.6, 'hello', 'flex', 'Sidebeat'],
                [12.42, 'stretch', 'eat', 'run'],
                [16.81, 'spin', 'jump', 'hello'],
              ]
    const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
    window.sample = (t, snapshot = false) => {
      ctx.fillStyle = '#211629'
      ctx.fillRect(0, 0, c.width, c.height)
      for (const [i, s] of views.entries()) {
        const { m, canvas } = s
        const x = 12 + i * 524
        const cx = x + 256
        const g = ctx.createRadialGradient(cx, 385, 0, cx, 383, 451)
        g.addColorStop(0, ['#ba9479', '#9baf92', '#bf91a2'][i])
        g.addColorStop(0.64, ['#714e42', '#39575a', '#684466'][i])
        g.addColorStop(1, ['#36232b', '#1a2636', '#2c223a'][i])
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.roundRect(x, 12, 512, 660, 28)
        ctx.fill()
        let move = 'idle',
          sec = 0
        for (const track of tracks)
          if (t >= track[0]) {
            sec = t - track[0]
            move = track[i + 1]
          }
        const time = snapshot ? [1.59, 2.77, 1.55][i] : 1.59 + t
        let yaw =
          (mode === 'cast' ? [0.31, 0.59, 0.39] : set ? [0.37, 0.27, 0.39] : [0.353, -0.39, 0.263])[i] +
          2 * Math.PI * ease((t - (mode === 'mix' ? 2 : 4.1) - i * 0.11) / 4)
        if (snapshot && set) {
          if (mode === 'cast' && i === 2) {
            move = 'Sidebeat'
            sec = 1.76
          }
          if (mode === 'cast' && i === 1) {
            move = 'Scout'
            sec = 1.09
          }
          if (mode === 'costumes' && i === 2) {
            move = 'hello'
            sec = 1.56
          }
        }
        if (snapshot && i === 1 && mode === 'street') {
          move = 'hello'
          sec = 1.19
        }
        if (snapshot && i === 2 && mode === 'street') {
          move = 'Scout'
          sec = 0.82
        }
        m.pose(time, move, sec, yaw)
        ctx.drawImage(canvas, x, 85, 512, 512)
        text(cx, 64, titles[mode][i], bold, ['#ffca85', '#b0ffcd', '#ffd2de'][i])
        text(cx, 623, details[mode][i], small, '#fff2dc')
      }
      return c.toDataURL(snapshot ? 'image/png' : 'image/jpeg', 0.957).split(',')[1]
    }
    return mode === 'street' ? 20 : mode === 'mix' ? 11 : 12
  }
  const duration = await p.evaluate(mode === 'showcase' ? lookbook : prepare, mode)
  const sheets = mode === 'showcase' ? ['streetwear', 'leisure', 'physique', 'tricks'] : [mode]
  for (const [i, label] of sheets.entries()) {
    const still = await p.evaluate((time) => window.sample(time, true), i * 10)
    await fs.writeFile(path.join(folder, 'pepstep-' + label + '.png'), Buffer.from(still, 'base64'))
  }
  const fps = mode === 'showcase' ? 30 : 48
  if (!process.argv.includes('--still')) {
    const proc = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '17',
        '-threads',
        '4',
        '-movflags',
        '+faststart',
        '-pix_fmt',
        'yuv420p',
        path.join(folder, 'pepstep-' + mode + '.mp4'),
      ],
      { stdio: ['pipe', 'inherit', 'inherit'], windowsHide: true },
    )
    const done = once(proc, 'close')
    for (let f = 0; f < Math.round(fps * duration); f++) {
      const jpeg = await p.evaluate((t) => window.sample(t), f / fps)
      if (!proc.stdin.write(Buffer.from(jpeg, 'base64'))) await once(proc.stdin, 'drain')
    }
    proc.stdin.end()
    const [exit] = await done
    if (exit !== 0) throw new Error('ffmpeg failed')
  }
} finally {
  await browser.close()
}
