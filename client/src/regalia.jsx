// Anchors in the original 192-unit pose grid. Clasp, left shoulder and
// shoulder-blade center move independently during turns, jumps and kneeling.
const knight = [89, 57, 68, 54, 94, 68]
const ranger = [95, 47, 83, 56, 94, 62]
const poses = {
  hero: [
    knight,
    knight,
    [0, 0, 95, 62, 98, 63],
    [0, 0, 77, 54, 96, 63],
    [0, 0, 63, 54, 95, 64],
    knight,
    knight,
    knight,
    knight,
    knight,
    knight,
    knight,
    [91, 98, 72, 90, 94, 102],
    [83, 96, 66, 92, 88, 103],
    [92, 62, 76, 57, 96, 76],
    [92, 70, 76, 62, 94, 84],
  ],
  scout: [
    [100, 48, 76, 53, 95, 62],
    ranger,
    [0, 0, 97, 60, 100, 62],
    [0, 0, 75, 52, 94, 67],
    [0, 0, 66, 56, 96, 68],
    ranger,
    ranger,
    ranger,
    [99, 49, 76, 54, 94, 63],
    [99, 49, 76, 54, 94, 63],
    [99, 49, 76, 54, 94, 63],
    [99, 49, 76, 54, 94, 63],
    [91, 99, 70, 95, 96, 101],
    [86, 96, 64, 94, 83, 102],
    [95, 63, 78, 61, 97, 77],
    [100, 66, 81, 60, 98, 79],
  ],
}
const at = (x, y) => ({ left: x / 1.92 + '%', top: y / 1.92 + '%' })
export function RegaliaIcon({ track, part }) {
  return (
    <i
      aria-hidden
      className="regalia"
      style={{ backgroundPosition: track * 50 + '% ' + part * 50 + '%' }}
    />
  )
}
export function Mantle({ frame, look, avatar, back = false }) {
  if (!look?.rank) return null
  const { track, rank } = look
  const [x, y, a, b, c, d] = poses[avatar][frame]
  const side = frame === 2,
    reverse = frame === 3 || frame === 4
  if (back !== reverse) {
    if (rank < 3) return null
    return (
      <span
        aria-hidden
        className={
          'pinions path' +
          track +
          (rank === 4 ? ' radiant' : '') +
          (side ? ' edgeOn' : '') +
          (reverse ? ' rear' : '')
        }
        style={at(c, d)}
      >
        {[0, 1].map((i) => (
          <span className="plume" key={i}>
            <RegaliaIcon track={track} part={2} />
          </span>
        ))}
        {rank === 4 &&
          Array.from({ length: 10 }, (_, i) => (
            <i
              key={i}
              className="stardust"
              style={{
                left: ((i * 31) % 99) + '%',
                top: ((i * 19) % 53) + 23 + '%',
                animationDelay: -i * 0.31 + 's',
              }}
            />
          ))}
      </span>
    )
  }
  return (
    <>
      {rank >= 2 && frame !== 4 && (
        <span className={'pauldron' + (side || reverse ? ' angled' : '')} style={at(a, b)}>
          <RegaliaIcon track={track} part={1} />
        </span>
      )}
      {!!x && (
        <span className="clasp" style={at(x, y)}>
          <RegaliaIcon track={track} part={0} />
        </span>
      )}
    </>
  )
}

// Crown and player-painted crest centers, on the same grid as the wings.
const head = {
  hero: [
    [90, 14],
    [89, 13],
    [89, 13],
    [92, 14],
    [91, 14],
    [89, 13],
    [89, 15],
    [89, 13],
    [89, 14],
    [89, 14],
    [89, 14],
    [89, 14],
    [87, 50],
    [77, 55],
    [90, 24],
    [90, 32],
  ],
  scout: [
    [91, 8],
    [91, 10],
    [88, 11],
    [87, 11],
    [89, 11],
    [91, 10],
    [90, 13],
    [91, 10],
    [90, 8],
    [90, 8],
    [90, 8],
    [90, 8],
    [80, 57],
    [68, 58],
    [89, 37],
    [91, 32],
  ],
}
const cape = [
  [137, 80],
  [133, 77],
  [124, 78],
  [118, 85],
  [92, 96],
  [130, 75],
  [132, 74],
  [134, 77],
  [135, 92],
  [128, 89],
  [130, 91],
  [135, 92],
  [138, 135],
  [128, 95],
  [138, 99],
  [132, 115],
]
export function insignia(avatar, frame, slot) {
  if (slot === 'head') return at(...head[avatar][frame])
  if (slot === 'cape') return at(...cape[frame])
  if (frame === 3 || frame === 4) return { display: 'none' }
  const [, , x, y] = poses[avatar][frame]
  return at(x + 6, y + 13)
}
