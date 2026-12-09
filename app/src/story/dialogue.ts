import introText from '../../../story/intro_text.txt?raw'
import postPuzzleText from '../../../story/post_puzzle001.txt?raw'

export type DialogueLine = { speaker: string; text: string; asksForName: boolean }

const namePrompt = '[name] '

function parseDialogue(source: string): DialogueLine[] {
  return source.trim().split(/\r?\n\s*\r?\n/).map((line) => {
    const speakerEnd = line.indexOf(': ')
    const text = line.slice(speakerEnd + 2)
    const asksForName = text.startsWith(namePrompt)
    return { speaker: line.slice(0, speakerEnd), text: asksForName ? text.slice(namePrompt.length) : text, asksForName }
  })
}

export const introDialogue = parseDialogue(introText)
export const postPuzzleDialogue = parseDialogue(postPuzzleText)
