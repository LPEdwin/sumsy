import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Lesson } from '../lessons/Lesson'
import { lessons, type LessonData } from '../lessons/lessons'
import { LessonSummary } from '../lessons/LessonSummary'
import { WorldMap } from '../map/WorldMap'
import { BridgePuzzle } from '../puzzles/bridge/BridgePuzzle'
import { introDialogue, postPuzzleDialogue } from '../story/dialogue'
import { Story } from '../story/Story'
import { canOpenLesson, loadProfile, localDate, saveProfile, totalXp, type Profile } from './profile'

type View =
  | { kind: 'welcome' | 'name' | 'map' }
  | { kind: 'intro-story' | 'bridge' | 'post-puzzle'; name: string }
  | { kind: 'lesson'; data: LessonData }
  | { kind: 'summary'; data: LessonData; previousXp: number }

export function App() {
  const [profile, setProfile] = useState<Profile>()
  const [view, setView] = useState<View>({ kind: 'welcome' })
  const [today, setToday] = useState(localDate)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const saveInProgress = useRef(false)
  const viewContainer = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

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

  function openMap() {
    setToday(localDate())
    setError('')
    setView({ kind: 'map' })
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
    if (!profile) return error ? null : <p role="status">Sumsy lädt …</p>

    switch (view.kind) {
      case 'welcome':
        return <Story step="welcome" onContinue={() => setView({ kind: 'name' })} />
      case 'name':
        return <Story step="name" onContinue={(name) => setView({ kind: 'intro-story', name })} />
      case 'intro-story':
        return <Story
          step="dialogue"
          title="Eine Stimme im Schnee"
          lines={introDialogue}
          name={view.name}
          continueLabel="Zur Brücke"
          onContinue={() => setView({ kind: 'bridge', name: view.name })}
        />
      case 'bridge':
        return <BridgePuzzle onSolved={() => setView({ kind: 'post-puzzle', name: view.name })} />
      case 'post-puzzle':
        return <Story
          step="dialogue"
          title="Auf der anderen Seite"
          lines={postPuzzleDialogue}
          name={view.name}
          continueLabel="Zur Karte"
          saving={saving}
          onContinue={() => void save({ ...profile, name: view.name }, { kind: 'map' })}
        />
      case 'map':
        return <WorldMap lessons={lessons} profile={profile} today={today} onOpen={openLesson} />
      case 'lesson': {
        const questionIndex = profile.progress?.day === view.data.day ? profile.progress.questionIndex : 0
        return <Lesson
          data={view.data}
          questionIndex={questionIndex}
          saving={saving}
          onBack={openMap}
          onAdvance={() => advanceLesson(view.data, questionIndex)}
        />
      }
      case 'summary':
        return <LessonSummary previousXp={view.previousXp} earnedXp={view.data.xp} takeaway={view.data.takeaway} onContinue={openMap} />
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col px-4 py-5 sm:px-8 sm:py-9">
      {view.kind !== 'welcome' && <div className="mb-6 text-2xl font-black tracking-tight text-accent">Sumsy</div>}
      {error && <p className="mb-4 rounded-xl bg-white p-3 font-semibold text-error" role="alert">{error}</p>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={profile ? view.kind : 'loading'}
          ref={viewContainer}
          className={profile && view.kind === 'welcome' ? 'grid grow items-center' : undefined}
          initial={{ opacity: 0 }}
          animate="visible"
          variants={{ visible: { opacity: 1 } }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          onAnimationComplete={(animation) => {
            if (animation !== 'visible') return
            const heading = viewContainer.current?.querySelector('h1')
            heading?.setAttribute('tabindex', '-1')
            heading?.focus()
          }}
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </main>
  )
}
