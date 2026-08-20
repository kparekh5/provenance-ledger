import { describe, expect, test } from 'vitest'
import { diffTokenArrays, diffWords, isWordToken, tokenize } from './diff'

describe('tokenize', () => {
  test('splits words and whitespace into separate tokens', () => {
    expect(tokenize('the  cat sat')).toEqual(['the', '  ', 'cat', ' ', 'sat'])
  })

  test('returns an empty array for empty input', () => {
    expect(tokenize('')).toEqual([])
  })
})

describe('isWordToken', () => {
  test('is true for a word and false for whitespace', () => {
    expect(isWordToken('cat')).toBe(true)
    expect(isWordToken('   ')).toBe(false)
    expect(isWordToken('\n')).toBe(false)
  })
})

describe('diffTokenArrays', () => {
  test('marks identical sequences as fully unchanged', () => {
    const result = diffTokenArrays(['a', ' ', 'b'], ['a', ' ', 'b'])
    expect(result).toEqual([
      { type: 'unchanged', text: 'a' },
      { type: 'unchanged', text: ' ' },
      { type: 'unchanged', text: 'b' },
    ])
  })

  test('marks a single-token replacement as delete followed by insert', () => {
    const result = diffTokenArrays(['14:32'], ['14:47'])
    expect(result).toEqual([
      { type: 'delete', text: '14:32' },
      { type: 'insert', text: '14:47' },
    ])
  })

  test('detects a pure insertion at the end', () => {
    const result = diffTokenArrays(['a'], ['a', ' ', 'b'])
    expect(result).toEqual([
      { type: 'unchanged', text: 'a' },
      { type: 'insert', text: ' ' },
      { type: 'insert', text: 'b' },
    ])
  })

  test('detects a pure deletion at the start', () => {
    const result = diffTokenArrays(['a', ' ', 'b'], ['b'])
    expect(result).toEqual([
      { type: 'delete', text: 'a' },
      { type: 'delete', text: ' ' },
      { type: 'unchanged', text: 'b' },
    ])
  })
})

describe('diffWords', () => {
  test('round-trips: concatenating unchanged+insert tokens reproduces the revised text', () => {
    const original = 'Officer Martinez arrived at 14:32 near Elm Street.'
    const revised = 'Officer Martinez arrived at 14:47 near Elm Street, alone.'
    const tokens = diffWords(original, revised)
    const rebuiltRevised = tokens
      .filter((t) => t.type !== 'delete')
      .map((t) => t.text)
      .join('')
    const rebuiltOriginal = tokens
      .filter((t) => t.type !== 'insert')
      .map((t) => t.text)
      .join('')
    expect(rebuiltRevised).toBe(revised)
    expect(rebuiltOriginal).toBe(original)
  })

  test('a no-op diff of identical text has no inserts or deletes', () => {
    const text = 'No changes here at all.'
    const tokens = diffWords(text, text)
    expect(tokens.every((t) => t.type === 'unchanged')).toBe(true)
  })
})
