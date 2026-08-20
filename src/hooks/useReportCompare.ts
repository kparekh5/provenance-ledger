import { useCallback, useState } from 'react'
import type { ChangeClassification } from '../lib/classify'
import { classifyHunk } from '../lib/classify'
import type { ProvenanceCertificate } from '../lib/certificate'
import { buildCertificate, downloadCertificate } from '../lib/certificate'
import type { DiffToken } from '../lib/diff'
import { diffWords } from '../lib/diff'
import type { DiffHunk } from '../lib/hunks'
import { groupIntoHunks } from '../lib/hunks'
import { seedAiDraft, seedOfficerFinal } from '../lib/seedData'
import type { DiffStats } from '../lib/stats'
import { computeDiffStats } from '../lib/stats'

export interface ClassifiedHunk {
  hunk: DiffHunk
  classification: ChangeClassification
}

export interface CompareResult {
  diff: DiffToken[]
  stats: DiffStats
  hunks: ClassifiedHunk[]
  materialCount: number
  styleCount: number
}

function runCompare(aiDraft: string, officerFinal: string): CompareResult {
  const diff = diffWords(aiDraft, officerFinal)
  const stats = computeDiffStats(diff, aiDraft, officerFinal)
  const hunks = groupIntoHunks(diff).map((hunk) => ({
    hunk,
    classification: classifyHunk(hunk),
  }))
  const materialCount = hunks.filter((h) => h.classification === 'MATERIAL').length
  const styleCount = hunks.length - materialCount

  return { diff, stats, hunks, materialCount, styleCount }
}

/**
 * Owns the full compare -> classify -> certify workflow so <App> stays a
 * thin layout shell. Runs an initial compare against the seeded text on
 * mount so the demo shows real results with zero clicks, per PRD §7.1.
 */
export function useReportCompare() {
  const [aiDraft, setAiDraft] = useState(seedAiDraft)
  const [officerFinal, setOfficerFinal] = useState(seedOfficerFinal)
  const [result, setResult] = useState<CompareResult>(() =>
    runCompare(seedAiDraft, seedOfficerFinal),
  )
  const [certificate, setCertificate] = useState<ProvenanceCertificate | null>(null)
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false)

  const compare = useCallback(() => {
    setResult(runCompare(aiDraft, officerFinal))
    setCertificate(null)
  }, [aiDraft, officerFinal])

  const generateCertificate = useCallback(async () => {
    setIsGeneratingCertificate(true)
    try {
      const cert = await buildCertificate({
        aiDraft,
        officerFinal,
        diff: result.diff,
        editPercentage: result.stats.editPercentage,
        materialChangeCount: result.materialCount,
        styleChangeCount: result.styleCount,
      })
      setCertificate(cert)
      downloadCertificate(cert)
    } finally {
      setIsGeneratingCertificate(false)
    }
  }, [aiDraft, officerFinal, result])

  return {
    aiDraft,
    setAiDraft,
    officerFinal,
    setOfficerFinal,
    result,
    compare,
    certificate,
    isGeneratingCertificate,
    generateCertificate,
  }
}
