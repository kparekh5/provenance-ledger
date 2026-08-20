/**
 * Word-level diff via longest common subsequence (LCS).
 *
 * Hand-rolled on purpose — the PRD calls for zero external dependencies and
 * zero network requests at runtime, so this avoids pulling in a diff library.
 */

export type DiffTokenType = 'insert' | 'delete' | 'unchanged'

export interface DiffToken {
  type: DiffTokenType
  text: string
}

/**
 * Splits text into alternating word / whitespace-run tokens, e.g.
 * "the cat" -> ["the", " ", "cat"]. Keeping whitespace as its own token
 * (rather than trimming it) lets the diff reconstruct original spacing
 * exactly instead of collapsing runs of spaces/newlines.
 */
export function tokenize(text: string): string[] {
  return text.match(/\S+|\s+/g) ?? []
}

/** True for tokens that carry at least one non-whitespace character. */
export function isWordToken(token: string): boolean {
  return /\S/.test(token)
}

/**
 * Word-level diff between two texts. Returns a flat sequence of tokens
 * (words and whitespace runs) each tagged as unchanged, inserted, or
 * deleted, in reading order — inserts and deletes are never reordered
 * relative to each other, so a "replace" always renders as delete(s)
 * immediately followed by insert(s).
 */
export function diffWords(original: string, revised: string): DiffToken[] {
  const a = tokenize(original)
  const b = tokenize(revised)
  return diffTokenArrays(a, b)
}

/**
 * Core LCS diff over pre-tokenized arrays. Exported separately from
 * diffWords so tests can exercise the algorithm directly on small token
 * arrays without going through tokenize().
 */
export function diffTokenArrays(a: string[], b: string[]): DiffToken[] {
  const n = a.length
  const m = b.length

  // dp[i][j] = length of the LCS of a[i..n) and b[j..m).
  // Built bottom-up (from the empty suffixes outward) so it can be walked
  // forward afterwards to recover an in-order edit script.
  const dp: Uint32Array[] = new Array(n + 1)
  for (let i = 0; i <= n; i++) dp[i] = new Uint32Array(m + 1)

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }

  const result: DiffToken[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      result.push({ type: 'unchanged', text: a[i] })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'delete', text: a[i] })
      i++
    } else {
      result.push({ type: 'insert', text: b[j] })
      j++
    }
  }
  while (i < n) {
    result.push({ type: 'delete', text: a[i] })
    i++
  }
  while (j < m) {
    result.push({ type: 'insert', text: b[j] })
    j++
  }

  return result
}
