import { motion, type PanInfo } from 'motion/react'
import { useRef, useState } from 'react'
import './bridge.css'

const gapLength = 5
const plankLengths = [6, 3, 2]

type Placement = { length: number; start: number }

function overlaps(first: Placement, second: Placement) {
  return first.start < second.start + second.length && second.start < first.start + first.length
}

export function BridgePuzzle({ onSolved }: { onSolved: () => void }) {
  const [placed, setPlaced] = useState<Placement[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [feedback, setFeedback] = useState('')
  const gap = useRef<HTMLDivElement>(null)
  const firstSlot = useRef<HTMLButtonElement>(null)
  const suppressClick = useRef(false)
  const filled = placed.reduce((total, plank) => total + plank.length, 0)
  const solved = filled === gapLength

  function placePlank(length: number, start: number) {
    if (solved || placed.some((plank) => plank.length === length)) return

    if (length > gapLength) {
      setFeedback('Dieses Brett ist zu lang.')
      return
    }
    const placement = { length, start }
    if (start + length > gapLength || placed.some((plank) => overlaps(plank, placement))) {
      setFeedback('Hier ist nicht genug Platz für dieses Brett.')
      return
    }

    setPlaced([...placed, placement])
    setSelected(null)
    setFeedback('')
  }

  function dropPlank(length: number, point: PanInfo['point']) {
    const bounds = gap.current?.getBoundingClientRect()
    if (!bounds) return

    const x = point.x - window.scrollX - bounds.left
    const y = point.y - window.scrollY - bounds.top
    if (x < 0 || x > bounds.width || y < 0 || y > bounds.height) return

    const center = (x / bounds.width) * gapLength
    const start = Math.max(0, Math.min(gapLength - length, Math.round(center - length / 2)))
    placePlank(length, start)
  }

  return (
    <section className="panel grid gap-4" aria-labelledby="bridge-title">
      <header className="grid gap-2">
        <h1 id="bridge-title" className="text-3xl font-bold sm:text-4xl">Die kaputte Brücke</h1>
        <p>Zieh die passenden Bretter in die Lücke.</p>
        <p className="text-sm text-muted">Du kannst auch ein Brett und dann ein Feld antippen.</p>
      </header>

      <div className="bridge-scene">
        <div className="bridge-bank" aria-hidden="true" />
        <div className="bridge-gap" ref={gap} role="group" aria-label="Brückenlücke mit fünf Feldern">
          {Array.from({ length: gapLength }, (_, start) => (
            <button
              key={start}
              ref={start === 0 ? firstSlot : undefined}
              type="button"
              className="bridge-slot"
              style={{ gridColumn: start + 1 }}
              aria-label={`Brett ab Feld ${start + 1} ablegen`}
              disabled={selected === null || solved}
              onClick={() => { if (selected !== null) placePlank(selected, start) }}
            />
          ))}
          {placed.map(({ length, start }) => (
            <div className="bridge-plank bridge-plank--placed" key={length} style={{ gridColumn: `${start + 1} / span ${length}` }}>
              {length}
            </div>
          ))}
        </div>
        <div className="bridge-bank" aria-hidden="true"><div className="bridge-melon" /></div>
      </div>

      <div className="bridge-tray" role="group" aria-label="Bretter">
        {plankLengths.map((length) => {
          const used = placed.some((plank) => plank.length === length)
          return (
            <div className="bridge-tray-row" key={length} style={{ width: `${length / Math.max(...plankLengths) * 100}%` }}>
              {!used && (
                <motion.button
                  type="button"
                  className="bridge-plank"
                  aria-label={`Brett der Länge ${length}`}
                  aria-pressed={selected === length}
                  disabled={solved}
                  drag={!solved}
                  dragSnapToOrigin
                  dragMomentum={false}
                  whileDrag={{ zIndex: 2 }}
                  onPointerDown={() => { suppressClick.current = false }}
                  onDragStart={() => {
                    suppressClick.current = true
                    setSelected(null)
                    setFeedback('')
                  }}
                  onDragEnd={(_, info) => dropPlank(length, info.point)}
                  onClick={(event) => {
                    if (event.detail !== 0 && suppressClick.current) return
                    setSelected(length)
                    setFeedback('')
                    if (event.detail === 0) requestAnimationFrame(() => firstSlot.current?.focus())
                  }}
                >
                  {length}
                </motion.button>
              )}
            </div>
          )
        })}
      </div>

      <p className="min-h-6 font-semibold" role="status" aria-atomic="true">
        {solved ? 'Die Brücke ist repariert!' : feedback || `${filled} von ${gapLength} Feldern belegt`}
      </p>
      {solved ? (
        <button className="primary-button" onClick={onSolved}>Über die Brücke</button>
      ) : (
        <button
          className="text-button justify-self-start"
          disabled={placed.length === 0}
          onClick={() => {
            setPlaced(placed.slice(0, -1))
            setSelected(null)
            setFeedback('')
          }}
        >
          Letztes Brett zurücknehmen
        </button>
      )}
    </section>
  )
}
