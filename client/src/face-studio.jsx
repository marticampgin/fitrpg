import { ChevronLeft, Check } from 'lucide-react'
import { featureOptions, natural } from './features.js'
import { species, characters } from './characters.js'
import './face-studio.css'

const names = { coat: 'Coat', eyes: 'Eyes', pattern: 'Pattern', mark: 'Marking' }
const symbols = {
  plain: 'M4 20 20 4',
  blaze: 'M9 2 11 13 9 21 15 21 13 13 15 2Z',
  band: 'M3 9Q9 2 17 7L22 11Q16 20 7 17Z M8 10Q12 7 16 11Q12 15 8 10Z',
  tiger: 'M3 13 13 3 6 16ZM8 18 20 6 11 19ZM14 21 22 13 18 21Z',
  freckles:
    'M4 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  scar: 'M4 1 18 23 14 12 16 12Z',
  flash: 'M13 1 5 14 11 14 9 23 20 9 14 9 17 1Z',
}
const label = (option) => (typeof option === 'string' ? option : option[0])
export function FaceStudio({ kind, value = natural, change, back }) {
  const fur = characters[kind]?.fur || []
  return (
    <div className="faceStudio">
      <div className="spread">
        <button className="link" onClick={back}>
          <ChevronLeft size={18} />
          {species[kind]}
        </button>
        <button className="link" onClick={() => change(natural)}>
          Original face
        </button>
      </div>
      {Object.entries(featureOptions).map(([field, options]) => (
        <fieldset key={field}>
          <legend>
            {names[field]} <b>{label(options[value[field]])}</b>
          </legend>
          <div className={'featurePick ' + field}>
            {Object.entries(options).map(([key, option]) => {
              const selected = value[field] === key
              const title = label(option)
              return (
                <button
                  key={key}
                  aria-pressed={selected}
                  title={title}
                  aria-label={names[field] + ' · ' + title}
                  onClick={() => change({ ...value, [field]: key })}
                >
                  {field === 'coat' ? (
                    <i
                      style={{
                        '--fur': option[3] || fur[0] || '#966f58',
                        '--shade': option[1] || fur[2] || '#382332',
                        '--tip': option[5] || fur[3] || '#ffe4b9',
                      }}
                    >
                      {selected && <Check size={18} />}
                    </i>
                  ) : field === 'eyes' ? (
                    <i style={{ '--iris': option[1] || '#6d473d' }} />
                  ) : (
                    <>
                      <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden>
                        <path
                          d={symbols[key]}
                          fillRule="evenodd"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="1.25"
                        />
                      </svg>
                      {title}
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </fieldset>
      ))}
      <small>Each animal remembers its own look. Choose Wear look to save.</small>
    </div>
  )
}
