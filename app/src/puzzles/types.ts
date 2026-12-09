export type ChoicePuzzle = {
  kind: 'choice'
  prompt: string
  options: string[]
  answer: string
  clock?: { hour: number; minute: number }
}

export type SliderPuzzle = {
  kind: 'slider'
  prompt: string
  min: number
  max: number
  start: number
  answer: number
}

export type PuzzleData = ChoicePuzzle | SliderPuzzle
