import { AnimatePresence, motion } from 'motion/react'
import { Puzzle } from '../puzzles/Puzzle'
import type { LessonData } from './lessons'

type Props = {
  data: LessonData
  questionIndex: number
  saving: boolean
  onAdvance: () => void
  onBack: () => void
}

export function Lesson({ data, questionIndex, saving, onAdvance, onBack }: Props) {
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className="text-button" onClick={onBack} disabled={saving}>Zur Karte</button>
        <p className="font-semibold text-muted">Aufgabe {questionIndex + 1} von {data.puzzles.length}</p>
      </div>
      <header className="grid gap-3">
        <h1 className="text-3xl font-bold sm:text-4xl">{data.title}</h1>
        <progress className="h-2 w-full" aria-label="Gelöste Aufgaben" value={questionIndex} max={data.puzzles.length} />
      </header>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={questionIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
          <Puzzle data={data.puzzles[questionIndex]} onSolved={onAdvance} saving={saving} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
