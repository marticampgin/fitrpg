// Symmetrical pixel silhouettes. Each region is tagged using the exercise
// catalog's vocabulary, and both views share one scale and selection.
const shared = {
  Shoulders: 'M12 17H17V20H14V24H11V25H7V21H9V19H12Z',
  Arms: 'M7 26H11V25H13V31H11V34H9V38H7V43H4V46H1V40H3V35H5V30H7Z',
  Legs: 'M12 48H21V55H20V61H18V67H19V73H17V80H12V76H11V69H12V64H10V53H12Z',
}
const front = {
  ...shared,
  Chest: 'M17 18H20V19H22V28H19V29H16V28H13V23H15V20H17Z',
  Core: 'M14 30H22V43H20V46H18V44H14V39H15V35H14Z',
}
const rear = {
  ...shared,
  Back: 'M19 14H22V41H16V38H15V34H14V29H13V24H15V21H18V18H16V16H19Z',
  Glutes: 'M14 41H21V43H22V49H20V50H14V49H11V46H12V43H14Z',
}
const colors = ['#343d61', '#335b7e', '#188591', '#1ac5ae', '#76ffe0']
function Figure({ back, rows, active, choose }) {
  const regions = back ? rear : front
  const scale = Math.max(1, rows[0].score)
  return (
    <div>
      <svg
        viewBox="-1 0 48 88"
        aria-label={back ? 'Back muscle map' : 'Front muscle map'}
        role="group"
        shapeRendering="crispEdges"
      >
        <path
          fill="#465173"
          d="M18 1H28V3H30V10H28V13H26V16H30V18H16V16H20V13H18V10H16V4H18ZM11 80H18V86H7V83H10V81H11ZM28 80H35V81H36V83H39V86H28ZM14 41H32V46H34V50H25V48H21V50H12V46H14Z"
        />
        <path
          fill="#293150"
          d={back ? 'M17 5H29V10H27V13H19V10H17Z' : 'M17 6H21V7H25V6H29V8H25V9H21V8H17Z'}
        />
        {Object.entries(regions).map(([name, d]) => {
          const row = rows.find((r) => r.name === name)
          const tone = row.score ? Math.ceil((4 * row.score) / scale) : 0
          const label = (back ? 'Back view, ' : 'Front view, ') + name + ', ' + row.score + ' points'
          return (
            <g
              key={name}
              tabIndex={0}
              role="button"
              aria-label={label}
              aria-pressed={active === name}
              onKeyDown={(e) => {
                if (['Enter', ' '].includes(e.key)) {
                  e.preventDefault()
                  choose(name)
                }
              }}
              onClick={() => choose(name)}
              fill={colors[tone]}
              stroke={active === name ? '#ffcf52' : '#0a142d'}
              strokeWidth={active === name ? 1.1 : 0.6}
            >
              <title>{label}</title>
              <path d={d} />
              <path d={d} transform="translate(46 0) scale(-1 1)" />
            </g>
          )
        })}
        {[false, true].map((mirror) => (
          <g
            key={String(mirror)}
            transform={mirror ? 'translate(46 0) scale(-1 1)' : undefined}
            pointerEvents="none"
          >
            <path
              fill="#101739"
              opacity=".34"
              d="M11 53H13V58H15V63H13V60H11ZM12 67H15V74H13V78H12ZM7 29H9V34H7V38H5V34H6ZM9 22H12V24H9Z"
            />
            <path
              fill="#defdf6"
              opacity=".45"
              d="M12 19H15V20H12V21H10V20H12ZM17 51H19V57H18V59H17ZM8 27H9V31H8Z"
            />
            <path
              opacity=".3"
              fill="#060d2b"
              d={
                back
                  ? 'M15 24H17V28H19V31H21V33H18V31H16V28H15ZM15 43H21V44H15Z'
                  : 'M16 33H22V34H16ZM16 37H22V38H16ZM17 41H22V42H17ZM14 26H18V27H21V28H15Z'
              }
            />
          </g>
        ))}
      </svg>
      <small>{back ? 'Back' : 'Front'}</small>
    </div>
  )
}
export function MuscleMap({ rows, active, choose, before }) {
  const row = rows.find((r) => r.name === active) || rows[0]
  const props = { rows, active: row.name, choose }
  return (
    <div className="muscleMap">
      <div className="muscleFigures">
        <Figure {...props} />
        <Figure {...props} back />
      </div>
      <div className="muscleScale">
        <small>0</small>
        {colors.map((c) => (
          <i style={{ background: c }} key={c} />
        ))}
        <small>{rows[0].score} pts</small>
      </div>
      <div aria-live="polite" className="anatomyFocus">
        <div className="spread">
          <h3>{row.name}</h3>
          <span>
            {row.score} vs. {before.find((r) => r.name === row.name).score} pts
          </span>
        </div>
        <small>{row.moves.join(' · ') || 'No tagged exercises in this period.'}</small>
      </div>
    </div>
  )
}
