import type { DiffToken } from './diff'
import { isWordToken } from './diff'

export interface DiffStats {
  editPercentage: number
  wordsAdded: number
  wordsRemoved: number
}

function countWords(text: string): number {
  const matches = text.match(/\S+/g)
  return matches ? matches.length : 0
}

/**
 * Edit % = (words inserted + words deleted) / words in the longer of the
 * two source texts, as a percentage rounded to one decimal place.
 * Whitespace-only tokens never count as "words" on either side of the ratio.
 */
export function computeDiffStats(
  diff: DiffToken[],
  originalText: string,
  revisedText: string,
): DiffStats {
  let wordsAdded = 0
  let wordsRemoved = 0

  for (const token of diff) {
    if (!isWordToken(token.text)) continue
    if (token.type === 'insert') wordsAdded++
    else if (token.type === 'delete') wordsRemoved++
  }

  const longerWordCount = Math.max(
    countWords(originalText),
    countWords(revisedText),
  )
  const editPercentage =
    longerWordCount === 0
      ? 0
      : Math.round(((wordsAdded + wordsRemoved) / longerWordCount) * 1000) /
        10

  return { editPercentage, wordsAdded, wordsRemoved }
}
