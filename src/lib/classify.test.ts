import { describe, expect, test } from 'vitest'
import { classifyHunk } from './classify'
import { diffWords } from './diff'
import { groupIntoHunks } from './hunks'

function classifyChange(original: string, revised: string): string[] {
  const hunks = groupIntoHunks(diffWords(original, revised))
  return hunks.map(classifyHunk)
}

describe('classifyHunk', () => {
  test('flags a corrected time as MATERIAL', () => {
    expect(classifyChange('at 14:32 today', 'at 14:47 today')).toEqual([
      'MATERIAL',
    ])
  })

  test('flags a corrected date as MATERIAL', () => {
    expect(
      classifyChange('filed on 3/4/2025 today', 'filed on 3/5/2025 today'),
    ).toEqual(['MATERIAL'])
  })

  test('flags a corrected surname (multi-word capitalized token) as MATERIAL', () => {
    expect(
      classifyChange('Officer Reyneld arrived.', 'Officer Reynolds arrived.'),
    ).toEqual(['MATERIAL'])
  })

  test('flags a pure wording rewrite with no facts as STYLE', () => {
    expect(
      classifyChange(
        'The officer made contact with the resident.',
        'The officer spoke with the resident.',
      ),
    ).toEqual(['STYLE'])
  })

  test('does not flag an ordinary sentence-initial capital as MATERIAL', () => {
    expect(
      classifyChange('The officer left the scene.', 'She left the scene.'),
    ).toEqual(['STYLE'])
  })
})
