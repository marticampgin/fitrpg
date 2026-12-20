// Runs in the project's dev page. Keep four live rooms and four characters
// at a time so previewing every skin never exhausts the browser's GPU contexts.
export async function lookbook() {
  const { makeToy } = await import('/src/toy.js')
  const { loadRiff } = await import('/src/riff.js')
  const { makeRoom } = await import('/src/world.js')
  const { collectionsByLabel } = await import('/src/fashion.js')
  const { buildFor } = await import('/src/physique.js')
  const { personality, runway, skills } = await import('/src/identity.js')
  const { species } = await import('/src/characters.js')
  const { durations, stillTime } = await import('/src/pal-motion.js')
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/src/pep.css'
  await new Promise((resolve) => {
    css.onload = resolve
    document.head.append(css)
  })
  const headline = 'italic 800 36px "Barlow Condensed"'
  const caption = '850 21px "Nunito Variable"'
  await Promise.all([headline, caption].map((font) => document.fonts.load(font)))
  const canvas = document.createElement('canvas')
  canvas.width = 1616
  canvas.height = 538
  const c = canvas.getContext('2d')
  const cards = [
    ['wolf', 'garden'],
    ['cat', 'station'],
    ['dog', 'hoops'],
    ['shark', 'roof'],
    ['fox', 'suite'],
    ['turtle', 'den'],
    ['raccoon', 'roof'],
    ['monkey', 'garden'],
  ]
  let rows = [],
    page
  const dates = [0, 15, 60, 365]
  async function load(index) {
    if (page === index) return
    for (const { toy, room } of rows) {
      toy.dispose()
      toy.renderer.forceContextLoss()
      room.dispose()
    }
    page = index
    rows = await Promise.all(
      [0, 1, 2, 3].map(async (i) => {
        const at = i + (index === 1 ? 4 : 0)
        const [kind, place] = index === 2 ? ['raccoon', 'den'] : cards[at]
        const [title, look] = collectionsByLabel[at]
        const gear = index === 2 ? ['loft', 'shorts', 'runner'] : look
        const days = dates[i]
        const body =
          index === 2
            ? buildFor('auto', [days, 0, 0], {
                arms: Math.round(days * 0.6),
                shoulders: Math.round(days * 0.58),
                back: Math.round(days * 0.73),
                chest: Math.round(days * 0.79),
                legs: Math.round(days * 0.5),
                core: Math.round(days * 0.39),
              })
            : buildFor(
                'auto',
                [
                  [62, 20, 7],
                  [2, 50, 48],
                  [18, 82, 12],
                  [144, 7, 10],
                ][i],
              )
        const model = document.createElement('canvas')
        const scene = document.createElement('canvas')
        model.width = model.height = 736
        const toy = makeToy(model, {
          kind,
          asset: await loadRiff(kind, gear),
          gear,
          body,
          finish: 'lowpoly',
        })
        const room = makeRoom(scene, place, index === 2 ? 0 : 3)
        room.resize(388, 424, 1.5)
        return {
          toy,
          model,
          room,
          scene,
          kind,
          title,
          style: runway.find((m) => gear.includes(m.top)),
          habit: personality(kind, gear),
        }
      }),
    )
  }
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
  function label(text, x, y, font, color) {
    c.fillStyle = color
    c.font = font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, x, y, 367)
  }
  window.sample = async (time, still = false) => {
    const section = Math.min(3, Math.floor(time / 10))
    const t = time % 10
    await load(section)
    c.fillStyle = '#201228'
    c.fillRect(0, 0, canvas.width, canvas.height)
    for (const [i, tile] of rows.entries()) {
      const { toy, model, room, scene, kind, title, style, habit } = tile
      const x = 14 + i * 400
      const growth = section === 2
      const learn = section === 3
      const tr = learn ? skills[i] : t >= 5 ? habit : style
      const action = growth ? 'idle' : tr.key
      const s = t - (learn ? 0.46 : t >= 5 ? 5.06 : 0.58)
      const playing = s > 0 && s < durations[action]
      const phase = still ? (learn ? stillTime(action) : 0) : playing ? s : 0
      const yaw = still
        ? growth
          ? 0.22
          : [0.34, -0.24, 0.33, -0.36][i]
        : growth
          ? 0.24 + Math.PI * 2 * ease((t - 1.6) / 5.7)
          : (0.26 + 0.15 * Math.sin(t * 1.35 + i)) * (i % 2 ? -1 : 1)
      const tick = 1.59 + (still ? 0 : t)
      room.draw(tick, still ? 0 : 0.37 * Math.sin(t * 0.8))
      toy.pose(tick, phase ? action : 'idle', phase, yaw)
      c.save()
      c.beginPath()
      c.roundRect(x, 10, 388, 518, 19)
      c.clip()
      c.drawImage(scene, x, 10, 388, 424)
      c.drawImage(model, x - 2, 33, 392, 392)
      c.fillStyle = '#37203d'
      c.fillRect(x, 434, 388, 94)
      const top = learn
        ? tr.label
        : growth
          ? i
            ? dates[i] + ' strength days'
            : 'Before training'
          : title
      const bottom = learn
        ? tr.hint + ' · ' + tr.goal + (tr.goal === 1 ? ' day' : ' days')
        : growth
          ? 'Riff   /   Training build'
          : species[kind] + '   /   ' + tr.label
      label(top.toUpperCase(), x + 194, 463, headline, ['#ffbd91', '#8de5ef', '#f6dc93', '#b6ff59'][i])
      label(bottom, x + 194, 500, caption, '#fff2d6')
      c.restore()
    }
    return canvas.toDataURL(still ? 'image/png' : 'image/jpeg', 0.962).split(',')[1]
  }
  return 35.6
}
