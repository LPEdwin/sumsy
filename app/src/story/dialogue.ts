import introText from '../../../story/intro_text.txt?raw'
import postPuzzleText from '../../../story/post_puzzle001.txt?raw'

export type DialogueLine = { speaker: string; text: string }

function parseDialogue(source: string): DialogueLine[] {
  return source.trim().split(/\r?\n\s*\r?\n/).map((line) => {
    const speakerEnd = line.indexOf(': ')
    return { speaker: line.slice(0, speakerEnd), text: line.slice(speakerEnd + 2) }
  })
}

export const introDialogue = parseDialogue(introText)
export const postPuzzleDialogue = parseDialogue(postPuzzleText)
