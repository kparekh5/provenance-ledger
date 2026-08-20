import type { DiffToken } from './diff'
import { isWordToken } from './diff'

/** One contiguous insert/delete/replace region in a diff, plus the plain
 * text that immediately preceded it — needed by the classifier to tell
 * a sentence-initial capital from a proper noun mid-sentence. */
export interface DiffHunk {
  deleteText: string
  insertText: string
  precedingContext: string
}

/**
 * Groups a flat diff token stream into hunks: runs of insert/delete tokens,
 * with any whitespace-only unchanged tokens *between* them folded in
 * (so "14:32" -> "14:47" is one replace hunk, not two touching ones split
 * by the space around it). An unchanged word token always closes the
 * current hunk.
 */
export function groupIntoHunks(diff: DiffToken[]): DiffHunk[] {
  const hunks: DiffHunk[] = []
  let current: DiffHunk | null = null
  let context = ''
  let pendingWhitespace = ''

  for (const token of diff) {
    if (token.type !== 'unchanged') {
      if (!current) {
        current = { deleteText: '', insertText: '', precedingContext: context }
      }
      if (pendingWhitespace) {
        // Whitespace between two edit tokens belongs to whichever side it
        // came from; since it didn't change, mirror it onto both.
        current.deleteText += pendingWhitespace
        current.insertText += pendingWhitespace
        pendingWhitespace = ''
      }
      if (token.type === 'delete') current.deleteText += token.text
      else current.insertText += token.text
      continue
    }

    if (isWordToken(token.text)) {
      if (current) {
        hunks.push(current)
        current = null
      }
      pendingWhitespace = ''
      context += token.text
    } else {
      // Whitespace: hold it in case the hunk continues past it.
      pendingWhitespace += token.text
      context += token.text
    }
  }

  if (current) hunks.push(current)
  return hunks
}
