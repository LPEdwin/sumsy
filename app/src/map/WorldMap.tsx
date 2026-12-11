import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react'
import { canOpenLesson, type Profile } from '../app/profile'
import type { LessonData } from '../lessons/lessons'
import { WeekMap } from './WeekMap'

type Props = {
  lessons: LessonData[]
  profile: Profile
  today: string
  initialWeek?: MapWeek
  onOpen: (lesson: LessonData) => void
  onOpenStats: (week: MapWeek) => void
}

export type Station = {
  day: number
  lesson: LessonData | undefined
  status: 'Gesperrt' | 'Geschafft' | 'Fortsetzen' | 'Spielen'
}

export type MapWeek = 1 | 2

type Swipe = {
  id: number
  x: number
  y: number
  height: number
  startWeek: MapWeek
  startOffset: number | null
}

const daysPerWeek = 7
const stationCount = daysPerWeek * 2

function offsetForWeek(week: MapWeek) {
  return week === 1 ? 0 : -100
}

export function WorldMap({ lessons, profile, today, initialWeek = 1, onOpen, onOpenStats }: Props) {
  const [week, setWeek] = useState(initialWeek)
  const map = useRef<HTMLDivElement>(null)
  const swipe = useRef<Swipe | null>(null)
  const settlingTo = useRef<MapWeek | null>(null)
  const suppressClick = useRef(false)
  const pageOffset = useMotionValue(offsetForWeek(initialWeek))
  const trackY = useTransform(pageOffset, (offset) => `${offset}%`)
  const firstWeekShade = useTransform(pageOffset, [-100, 0], [0.18, 0])
  const secondWeekShade = useTransform(pageOffset, [-100, 0], [0, 0.18])
  const edgeShadow = useTransform(pageOffset, [-100, -90, -10, 0], [0, 1, 1, 0])
  const reducedMotion = useReducedMotion()
  const stations = Array.from({ length: stationCount }, (_, index): Station => {
    const day = index + 1
    const lesson = lessons.find((item) => item.day === day)
    if (profile.completed[day]) return { day, lesson, status: 'Geschafft' }
    if (!lesson || !canOpenLesson(day, profile, today)) return { day, lesson, status: 'Gesperrt' }
    return { day, lesson, status: profile.progress?.day === day ? 'Fortsetzen' : 'Spielen' }
  })

  useEffect(() => {
    map.current?.querySelector<HTMLElement>(`#week-${week}-heading`)?.focus({ preventScroll: true })
  }, [week])

  useEffect(() => () => pageOffset.stop(), [pageOffset])

  function settle(nextWeek: MapWeek, fromSwipe = false) {
    swipe.current = null
    if (settlingTo.current === nextWeek) return

    const target = offsetForWeek(nextWeek)
    const remaining = Math.abs(target - pageOffset.get())
    if (remaining === 0 || (reducedMotion && !fromSwipe)) {
      settlingTo.current = null
      pageOffset.jump(target)
      setWeek(nextWeek)
      return
    }

    settlingTo.current = nextWeek
    void animate(pageOffset, target, {
      type: 'tween',
      duration: reducedMotion ? 0.15 : 0.2 + 0.22 * remaining / 100,
      ease: 'easeOut',
      onComplete: () => {
        if (settlingTo.current !== nextWeek) return
        settlingTo.current = null
        setWeek(nextWeek)
      },
    })
  }

  function cancelSwipe() {
    const activeSwipe = swipe.current
    swipe.current = null
    if (activeSwipe && activeSwipe.startOffset !== null) settle(activeSwipe.startWeek, true)
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) {
      cancelSwipe()
      return
    }
    if (event.button !== 0) return

    suppressClick.current = false
    swipe.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      height: event.currentTarget.clientHeight,
      startWeek: settlingTo.current ?? week,
      startOffset: null,
    }
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const activeSwipe = swipe.current
    if (!activeSwipe || activeSwipe.id !== event.pointerId) return

    const deltaY = event.clientY - activeSwipe.y
    if (activeSwipe.startOffset === null) {
      const horizontalDistance = Math.abs(event.clientX - activeSwipe.x)
      const verticalDistance = Math.abs(deltaY)
      if (Math.max(horizontalDistance, verticalDistance) < 8) return

      suppressClick.current = true
      if (verticalDistance <= horizontalDistance) {
        swipe.current = null
        return
      }

      settlingTo.current = null
      pageOffset.stop()
      activeSwipe.startOffset = pageOffset.get()
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    const offset = activeSwipe.startOffset + (deltaY / activeSwipe.height) * 100
    pageOffset.set(Math.max(-100, Math.min(0, offset)))
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const activeSwipe = swipe.current
    if (!activeSwipe || activeSwipe.id !== event.pointerId) return
    swipe.current = null
    if (activeSwipe.startOffset === null) return

    // Let a quick flick count for at most another fifth of the screen.
    const flickDistance = pageOffset.getVelocity() * 0.18
    const projectedOffset = pageOffset.get() + Math.max(-20, Math.min(20, flickDistance))
    const fromWeek = activeSwipe.startWeek
    const otherWeek = fromWeek === 1 ? 2 : 1
    const shouldTurn = fromWeek === 1 ? projectedOffset <= -25 : projectedOffset >= -75
    settle(shouldTurn ? otherWeek : fromWeek, true)
  }

  function turnWithWheel(event: WheelEvent<HTMLDivElement>) {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    const nextWeek = event.deltaY > 0 ? 2 : 1
    if (nextWeek !== (settlingTo.current ?? week)) settle(nextWeek)
  }

  function turnWithKey(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case 'ArrowDown':
      case 'PageDown':
        event.preventDefault()
        if ((settlingTo.current ?? week) !== 2) settle(2)
        break
      case 'ArrowUp':
      case 'PageUp':
        event.preventDefault()
        if ((settlingTo.current ?? week) !== 1) settle(1)
        break
    }
  }

  return (
    <div
      ref={map}
      className="world-map"
      tabIndex={0}
      onPointerDownCapture={startSwipe}
      onPointerMoveCapture={moveSwipe}
      onPointerUpCapture={endSwipe}
      onPointerCancel={cancelSwipe}
      onClickCapture={(event) => {
        if (settlingTo.current !== null || (suppressClick.current && event.detail > 0)) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
      onWheel={turnWithWheel}
      onKeyDown={turnWithKey}
    >
      <motion.div className="world-map__pages" style={{ y: trackY }}>
        <WeekMap week={1} active={week === 1} shade={firstWeekShade} stations={stations.slice(0, daysPerWeek)} onOpen={onOpen} />
        <WeekMap week={2} active={week === 2} shade={secondWeekShade} stations={stations.slice(daysPerWeek)} onOpen={onOpen} />
        <motion.div className="world-map__edge-shadow" style={{ opacity: edgeShadow }} aria-hidden="true" />
      </motion.div>
      <button type="button" className="world-map__stats" aria-label="Statistik" title="Statistik" onClick={() => onOpenStats(week)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20h16M7 16v-4m5 4V8m5 8V4" />
        </svg>
      </button>
    </div>
  )
}
