import type { PuzzleData } from '../puzzles/types'

export type LessonData = {
  day: number
  title: string
  xp: number
  puzzles: PuzzleData[]
  takeaway?: string
}

const memoryWord = 'Schneeflocke'

export const lessons: LessonData[] = [
  {
    day: 1,
    title: 'Die erste Spur',
    xp: 25,
    takeaway: `Merke dir das Wort „${memoryWord}“ für morgen.`,
    puzzles: [
      { kind: 'choice', prompt: 'Was ist 7 + 5?', options: ['11', '12', '13'], answer: '12' },
      { kind: 'slider', prompt: 'Schiebe den Regler auf 9.', min: 0, max: 12, start: 0, answer: 9 },
      {
        kind: 'choice', prompt: 'Wie spät ist es?', options: ['2:30 Uhr', '3:00 Uhr', '3:30 Uhr'],
        answer: '3:30 Uhr', clock: { hour: 3, minute: 30 },
      },
      { kind: 'choice', prompt: 'Von 15 Schneebällen schmelzen 6. Wie viele bleiben?', options: ['7', '9', '11'], answer: '9' },
      {
        kind: 'choice', prompt: 'Zwei Kinder haben zusammen 10 Kekse. Mia hat zwei mehr als Ben. Wie viele hat Mia?',
        options: ['5', '6', '7'], answer: '6',
      },
    ],
  },
  {
    day: 2,
    title: 'Am Eisteich',
    xp: 25,
    puzzles: [
      { kind: 'choice', prompt: 'Welches Wort solltest du dir merken?', options: ['Eiszapfen', memoryWord, 'Schneeball'], answer: memoryWord },
      { kind: 'slider', prompt: 'Wie viel ist 5 + 6? Schiebe den Regler auf die Zahl.', min: 0, max: 15, start: 0, answer: 11 },
      {
        kind: 'choice', prompt: 'Wie spät ist es?', options: ['8:00 Uhr', '9:00 Uhr', '9:30 Uhr'],
        answer: '9:00 Uhr', clock: { hour: 9, minute: 0 },
      },
      { kind: 'choice', prompt: 'Vier Schlitten haben je zwei Kufen. Wie viele Kufen sind das?', options: ['6', '8', '10'], answer: '8' },
      {
        kind: 'choice', prompt: 'Drei Spuren haben je zwei Abdrücke. Auf jeder Spur schneit ein Abdruck zu. Wie viele siehst du noch?',
        options: ['2', '3', '4'], answer: '3',
      },
    ],
  },
]
