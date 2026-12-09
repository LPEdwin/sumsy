import { useId, useState } from 'react'
import { Clock } from './Clock'
import type { PuzzleData } from './types'

type Props = {
  data: PuzzleData
  onSolved: () => void
  saving?: boolean
}

export function Puzzle({ data, onSolved, saving = false }: Props) {
  const promptId = useId()
  const [answer, setAnswer] = useState<string | number | null>(data.kind === 'slider' ? data.start : null)
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null)

  function choose(value: string | number) {
    setAnswer(value)
    setFeedback(null)
  }

  function submit() {
    if (feedback === 'correct') {
      onSolved()
      return
    }

    setFeedback(answer === data.answer ? 'correct' : 'incorrect')
  }

  return (
    <section className="panel grid gap-5" aria-labelledby={promptId}>
      <h2 id={promptId} className="text-xl font-bold sm:text-2xl">{data.prompt}</h2>
      {data.kind === 'choice' ? (
        <>
          {data.clock && <Clock {...data.clock} />}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-3">
            {data.options.map((option) => (
              <button
                key={option}
                type="button"
                className="choice"
                aria-pressed={answer === option}
                disabled={feedback === 'correct'}
                onClick={() => choose(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </>
      ) : (
        <label className="grid gap-3">
          <span className="text-center text-3xl font-bold tabular-nums">{answer}</span>
          <input
            className="h-11 w-full accent-accent"
            type="range"
            min={data.min}
            max={data.max}
            value={typeof answer === 'number' ? answer : data.start}
            aria-label="Zahl wählen"
            disabled={feedback === 'correct'}
            onChange={(event) => choose(event.currentTarget.valueAsNumber)}
          />
          <span className="flex justify-between font-semibold text-muted" aria-hidden="true">
            <span>{data.min}</span><span>{data.max}</span>
          </span>
        </label>
      )}
      <p className="min-h-6 font-semibold" role="status">
        {feedback === 'correct' && <span className="text-success">Richtig!</span>}
        {feedback === 'incorrect' && <span className="text-error">Versuch es noch einmal.</span>}
      </p>
      <button className="primary-button w-full" disabled={saving || answer === null || feedback === 'incorrect'} onClick={submit}>
        {feedback === 'correct' ? 'Weiter' : 'Antwort prüfen'}
      </button>
    </section>
  )
}
