import { describe, expect, test } from 'vitest'
import { classifyHunk } from './classify'
import { diffWords } from './diff'
import { groupIntoHunks } from './hunks'
import { seedAiDraft, seedOfficerFinal } from './seedData'

// Regression test for PRD §8 / acceptance criteria: the seed pair must
// exercise all four required edit types through the real pipeline, with
// zero user typing, before anyone opens the app.
describe('seed data', () => {
  const hunks = groupIntoHunks(diffWords(seedAiDraft, seedOfficerFinal))
  const classified = hunks.map((hunk) => ({
    delete: hunk.deleteText.trim(),
    insert: hunk.insertText.trim(),
    classification: classifyHunk(hunk),
  }))

  test('flags the corrected time as MATERIAL', () => {
    // Tokens keep trailing punctuation attached ("14:32," not "14:32"),
    // since this is a word-level, not punctuation-aware, tokenizer.
    const timeChange = classified.find((c) => c.delete.startsWith('14:32'))
    expect(timeChange).toMatchObject({ classification: 'MATERIAL' })
    expect(timeChange?.insert.startsWith('14:47')).toBe(true)
  })

  test('flags the corrected surname as MATERIAL', () => {
    const nameChanges = classified.filter((c) => c.delete.includes('Reyneld'))
    expect(nameChanges.length).toBeGreaterThan(0)
    for (const change of nameChanges) {
      expect(change.insert).toContain('Reynolds')
      expect(change.classification).toBe('MATERIAL')
    }
  })

  test('flags the added exculpatory detail as MATERIAL', () => {
    const addition = classified.find((c) =>
      c.insert.includes('physically aggressive'),
    )
    expect(addition?.classification).toBe('MATERIAL')
  })

  test('flags at least three pure wording rewrites as STYLE', () => {
    const styleChanges = classified.filter((c) => c.classification === 'STYLE')
    expect(styleChanges.length).toBeGreaterThanOrEqual(3)
  })

  test('contains both MATERIAL and STYLE hunks (both flag types visible with zero typing)', () => {
    const types = new Set(classified.map((c) => c.classification))
    expect(types.has('MATERIAL')).toBe(true)
    expect(types.has('STYLE')).toBe(true)
  })
})
