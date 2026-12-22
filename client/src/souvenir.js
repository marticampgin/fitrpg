// Compose the live WebGL canvases at their actual on-screen bounds. The user
// chooses whether to save the resulting image. No photo touches the server.
export async function makePhoto(scene, names, title) {
  const box = scene.getBoundingClientRect()
  if (!box.width || scene.querySelector('[data-rig]:not([data-rig="street"])'))
    throw new Error('Wait for all your pals to load in 3D.')
  const out = document.createElement('canvas')
  out.width = 1440
  const factor = out.width / box.width
  const h = Math.round(box.height * factor)
  out.height = h + 186
  const c = out.getContext('2d')
  c.fillStyle = '#21152b'
  c.fillRect(0, 0, out.width, out.height)
  const layers = [...scene.querySelectorAll('canvas')]
  // Preserve the near pal's silhouette where three teammates overlap.
  if (scene.closest('.crewStage[data-count="3"]')) {
    const depth = (canvas) => Number(canvas.closest('.crewPal.slot1') !== null)
    layers.sort((a, b) => depth(a) - depth(b))
  }
  for (const canvas of layers) {
    if (
      (canvas.closest('.roomLayer') || canvas.classList.contains('clubPlate')) &&
      canvas.dataset.ready !== 'true'
    )
      throw new Error('The room is still loading.')
    const pos = canvas.getBoundingClientRect()
    canvas.dispatchEvent(new Event('compose'))
    c.drawImage(
      canvas,
      (pos.x - box.x) * factor,
      (pos.y - box.y) * factor,
      pos.width * factor,
      pos.height * factor,
    )
  }
  const shade = c.createLinearGradient(0, 0, 0, h * 0.32)
  shade.addColorStop(0, '#1c1029c4')
  shade.addColorStop(1, '#21152b00')
  c.fillStyle = shade
  c.fillRect(0, 0, out.width, h * 0.32)
  c.fillStyle = '#fff1d2'
  c.font = 'italic 900 60px Barlow'
  c.fillText('PEPSTEP', 52, 91)
  c.textAlign = 'right'
  c.font = 'italic 800 52px "Barlow Condensed"'
  c.fillText(title.toUpperCase(), 1384, 90, 900)
  c.fillStyle = '#b6ff59'
  c.fillRect(0, h, out.width, 9)
  c.textAlign = 'center'
  c.font = '900 57px "Nunito Variable"'
  c.fillStyle = '#fff1d2'
  c.fillText(names.join('   +   '), 720, h + 114, 1340)
  return new Promise((resolve, reject) =>
    out.toBlob(
      (data) =>
        data ? resolve(URL.createObjectURL(data)) : reject(new Error('Could not prepare your photo.')),
      'image/png',
    ),
  )
}
