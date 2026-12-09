import { animate, useMotionValueEvent, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

type Props = {
  previousXp: number
  earnedXp: number
  takeaway?: string
  onContinue: () => void
}

export function LessonSummary({ previousXp, earnedXp, takeaway, onContinue }: Props) {
  const reducedMotion = useReducedMotion()
  const total = previousXp + earnedXp
  const count = useMotionValue(previousXp)
  const [visibleXp, setVisibleXp] = useState(previousXp)

  useMotionValueEvent(count, 'change', (value) => setVisibleXp(Math.round(value)))

  useEffect(() => {
    if (reducedMotion) return
    const animation = animate(count, total, { delay: 0.15, duration: 0.65, ease: 'easeOut' })
    return () => animation.stop()
  }, [count, reducedMotion, total])

  return (
    <section className="panel grid gap-5 text-center">
      <h1 className="text-3xl font-bold sm:text-4xl">Station geschafft!</h1>
      <div className="rounded-2xl bg-snow p-5">
        <p className="text-xl font-bold text-success">+{earnedXp} XP</p>
        <p className="mt-1 text-4xl font-bold tabular-nums" aria-hidden="true">{reducedMotion ? total : visibleXp} XP</p>
        <p className="sr-only">{total} XP insgesamt</p>
      </div>
      {takeaway && <p className="font-semibold">{takeaway}</p>}
      <button className="primary-button" onClick={onContinue}>Zur Karte</button>
    </section>
  )
}
