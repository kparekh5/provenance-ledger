import { describe, expect, test } from 'vitest'
import { buildCertificate, summarizeDiff } from './certificate'
import { diffWords } from './diff'

describe('summarizeDiff', () => {
  test('merges consecutive tokens of the same type into one entry', () => {
    const diff = diffWords('at 14:32 today', 'at 14:47 today')
    const summary = summarizeDiff(diff)
    // "at " unchanged, "14:32" deleted, "14:47" inserted, " today" unchanged
    expect(summary.map((entry) => entry.type)).toEqual([
      'unchanged',
      'delete',
      'insert',
      'unchanged',
    ])
  })

  test('returns an empty array for an empty diff', () => {
    expect(summarizeDiff([])).toEqual([])
  })
})

describe('buildCertificate', () => {
  test('assembles all required fields with correctly hex-encoded hashes', async () => {
    const aiDraft = 'The officer arrived at 14:32.'
    const officerFinal = 'The officer arrived at 14:47.'
    const diff = diffWords(aiDraft, officerFinal)

    const certificate = await buildCertificate({
      aiDraft,
      officerFinal,
      diff,
      editPercentage: 20,
      materialChangeCount: 1,
      styleChangeCount: 0,
    })

    expect(certificate.aiDraftHash).toMatch(/^[0-9a-f]{64}$/)
    expect(certificate.finalReportHash).toMatch(/^[0-9a-f]{64}$/)
    expect(certificate.aiDraftHash).not.toBe(certificate.finalReportHash)
    expect(certificate.editPercentage).toBe(20)
    expect(certificate.materialChangeCount).toBe(1)
    expect(certificate.styleChangeCount).toBe(0)
    expect(() => new Date(certificate.generatedAt).toISOString()).not.toThrow()
    expect(certificate.diffSummary.length).toBeGreaterThan(0)
  })

  test('produces valid, round-trippable JSON', async () => {
    const aiDraft = 'a b c'
    const officerFinal = 'a b d'
    const certificate = await buildCertificate({
      aiDraft,
      officerFinal,
      diff: diffWords(aiDraft, officerFinal),
      editPercentage: 33.3,
      materialChangeCount: 0,
      styleChangeCount: 1,
    })
    const roundTripped = JSON.parse(JSON.stringify(certificate))
    expect(roundTripped).toEqual(certificate)
  })
})
