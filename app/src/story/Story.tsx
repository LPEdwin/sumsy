import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { DialogueLine } from './dialogue'

type DialogueProps = {
  step: 'dialogue'
  title: string
  lines: DialogueLine[]
  name: string
  continueLabel: string
  saving?: boolean
  onName?: (name: string) => void
  onContinue: () => void
}

type Props =
  | { step: 'welcome'; onContinue: () => void }
  | DialogueProps

function Dialogue({ title, lines, name, continueLabel, saving, onName, onContinue }: DialogueProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const continueButton = useRef<HTMLButtonElement>(null)
  const line = lines[lineIndex]
  const lastLine = lineIndex === lines.length - 1
  const showNamePrompt = line.asksForName && Boolean(onName)

  useEffect(() => {
    if (!showNamePrompt) continueButton.current?.focus({ preventScroll: true })
  }, [showNamePrompt])

  function advance() {
    if (lastLine) onContinue()
    else setLineIndex(lineIndex + 1)
  }

  function submitName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement
    const playerName = input.value.trim()
    if (!playerName) {
      input.setCustomValidity('Gib bitte einen Namen ein.')
      input.reportValidity()
      return
    }
    onName?.(playerName)
    advance()
  }

  return (
    <section className="relative grid grow place-items-center py-12" aria-label={title}>
      <div className="mx-auto grid w-full max-w-xl gap-5 px-7 text-center">
        <div role="status" aria-atomic="true">
          <p className="mb-3 font-bold text-white/70">{line.speaker}</p>
          <p className="text-2xl leading-snug font-medium sm:text-3xl">{line.text.replaceAll('<NAME>', () => name)}</p>
        </div>
        {showNamePrompt && (
          <form className="mx-auto grid w-full max-w-xs gap-3" onSubmit={submitName}>
            <label className="sr-only" htmlFor="name">Dein Vorname oder Spitzname</label>
            <input
              id="name"
              name="name"
              className="min-h-12 rounded-xl border border-white/40 px-4 text-center text-lg text-white focus-visible:outline-white"
              maxLength={32}
              required
              autoComplete="given-name"
              autoFocus
              onInput={(event) => event.currentTarget.setCustomValidity('')}
            />
            <button className="primary-button">Weiter</button>
          </form>
        )}
      </div>
      {!showNamePrompt && (
        <button
          ref={continueButton}
          type="button"
          className="absolute inset-0 w-full focus-visible:-outline-offset-4 focus-visible:outline-white [-webkit-tap-highlight-color:transparent]"
          aria-label={lastLine ? continueLabel : 'Weiter'}
          disabled={saving}
          onClick={advance}
        />
      )}
    </section>
  )
}

export function Story(props: Props) {
  if (props.step === 'dialogue') return <Dialogue {...props} />

  return (
    <section className="my-auto grid justify-items-center gap-9 text-center">
      <div className="grid gap-2">
        <h1 className="text-6xl leading-none font-black tracking-tight text-accent sm:text-7xl">Sumsy</h1>
        <p className="text-lg font-bold text-muted sm:text-xl" lang="en">Gretas Christmas Edition</p>
      </div>
      <button className="primary-button w-full max-w-48 text-lg" onClick={props.onContinue}>Start</button>
    </section>
  )
}
