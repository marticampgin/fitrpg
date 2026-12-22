import { useEffect, useRef } from 'react'
import { clubColors, originalClub } from './club.js'

// Use the same artwork for the selector, live track, and PNG souvenir.
const symbols = {
  bolt: 'M60 14 26 54 47 54 36 79 76 37 55 37 65 14Z',
  crown: 'M20 30 36 44 50 21 64 44 80 30 72 62 28 62Z M29 66H71V72H29Z',
  wing: 'M20 24H85L73 36H42L48 42H67L55 54H44L50 62 40 73Z',
  heart: 'M50 76 24 51C3 23 34 8 50 30 66 8 97 23 76 51Z',
  comet: 'M49 16 58 34 80 37 64 52 67 73 49 63 30 73 34 52 18 37 40 34Z',
  peak: 'M15 66 38 20 57 53H47L38 38 24 66ZM38 66 64 19 86 66H72L63 43 50 66Z',
}
const shield = 'M50 2 94 15 90 55Q86 80 50 98 14 80 10 55L6 15Z'
const leaf = 'M0 0 Q5 -8 19 -6 Q14 3 0 0 M1 1 Q15 -1 19 9 Q5 9 1 1'
function paint(ctx, style, laurel) {
  const [, ink, rim, bg] = clubColors[style.color]
  if (laurel) {
    for (const side of [1, -1]) {
      ctx.save()
      ctx.translate(50, 45)
      ctx.scale(side, 1)
      ctx.fillStyle = '#ffedbb'
      ctx.strokeStyle = '#ffedbb'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(0, 0, 60, 0.05, 1.52)
      ctx.stroke()
      for (let i = 0; i < 5; i++) {
        const a = 0.1 + i * 0.328
        ctx.save()
        ctx.translate(Math.sin(a) * 60, Math.cos(a) * 60)
        ctx.rotate(-a - 0.12)
        ctx.fill(new Path2D(leaf))
        ctx.restore()
      }
      ctx.restore()
    }
  }
  ctx.fillStyle = bg
  ctx.strokeStyle = rim
  ctx.lineWidth = 5
  ctx.fill(new Path2D(shield))
  ctx.stroke(new Path2D(shield))
  ctx.lineWidth = 1.6
  ctx.strokeStyle = '#ffedbb'
  ctx.stroke(new Path2D(shield))
  ctx.fillStyle = ink
  ctx.fill(new Path2D(symbols[style.crest]))
}

export function Crest({ style = originalClub, laurel = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, 320, 240)
    ctx.setTransform(2, 0, 0, 2, 60, 8)
    paint(ctx, style, laurel)
  }, [style, laurel])
  return <canvas aria-hidden className="clubCrest" ref={ref} width={320} height={240} />
}

function banner(ctx, style, left) {
  ctx.save()
  if (!left) {
    ctx.translate(1440, 0)
    ctx.scale(-1, 1)
  }
  const [, ink, rim, bg] = clubColors[style.color]
  const pole = ctx.createLinearGradient(36, 0, 54, 0)
  pole.addColorStop(0, '#1b1129')
  pole.addColorStop(0.71, '#714057')
  pole.addColorStop(1, '#ffb383')
  ctx.fillStyle = pole
  ctx.fillRect(36, 38, 18, 420)
  ctx.fillStyle = '#321e37'
  ctx.fillRect(22, 28, 192, 18)
  ctx.fillStyle = '#ffbd7f'
  ctx.fillRect(24, 28, 190, 3)
  ctx.fillStyle = rim
  ctx.beginPath()
  ctx.arc(218, 36, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = bg
  ctx.strokeStyle = rim
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(76, 45)
  ctx.lineTo(76, 211)
  ctx.lineTo(137, 273)
  ctx.lineTo(198, 211)
  ctx.lineTo(198, 45)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ink
  for (const x of [88, 178]) ctx.fillRect(x, 26, 10, 26)
  const shade = ctx.createLinearGradient(76, 55, 198, 49)
  shade.addColorStop(0, '#03001290')
  shade.addColorStop(0.48, '#ec8e8f20')
  shade.addColorStop(1, '#0c001d66')
  ctx.fillStyle = shade
  ctx.fill()
  ctx.translate(137, 99)
  ctx.scale(left ? 0.9 : -0.9, 0.9)
  ctx.translate(-50, 0)
  paint(ctx, style, false)
  ctx.restore()
}

export function Track({ style = originalClub, tier }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const plate = new Image()
    canvas.dataset.ready = 'false'
    function paintTrack() {
      if (plate.naturalWidth) ctx.drawImage(plate, 0, 0, 1440, 780)
      else {
        // Keep the crew and camera usable if the skyline didn't arrive.
        const sky = ctx.createLinearGradient(0, 0, 0, 780)
        sky.addColorStop(0, '#2e1645')
        sky.addColorStop(0.68, '#ed7962')
        sky.addColorStop(0.69, '#82314a')
        sky.addColorStop(1, '#392139')
        ctx.fillStyle = sky
        ctx.fillRect(0, 0, 1440, 780)
      }
      if (tier >= 1) {
        banner(ctx, style, true)
        banner(ctx, style, false)
      }
      if (tier >= 2) {
        const [, ink, rim] = clubColors[style.color]
        ctx.save()
        ctx.shadowColor = ink
        ctx.shadowBlur = 14
        for (const side of [1, -1]) {
          for (let i = 0; i < 12; i++) {
            const t = (1 - i / 13) ** 1.9
            ctx.fillStyle = i % 2 ? rim : ink
            ctx.fillRect(720 + side * (120 + 560 * t) - 22 * t, 497 + t * 87, 40 * t + 6, 3 + 6 * t)
          }
        }
        ctx.restore()
      }
      canvas.dataset.ready = 'true'
    }
    plate.onload = plate.onerror = paintTrack
    plate.src = '/pals/club-track.webp'
    return () => {
      plate.onload = plate.onerror = null
    }
  }, [style.color, style.crest, tier])
  return (
    <>
      <canvas ref={ref} aria-hidden className="clubPlate" width="1440" height="780" />
      {tier >= 2 && (
        <div aria-hidden className="nightLights">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{
                left: (i < 6 ? 16 : 56) + ((i * 47) % 29) + '%',
                top: 37 + ((i * 59) % 19) + '%',
                animationDelay: -(i * 0.71) + 's',
              }}
            />
          ))}
        </div>
      )}
      {tier >= 4 && (
        <div className="skyBeams" aria-hidden>
          <i />
          <i />
        </div>
      )}
      {tier >= 5 && (
        <div className="starRush" aria-hidden>
          <i />
          <i />
          <i />
        </div>
      )}
    </>
  )
}
