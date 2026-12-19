// Compare a stepped arcade pose with a smooth ink-and-paper mascot.
export function drawFlat(canvas, { mode, t, yaw, hat, pixel }) {
  const c = canvas.getContext('2d')
  if (pixel) canvas.width = canvas.height = 72
  const step = pixel ? Math.floor(t * 9) / 9 : t
  const wave = Math.sin(step * 10),
    run = mode === 'run' ? wave : 0
  const sleep = mode === 'rest'
  const dx = Math.sin(yaw),
    front = Math.cos(yaw) > 0
  const dark = pixel ? '#431032' : '#743b63',
    fur = pixel ? '#d592ff' : '#fffaf7'
  const round = (x, y, w, h, color, angle = 0, line = true) => {
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
    if (line) {
      c.lineWidth = 1.1
      c.strokeStyle = dark
      c.stroke()
    }
  }
  c.setTransform(canvas.width / 80, 0, 0, canvas.height / 80, 0, 0)
  c.clearRect(0, 0, 80, 80)
  round(40, 71, 22, 3, '#45102242', 0, false)
  c.translate(
    40,
    40 -
      Math.abs(run) * 4 -
      (mode === 'jump' ? 11 * Math.abs(Math.sin(t * 5)) : 0) +
      Math.sin(step * 3),
  )
  c.scale(1, sleep ? 0.81 : 1)
  if (sleep) c.translate(0, 8)
  if (pixel) {
    round(0, 29, 25, 2, '#83ff69')
    for (let s of [-1, 1]) round(s * 17, 32, 2, 2, dark)
  }
  for (let s of [-1, 1]) {
    round(s * (7 + run * 5), 25 + s * run * 3, 7, 5, fur)
    round(s * 14, 13 + run * s * 4, 5, 9, pixel ? '#29aa72' : fur, -s * 0.55 + run * 0.65)
  }
  round(0, 13, 13, 12, pixel ? '#29aa72' : '#8ebcfc')
  c.translate(0, -6)
  c.rotate(0.08 * Math.sin(step * 3))
  if (!pixel) for (let s of [-1, 1]) round(s * 19, 0, 7, 17, fur, -s * 0.68 + run * 0.28)
  round(0, 0, 21, 17, fur)
  if (hat) {
    if (pixel) round(0, -15, 18, 6, '#a8fe54')
    round(0, -10, 20, 3, pixel ? '#29aa72' : '#ffb962')
  }
  if (!front) return
  c.translate(dx * 9, 0)
  for (let s of [-1, 1]) {
    round(8 * s, 0, pixel ? 4 : 1.55, sleep ? 0.5 : 3.3, dark, 0, false)
    if (!pixel) round(12 * s, 4, 3, 1.9, '#feacaf', 0, false)
  }
  if (pixel) {
    round(0, 7, 8, 2, dark)
    for (let i = -1; i <= 1; i++) round(i * 4, 7, 1.45, 1.8, '#fffada', 0, false)
  } else {
    round(0, 4, 1.2, 1, dark)
    round(0, 7, 2, 2, '#f49094')
  }
}
