import { useState, type FormEvent } from 'react'
import type { DialogueLine } from './dialogue'

type DialogueProps = {
  step: 'dialogue'
  title: string
  lines: DialogueLine[]
  name: string
  continueLabel: string
  saving?: boolean
  onContinue: () => void
}

type Props =
  | { step: 'welcome'; onContinue: () => void }
  | { step: 'name'; onContinue: (name: string) => void }
  | DialogueProps

function Dialogue({ title, lines, name, continueLabel, saving, onContinue }: DialogueProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const line = lines[lineIndex]
  const lastLine = lineIndex === lines.length - 1

  return (
    <section className="panel grid gap-5">
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <div className="min-h-32 rounded-2xl border border-line p-4" role="status" aria-atomic="true">
        <p className="mb-1 font-bold text-muted">{line.speaker}</p>
        <p className="text-lg font-medium">{line.text.replaceAll('<NAME>', () => name)}</p>
      </div>
      <button
        className="primary-button"
        disabled={saving}
        onClick={() => lastLine ? onContinue() : setLineIndex(lineIndex + 1)}
      >
        {lastLine ? continueLabel : 'Weiter'}
      </button>
    </section>
  )
}

export function Story(props: Props) {
  function submitName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (props.step !== 'name') return

    const name = new FormData(event.currentTarget).get('name')?.toString().trim()
    if (name) props.onContinue(name)
    else {
      const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement
      input.setCustomValidity('Gib bitte einen Namen ein.')
      input.reportValidity()
    }
  }

  if (props.step === 'dialogue') return <Dialogue {...props} />

  if (props.step === 'name') {
    return (
      <form className="panel grid gap-5" onSubmit={submitName}>
        <h1 className="text-3xl">Wie heißt du?</h1>
        <label className="grid gap-2 font-semibold" htmlFor="name">
          Dein Vorname oder Spitzname
          <input
            id="name"
            name="name"
            className="min-h-12 rounded-xl border border-line bg-white px-4 font-normal"
            maxLength={32}
            required
            autoComplete="given-name"
            onInput={(event) => event.currentTarget.setCustomValidity('')}
          />
        </label>
        <button className="primary-button">Weiter</button>
      </form>
    )
  }

  return (
    <section className="panel mx-auto grid w-full max-w-xl justify-items-center gap-8 py-9 text-center sm:px-12 sm:py-12">
      <div className="winter-illustration" aria-hidden="true"><span className="snowflake">❄</span></div>
      <div className="grid gap-2">
        <h1 className="text-6xl leading-none font-black tracking-tight text-accent sm:text-7xl">Sumsy</h1>
        <p className="text-lg font-bold text-muted sm:text-xl" lang="en">Gretas Christmas Edition</p>
      </div>
      <button className="primary-button w-full max-w-xs" lang="en" onClick={props.onContinue}>Tap to start</button>
    </section>
  )
}
