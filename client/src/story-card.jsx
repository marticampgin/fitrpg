import { useState, useEffect, useRef } from 'react'
import { Camera, Video, Download, ChevronLeft, RotateCcw } from 'lucide-react'
import { durations, stillTime } from './pal-motion.js'

// Only pass the transparent character canvas to the print layout. The
// underlying room, workout details and account UI are never captured.
function poster(source, name, number, trait, tone, video) {
  const out = document.createElement('canvas')
  out.width = video ? 720 : 1080
  out.height = out.width * 1.25
  const g = out.getContext('2d', { alpha: false })
  g.scale(out.width / 1080, out.width / 1080)
  const bg = g.createRadialGradient(550, 742, 20, 550, 742, 875)
  bg.addColorStop(0, tone)
  bg.addColorStop(0.66, '#553451')
  bg.addColorStop(1, '#211329')
  return (detail) => {
    if (video) {
      source.dispatchEvent(new CustomEvent('storyframe', { detail }))
      if (!detail.ready) throw new Error('Your pal is still loading. Please try again.')
    } else source.dispatchEvent(new Event('compose'))
    g.fillStyle = bg
    g.fillRect(0, 0, 1080, 1350)
    g.lineWidth = 5
    g.strokeStyle = '#fff7da47'
    for (let i = 0; i < 5; i++) {
      g.beginPath()
      g.ellipse(543, 1032, 373 + i * 132, 54 + i * 27, 0, 0, Math.PI * 2)
      g.stroke()
    }
    g.textAlign = 'center'
    g.fillStyle = '#ffefd62e'
    g.font = 'italic 900 840px "Barlow Condensed"'
    g.fillText(String(number).padStart(2, '0'), 498, 868, 994)
    g.textAlign = 'left'
    g.fillStyle = '#fff1d2'
    g.font = 'italic 900 63px Barlow'
    g.fillText('PEPSTEP', 62, 113)
    g.fillStyle = tone
    for (let k = 0; k < 12; k++)
      g.fillRect(
        921 + (k % 4) * 21 - 7 * Math.floor(k / 4),
        63 + Math.floor(k / 4) * 21,
        ((k + Math.floor(k / 4)) % 2) * 21,
        21,
      )
    g.imageSmoothingEnabled = source.width > 320
    g.drawImage(source, 13, 108, 1054, 1054)
    g.fillStyle = '#1f1126'
    g.fillRect(0, 1138, 1080, 220)
    g.fillStyle = tone
    g.fillRect(0, 1138, 1080, 8)
    g.font = 'italic 800 43px "Barlow Condensed"'
    g.fillText(trait.toUpperCase(), 60, 1216)
    g.fillStyle = '#fff1d2'
    g.font = 'italic 900 83px Barlow'
    g.fillText(name.toUpperCase(), 55, 1300, 636)
    g.textAlign = 'right'
    g.fillStyle = tone
    g.font = 'italic 800 82px "Barlow Condensed"'
    g.fillText('DAY ' + number, 1018, 1285, 295)
    return out
  }
}

async function renderClip(source, paint, kind, signal, progress) {
  // Keep the encoder out of Home and the normal replay download.
  const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, canEncodeVideo } =
    await import('mediabunny')
  const fps = 30
  const frames = Math.ceil(durations[kind] * fps)
  const bitrate = 3500000
  if (!(await canEncodeVideo('avc', { width: 720, height: 900, bitrate, frameRate: fps })))
    throw new Error('This browser can save photos only. Try a different browser to export a clip.')
  signal.throwIfAborted()
  const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() })
  try {
    const track = new CanvasSource(paint({ kind, seconds: 0 }), { codec: 'avc', bitrate })
    output.addVideoTrack(track, { frameRate: fps })
    await output.start()
    for (let i = 0; i < frames; i++) {
      signal.throwIfAborted()
      if (document.hidden) throw new Error('Export stopped. Keep this window open to make a clip.')
      if (i) paint({ kind, seconds: i / fps })
      await track.add(i / fps, 1 / fps)
      if (i % 4 === 0) {
        progress(Math.round((100 * i) / frames))
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
    }
    await output.finalize()
    return new Blob([output.target.buffer], { type: 'video/mp4' })
  } catch (error) {
    await output.cancel().catch(() => {})
    throw error
  } finally {
    source.dispatchEvent(new CustomEvent('storyframe'))
  }
}

