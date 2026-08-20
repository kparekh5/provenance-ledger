import type { DiffHunk } from './hunks'

export type ChangeClassification = 'MATERIAL' | 'STYLE'

// Demo-grade regex heuristic, not NLP-grade — intentional for a portfolio
// prototype. A real system would use NER, not string matching, to tell a
// name from an ordinary capitalized word. See PRD §13 assumptions.
const NUMBER_PATTERN = /\d/
const TIME_PATTERN = /\b\d{1,2}:\d{2}\b/
const DATE_SLASH_PATTERN = /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/
const MONTH_PATTERN =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/i
const CAPITALIZED_WORD_PATTERN = /\b[A-Z][a-zA-Z]*\b/g
// Titles/abbreviations whose period is not a sentence boundary — without
// this, "Mr. Reyneld" reads as sentence-initial and the surname change
// underneath it gets discounted as ordinary capitalization.
const ABBREVIATION_PATTERN = /\b(Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|Capt|Sgt|Lt)\.$/

/**
 * Classifies a single diff hunk as MATERIAL (a fact: number, date/time, or
 * proper-noun-shaped token) or STYLE (wording only).
 *
 * A capitalized word is treated as a name/place proxy *unless* it's the
 * only capitalized word in the hunk and the hunk sits at the very start of
 * a sentence — that's ordinary sentence-initial capitalization, not a
 * proper noun.
 */
export function classifyHunk(hunk: DiffHunk): ChangeClassification {
  const combined = `${hunk.deleteText} ${hunk.insertText}`

  if (
    NUMBER_PATTERN.test(combined) ||
    TIME_PATTERN.test(combined) ||
    DATE_SLASH_PATTERN.test(combined) ||
    MONTH_PATTERN.test(combined)
  ) {
    return 'MATERIAL'
  }

  const capitalizedWords = combined.match(CAPITALIZED_WORD_PATTERN) ?? []
  if (capitalizedWords.length === 0) return 'STYLE'

  const precedingTrimmed = hunk.precedingContext.replace(/\s+$/, '')
  const isAtSentenceStart =
    !ABBREVIATION_PATTERN.test(precedingTrimmed) &&
    (precedingTrimmed === '' || /[.!?]$/.test(precedingTrimmed))

  // At a sentence boundary, the leading word of each side is capitalized
  // by grammar, not because it's a proper noun — discount it before
  // deciding. Any *other* capitalized word survives the filter and still
  // counts as a name/place proxy.
  const significantCapWords = isAtSentenceStart
    ? capitalizedWords.filter(
        (word) =>
          word !== firstWord(hunk.deleteText) && word !== firstWord(hunk.insertText),
      )
    : capitalizedWords

  return significantCapWords.length > 0 ? 'MATERIAL' : 'STYLE'
}

function firstWord(text: string): string | null {
  const match = text.trim().match(/^[A-Za-z]+/)
  return match ? match[0] : null
}
