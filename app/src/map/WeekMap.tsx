import { motion, type MotionValue } from 'motion/react'
import { useId } from 'react'
import type { LessonData } from '../lessons/lessons'
import winterScene from './winter-scene.svg'
import type { Station } from './WorldMap'
import './week-map.css'

// Coordinates follow the scene's 1086 × 1448 viewBox.
const stopPositions = [
  [508, 420],
  [738, 555],
  [352, 661],
  [735, 812],
  [372, 975],
  [727, 1082],
  [528, 1293],
]

const continuationPath = 'M518 1320c-33 42 13 61 66 78 39 13 63 28 70 70'

const statusIcons = {
  Gesperrt: 'M6 9V7a2 2 0 0 1 4 0v2m-5 0h6v4H5Z',
  Geschafft: 'm4 8 2.5 2.5L12 5',
  Fortsetzen: 'm6 4 5 4-5 4Z',
  Spielen: 'm6 4 5 4-5 4Z',
}

type Props = {
  week: 1 | 2
  active: boolean
  shade: MotionValue<number>
  stations: Station[]
  onOpen: (lesson: LessonData) => void
}

function TrailStone({ finish }: { finish: boolean }) {
  const id = useId()
  return (
    <svg className="week-map__stone" viewBox="0 0 224 150" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-stone`} x2="0" y2="1">
          <stop offset=".18" className="week-map__stone-light" />
          <stop offset=".7" className="week-map__stone-middle" />
          <stop offset="1" className="week-map__stone-dark" />
        </linearGradient>
        <linearGradient id={`${id}-snow`} x2=".18" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".57" stopColor="#f2f6ff" />
          <stop offset="1" stopColor="#c1d3f0" />
        </linearGradient>
      </defs>
      <path
        d="M12 64C21 31 58 16 107 17c55 0 90 14 104 46 12 28 8 53-11 65-19 13-51 17-86 17-43 0-80-4-98-23C3 110 3 84 12 64Z"
        fill={`url(#${id}-stone)`}
        className="week-map__stone-body"
        strokeWidth="2.5"
      />
      <path
        d="M13 57C30 24 61 6 113 7c47 0 82 15 98 44 6 10 2 20-9 17-12-4-23-15-41-17-20-4-25 8-47 8-18 0-23-10-39-8-17 1-28 15-46 17-9 1-18-1-16-11Z"
        fill={`url(#${id}-snow)`}
      />
      {finish && (
        <svg x="57" y="-63" width="110" height="100" viewBox="0 0 148 132" className="week-map__star">
          <defs>
            <linearGradient id={`${id}-star`} x1=".24" x2=".76" y2="1">
              <stop stopColor="#fff5a9" />
              <stop offset=".53" stopColor="#ffdc53" />
              <stop offset="1" stopColor="#ffb332" />
            </linearGradient>
          </defs>
          <path
            d="M64 12q10-18 20 0l15 29 32 6q19 3 7 19l-23 23 4 31q2 15-13 9l-32-14-31 14q-15 6-13-9l4-31-23-23q-12-16 7-19l32-6Z"
            fill={`url(#${id}-star)`}
            stroke="#edab39"
            strokeWidth="3"
          />
          <path d="M21 57l34-8 15-28" fill="none" stroke="#fff1a1" strokeWidth="5" strokeLinecap="round" />
          <path d="M48 72q5 11 12 0m28 0q7 11 12 0M63 87q11 13 22 0" fill="none" stroke="#653e2b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="45" cy="90" r="7" fill="#ffad71" />
          <circle cx="103" cy="90" r="7" fill="#ffad71" />
        </svg>
      )}
    </svg>
  )
}

export function WeekMap({ week, active, shade, stations, onOpen }: Props) {
  const headingId = `week-${week}-heading`

  return (
    <section className="week-map" aria-labelledby={headingId} inert={!active}>
      <div className="week-map__art">
        <img className="week-map__scene" src={`${winterScene}#panorama`} alt="" draggable={false} width="4344" height="1448" />
        {week === 1 && (
          <svg className="week-map__continuation" viewBox="0 1320 1086 128" preserveAspectRatio="none" aria-hidden="true">
            <path d={continuationPath} fill="none" stroke="#fae8d0" strokeWidth="43" />
            <path d={continuationPath} fill="none" stroke="#c9a98e" strokeWidth="7" strokeLinecap="round" strokeDasharray="27 21" />
          </svg>
        )}
        <h1 id={headingId} className="week-map__heading" tabIndex={-1}>Woche {week}</h1>
        <ol start={stations[0].day} className="week-map__stops" aria-label={`Tage in Woche ${week}`}>
          {stations.map(({ day, lesson, status }, index) => {
            const [x, y] = stopPositions[index]
            const finish = index === stopPositions.length - 1
            const label = `Tag ${day}${lesson ? `, ${lesson.title}` : ''}, ${status}`

            return (
              <li
                key={day}
                className={finish ? 'week-map__stop week-map__stop--finish' : 'week-map__stop'}
                style={{ left: `${x / 1086 * 100}%`, top: `${y / 1448 * 100}%` }}
              >
                <button
                  type="button"
                  className="week-map__button"
                  disabled={status === 'Gesperrt' || status === 'Geschafft'}
                  aria-label={label}
                  onClick={() => lesson && onOpen(lesson)}
                >
                  <TrailStone finish={finish} />
                  <span className="week-map__day">Tag {day}</span>
                  <span className="week-map__status" data-status={status} aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d={statusIcons[status]} />
                    </svg>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <motion.div className="week-map__shade" style={{ opacity: shade }} aria-hidden="true" />
    </section>
  )
}