export function CardMaker({ stage, day, name, pick, close, frame }) {
  const { kind: gesture, seconds } = frame
  const [file, preview] = useState(null)
  const [busy, work] = useState(false)
  const [error, warn] = useState('')
  const session = useRef(null)
  const [percent, progress] = useState(0)
  const canRecord = !!window.VideoEncoder && !!window.VideoFrame
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => () => session.current?.abort(), [])
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url)
    },
    [file],
  )
  async function create(video) {
    if (busy) return
    const controller = new AbortController()
    session.current = controller
    work(video ? 'video' : 'photo')
    progress(0)
    warn('')
    try {
      await document.fonts.ready
      if (controller.signal.aborted) return
      const source = stage.current.querySelector('[data-rig="street"] canvas[data-pose]')
      if (!source) throw new Error('Wait for your 3D pal to load, then try again.')
      const tone = getComputedStyle(stage.current).getPropertyValue('--tone').trim()
      const paint = poster(source, name, day.index, day.style.trait, tone, video)
      const blob = video
        ? await renderClip(source, paint, gesture, controller.signal, progress)
        : await new Promise((resolve) => paint().toBlob(resolve, 'image/png'))
      if (!blob?.size) throw new Error('Could not prepare your card.')
      if (!controller.signal.aborted)
        preview({ url: URL.createObjectURL(blob), video, extension: video ? 'mp4' : 'png' })
    } catch (e) {
      if (!controller.signal.aborted) warn(e.message)
    } finally {
      if (!controller.signal.aborted) work(false)
    }
  }
  return (
    <section className="cardMaker">
      {file ? (
        <>
          {file.video ? (
            <video src={file.url} controls muted playsInline />
          ) : (
            <img src={file.url} alt={'Day ' + day.index + ' with ' + name} />
          )}
          <div className="line">
            <button onClick={() => preview(null)}>Retake</button>
            <a
              className="playStory"
              href={file.url}
              download={'Pepstep-Day-' + day.index + '.' + file.extension}
            >
              <Download size={18} />
              Save {file.video ? 'clip' : 'card'}
            </a>
          </div>
        </>
      ) : (
        <>
          <div className="spread">
            <h3>Day {day.index} card</h3>
            <button className="link" disabled={!!busy} onClick={() => pick(stillTime(gesture))}>
              <RotateCcw size={16} />
              Reset pose
            </button>
          </div>
          <div className="photoFrame">
            <div className="spread">
              <label htmlFor="photoTime">Photo frame</label>
              <small>
                {seconds.toFixed(2)}s / {durations[gesture].toFixed(2)}s
              </small>
            </div>
            <input
              id="photoTime"
              type="range"
              min="0"
              max={durations[gesture]}
              step="any"
              value={seconds}
              disabled={!!busy}
              onChange={(event) => pick(Number(event.target.value))}
              aria-valuetext={seconds.toFixed(2) + ' seconds'}
            />
          </div>
          <small>
            Shows {name}, the trait and day number. No workout details.
            {canRecord && !reduced && ' Clips play the full move.'}
          </small>
          <div className="line">
            <button className="playStory" disabled={!!busy} onClick={() => create(false)}>
              <Camera size={18} />
              Photo
            </button>
            {canRecord && !reduced && (
              <button className="playStory" disabled={!!busy} onClick={() => create(true)}>
                <Video size={18} />
                {busy === 'video' ? percent + '%' : 'Make clip'}
              </button>
            )}
          </div>
          {busy === 'video' && <progress aria-label="Preparing video" value={percent} max={100} />}
          {error && <small role="alert">{error}</small>}
        </>
      )}
      <button
        className="link"
        onClick={() => {
          session.current?.abort()
          close()
        }}
      >
        <ChevronLeft size={17} />
        Back to replay
      </button>
    </section>
  )
}
