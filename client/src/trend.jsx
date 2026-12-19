import { useId, useState, useRef, useLayoutEffect } from 'react'
import { axis, pretty, pace } from './analytics'

// Null means outside the elapsed period or unmeasured, distinct from a rest day.
function segments(values, x, y) {
  const result = []
  values.forEach((v, i) => {
    if (v == null) return
    if (i === 0 || values[i - 1] == null) result.push([])
    result.at(-1).push([x(i), y(v)])
  })
  return result
}
function Series({ values, x, y, fill, color, baseline }) {
  return (
    <g stroke={color} fill="none">
      {segments(values, x, y).map((points, i) => {
        const path = 'M' + points.map((p) => p.join(',')).join(' L')
        return (
          <g key={i}>
            {fill && (
              <path stroke="none" fill={fill} d={path + ' V' + baseline + ' H' + points[0][0] + ' Z'} />
            )}
            <path
              d={path}
              strokeWidth={fill ? 2.8 : 2}
              strokeDasharray={fill ? undefined : '5 4'}
              strokeLinejoin="round"
            />
            {points.map(([cx, cy], j) => (
              <circle
                key={j}
                cx={cx}
                cy={cy}
                r={values.length > 18 ? 2 : fill ? 4 : 3}
                strokeWidth={fill ? 2.5 : 1.75}
                fill={fill ? '#dcfff7' : '#2e2332'}
              />
            ))}
          </g>
        )
      })}
    </g>
  )
}
const compact = (n) =>
  n >= 1000000 ? pretty(n / 1000000) + 'M' : n >= 1000 ? pretty(n / 1000) + 'k' : pretty(n)
export function Trend({ data, metric, index, select, compare = true }) {
  const ref = useRef(null),
    id = useId()
  const [size, resize] = useState({ width: 320, height: 148 })
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => resize(entry.contentRect))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  const { width, height } = size
  const values = data.map((p) => p.value),
    prior = data.map((p) => p.previous)
  const step = axis(
    Math.max(0, ...values.map((v) => v ?? 0), ...prior.map((v) => v ?? 0)) || 4,
    ['count', 'reps', 'sets', 'best'].includes(metric.key),
  )
  const ticks = [4, 3, 2, 1, 0].map((i) => step * i)
  const labels = ticks.map((n) => (metric.lower ? pace(n).split(' ')[0] : compact(n)))
  const left = 10 + Math.max(3, ...labels.map((s) => s.length)) * 7,
    right = width - 17,
    base = height - 25
  const x = (i) =>
    data.length === 1 ? (left + right) / 2 : left + (i * (right - left)) / (data.length - 1)
  const y = (n) => base - (n * (base - 11)) / (step * 4)
  const every = Math.max(
    1,
    Math.ceil((data.length * (data[0].label.length > 3 ? 62 : 32)) / Math.max(right - left, 1)),
  )
  const last = data.length - 1
  const tick = (i) => i === last || (i % every === 0 && (last - i >= every || i === 0))
  const focus =
    index ??
    Math.max(
      0,
      data.findLastIndex((d) => d.value != null),
    )
  const describe = (v) => (v == null ? 'No data' : metric.format(v))
  function inspect(e) {
    const t = (e.clientX - e.currentTarget.getBoundingClientRect().left - left) / (right - left)
    select(Math.min(last, Math.max(0, Math.round(t * last))))
  }
  return (
    <div
      ref={ref}
      className="trend"
      role="slider"
      aria-label={metric.label + ' trend'}
      tabIndex={0}
      aria-valuemin={1}
      aria-valuemax={last + 1}
      aria-valuenow={focus + 1}
      aria-valuetext={
        data[focus].date +
        ' · ' +
        describe(values[focus]) +
        (compare ? ' vs ' + describe(prior[focus]) : '')
      }
      onKeyDown={(e) => {
        const keys = {
          ArrowLeft: focus - 1,
          ArrowRight: focus + 1,
          ArrowUp: focus + 1,
          ArrowDown: focus - 1,
          Home: 0,
          End: last,
        }
        if (e.key === 'Escape') {
          select(null)
          return
        }
        if (keys[e.key] != null) {
          e.preventDefault()
          select(Math.min(last, Math.max(0, keys[e.key])))
        }
      }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        inspect(e)
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) inspect(e)
      }}
    >
      <svg width="100%" height="100%" aria-hidden>
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="#0ffaa9" stopOpacity=".46" />
            <stop offset="1" stopColor="#00eeb0" stopOpacity=".03" />
          </linearGradient>
        </defs>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={left} x2={right} y1={y(v)} y2={y(v)} stroke={v ? '#414965' : '#98a0bd'} />
            <text x={left - 8} y={y(v) + 4} textAnchor="end">
              {labels[i]}
            </text>
          </g>
        ))}
        {data.map(
          (d, i) =>
            tick(i) && (
              <g key={i}>
                <line x1={x(i)} x2={x(i)} y1="11" y2={base} stroke="#7984b543" />
                <text
                  x={x(i)}
                  y={base + 20}
                  textAnchor={d.label.length > 3 && i === last && i ? 'end' : 'middle'}
                >
                  {d.label}
                </text>
              </g>
            ),
        )}
        {compare && <Series values={prior} x={x} y={y} baseline={base} color="#ffce60" />}
        <Series values={values} x={x} y={y} fill={'url(#' + id + ')'} baseline={base} color="#35ebc8" />
        {index != null && (
          <g>
            <line x1={x(index)} x2={x(index)} y1="4" y2={base} stroke="white" />
            {values[index] != null && (
              <circle
                cx={x(index)}
                cy={y(values[index])}
                r="7"
                stroke="white"
                fill="#087f74"
                strokeWidth="2"
              />
            )}
          </g>
        )}
      </svg>
    </div>
  )
}
