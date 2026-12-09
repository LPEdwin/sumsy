import { canOpenLesson, totalXp, type Profile } from '../app/profile'
import type { LessonData } from '../lessons/lessons'

type Props = {
  lessons: LessonData[]
  profile: Profile
  today: string
  onOpen: (lesson: LessonData) => void
}

const stationCount = 14

export function WorldMap({ lessons, profile, today, onOpen }: Props) {
  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Dein Winterpfad</h1>
          <p className="mt-2 text-muted">Hallo, {profile.name}! Pro Station warten fünf Rätsel auf dich.</p>
        </div>
        <p className="rounded-full bg-white px-4 py-2 font-bold text-accent">{totalXp(profile)} XP</p>
      </header>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Stationen">
        {Array.from({ length: stationCount }, (_, index) => {
          const day = index + 1
          const lesson = lessons.find((item) => item.day === day)
          const completed = Boolean(profile.completed[day])
          const available = Boolean(lesson && canOpenLesson(day, profile, today) && !completed)
          const inProgress = profile.progress?.day === day
          const title = lesson?.title ?? `Station ${day}`
          let status = 'Gesperrt'
          if (completed) status = 'Geschafft'
          if (available) status = inProgress ? 'Fortsetzen' : 'Spielen'

          return (
            <li key={day}>
              <button
                className="station h-full w-full"
                disabled={!available}
                onClick={() => lesson && onOpen(lesson)}
              >
                {lesson && <span className="text-sm font-semibold text-muted">Station {day}</span>}
                <span className="leading-tight font-bold">{title}</span>
                <span className={completed ? 'text-sm text-success' : 'text-sm text-muted'}>{status}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
