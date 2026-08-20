import { describe, expect, test } from 'vitest'
import { diffWords } from './diff'
import { computeDiffStats } from './stats'

describe('computeDiffStats', () => {
  test('reports zero edit percentage for identical text', () => {
    const text = 'The officer left the scene at 15:10.'
    const stats = computeDiffStats(diffWords(text, text), text, text)
    expect(stats).toEqual({ editPercentage: 0, wordsAdded: 0, wordsRemoved: 0 })
  })

  test('counts one word added and one word removed for a single-word replacement', () => {
    const original = 'at 14:32 today'
    const revised = 'at 14:47 today'
    const stats = computeDiffStats(diffWords(original, revised), original, revised)
    expect(stats.wordsAdded).toBe(1)
    expect(stats.wordsRemoved).toBe(1)
  })

  test('edit percentage is relative to the longer text and rounded to one decimal', () => {
    // 4-word original, one word swapped for one word -> 2 changed / 4 = 50.0%
    const original = 'one two three four'
    const revised = 'one two three FOUR-CHANGED'
    const stats = computeDiffStats(diffWords(original, revised), original, revised)
    expect(stats.editPercentage).toBe(50)
  })

  test('does not count whitespace tokens as words', () => {
    const original = 'a  b'
    const revised = 'a b'
    const stats = computeDiffStats(diffWords(original, revised), original, revised)
    expect(stats.wordsAdded).toBe(0)
    expect(stats.wordsRemoved).toBe(0)
  })
})
