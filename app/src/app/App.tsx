import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Lesson } from '../lessons/Lesson'
import { lessons, type LessonData } from '../lessons/lessons'
import { LessonSummary } from '../lessons/LessonSummary'
import { WorldMap, type MapWeek } from '../map/WorldMap'
import { BridgePuzzle } from '../puzzles/bridge/BridgePuzzle'
import { introDialogue, postPuzzleDialogue } from '../story/dialogue'
import { Story } from '../story/Story'
import { PlayerStats } from './PlayerStats'
import { canOpenLesson, loadProfile, localDate, saveProfile, totalXp, type Profile } from './profile'

type View =
  | { kind: 'welcome' | 'intro-story' | 'bridge' | 'post-puzzle' }
  | { kind: 'map'; week?: MapWeek }
  | { kind: 'stats'; mapWeek: MapWeek }
  | { kind: 'lesson'; data: LessonData }
  | { kind: 'summary'; data: LessonData; previousXp: number }

export function App() {
  const [profile, setProfile] = useState<Profile>()
  const [view, setView] = useState<View>({ kind: 'welcome' })
  const [playerName, setPlayerName] = useState('')
  const [today, setToday] = useState(localDate)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const saveInProgress = useRef(false)
  const viewContainer = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const isDialogue = view.kind === 'intro-story' || view.kind === 'post-puzzle'
  const isFullWidth = isDialogue || view.kind === 'map'
  const contentWidth = view.kind === 'bridge' ? 'max-w-[1080px]' : 'max-w-[720px]'

  useEffect(() => {
    let active = true

    loadProfile().then((saved) => {
      if (!active) return
      if (saved.name) setView({ kind: 'map' })
      setProfile(saved)
    }).catch(() => {
      if (active) setError('Dein Spielstand konnte nicht geladen werden. Lade die Seite bitte neu.')
    })

    const refreshDate = () => setToday(localDate())
    window.addEventListener('focus', refreshDate)
    document.addEventListener('visibilitychange', refreshDate)

    return () => {
      active = false
      window.removeEventListener('focus', refreshDate)
      document.removeEventListener('visibilitychange', refreshDate)
    }
  }, [])

  async function save(nextProfile: Profile, nextView?: View) {
    if (saveInProgress.current) return

    saveInProgress.current = true
    setSaving(true)
    setError('')
    try {
      await saveProfile(nextProfile)
      setProfile(nextProfile)
      if (nextView) setView(nextView)
    } catch {
      setError('Dein Spielstand konnte nicht gespeichert werden. Versuche es bitte noch einmal.')
    } finally {
      saveInProgress.current = false
      setSaving(false)
    }
  }

  function openMap(week: MapWeek = 1) {
    setToday(localDate())
    setError('')
    setView({ kind: 'map', week })
  }

  function openLesson(data: LessonData) {
    if (!profile || profile.completed[data.day] || !canOpenLesson(data.day, profile, localDate())) return
    setView({ kind: 'lesson', data })
  }

  function advanceLesson(data: LessonData, questionIndex: number) {
    if (!profile || profile.completed[data.day]) return

    const nextIndex = questionIndex + 1
    if (nextIndex < data.puzzles.length) {
      void save({ ...profile, progress: { day: data.day, questionIndex: nextIndex } })
      return
    }

    void save({
      ...profile,
      completed: { ...profile.completed, [data.day]: { date: localDate(), xp: data.xp } },
      progress: null,
    }, { kind: 'summary', data, previousXp: totalXp(profile) })
  }

  function renderView() {
    if (!profile) return error ? null : <p role="status">Lädt …</p>

    switch (view.kind) {
      case 'welcome':
        return <Story step="welcome" onContinue={() => setView({ kind: 'intro-story' })} />
      case 'intro-story':
        return <Story
          step="dialogue"
          title="Eine Stimme im Schnee"
          lines={introDialogue}
          name={playerName}
          continueLabel="Zur Brücke"
          onName={setPlayerName}
          onContinue={() => setView({ kind: 'bridge' })}
        />
      case 'bridge':
        return <BridgePuzzle onSolved={() => setView({ kind: 'post-puzzle' })} />
      case 'post-puzzle':
        return <Story
          step="dialogue"
          title="Auf der anderen Seite"
          lines={postPuzzleDialogue}
          name={playerName}
          continueLabel="Zur Karte"
          saving={saving}
          onContinue={() => void save({ ...profile, name: playerName }, { kind: 'map' })}
        />
      case 'map':
        return <WorldMap
          lessons={lessons}
          profile={profile}
          today={today}
          initialWeek={view.week}
          onOpen={openLesson}
          onOpenStats={(mapWeek) => setView({ kind: 'stats', mapWeek })}
        />
      case 'stats':
        return <PlayerStats profile={profile} onBack={() => openMap(view.mapWeek)} />
      case 'lesson': {
        const questionIndex = profile.progress?.day === view.data.day ? profile.progress.questionIndex : 0
        return <Lesson
          data={view.data}
          questionIndex={questionIndex}
          saving={saving}
          onBack={() => openMap()}
          onAdvance={() => advanceLesson(view.data, questionIndex)}
        />
      }
      case 'summary':
        return <LessonSummary previousXp={view.previousXp} earnedXp={view.data.xp} takeaway={view.data.takeaway} onContinue={() => openMap()} />
    }
  }

  return (
    <main className="min-h-dvh bg-black">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={profile ? view.kind : 'loading'}
          ref={viewContainer}
          className={isDialogue ? 'bg-black text-white' : 'bg-snow'}
          initial={{ opacity: 0 }}
          animate="visible"
          variants={{ visible: { opacity: 1 } }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          onAnimationComplete={(animation) => {
            if (animation !== 'visible') return
            const heading = viewContainer.current?.querySelector<HTMLHeadingElement>('h1:not([inert] *)')
            if (heading) heading.tabIndex = -1
            heading?.focus({ preventScroll: true })
          }}
        >
          <div className={`mx-auto flex min-h-dvh w-full flex-col ${isFullWidth ? '' : `${contentWidth} px-4 py-5 sm:px-8 sm:py-9`}`}>
            {error && <p className="mb-4 rounded-xl bg-white p-3 font-semibold text-error" role="alert">{error}</p>}
            {renderView()}
          </div>
        </motion.div>
      </AnimatePresence>
    </main>
  )
}
