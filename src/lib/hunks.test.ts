import { describe, expect, test } from 'vitest'
import { diffWords } from './diff'
import { groupIntoHunks } from './hunks'

describe('groupIntoHunks', () => {
  test('produces no hunks when nothing changed', () => {
    const text = 'The officer arrived on scene.'
    const hunks = groupIntoHunks(diffWords(text, text))
    expect(hunks).toEqual([])
  })

  test('groups a single-word replacement into one hunk', () => {
    const hunks = groupIntoHunks(diffWords('at 14:32 today', 'at 14:47 today'))
    expect(hunks).toHaveLength(1)
    // Whitespace is interchangeable to the LCS, so the shared space around
    // the changed word may land on either side of the hunk boundary —
    // what matters is the words themselves, not which space absorbed it.
    expect(hunks[0].deleteText.trim()).toBe('14:32')
    expect(hunks[0].insertText.trim()).toBe('14:47')
  })

  test('captures the text preceding a hunk for sentence-start detection', () => {
    const hunks = groupIntoHunks(
      diffWords('Officer Reyneld arrived.', 'Officer Reynolds arrived.'),
    )
    expect(hunks).toHaveLength(1)
    expect(hunks[0].precedingContext).toBe('Officer ')
  })

  test('splits two edits separated by unchanged words into separate hunks', () => {
    const hunks = groupIntoHunks(
      diffWords(
        'Officer Reyneld left at 14:32.',
        'Officer Reynolds left at 14:47.',
      ),
    )
    expect(hunks).toHaveLength(2)
  })

  test('a pure insertion with no deletion counterpart is one hunk', () => {
    const hunks = groupIntoHunks(
      diffWords(
        'The officer left the scene.',
        'The officer quickly left the scene.',
      ),
    )
    expect(hunks).toHaveLength(1)
    expect(hunks[0].deleteText.trim()).toBe('')
    expect(hunks[0].insertText.trim()).toBe('quickly')
  })
})
