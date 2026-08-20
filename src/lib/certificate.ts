import type { DiffToken, DiffTokenType } from './diff'
import { sha256Hex } from './hash'

export interface DiffSummaryEntry {
  type: DiffTokenType
  text: string
}

export interface ProvenanceCertificate {
  generatedAt: string
  aiDraftHash: string
  finalReportHash: string
  editPercentage: number
  materialChangeCount: number
  styleChangeCount: number
  diffSummary: DiffSummaryEntry[]
}

/** Collapses consecutive same-type diff tokens into one summary entry so
 * the certificate reads as prose runs ("deleted: 14:32") rather than a
 * token-per-word list. */
export function summarizeDiff(diff: DiffToken[]): DiffSummaryEntry[] {
  const summary: DiffSummaryEntry[] = []
  for (const token of diff) {
    const last = summary[summary.length - 1]
    if (last && last.type === token.type) {
      last.text += token.text
    } else {
      summary.push({ type: token.type, text: token.text })
    }
  }
  return summary
}

export interface BuildCertificateInput {
  aiDraft: string
  officerFinal: string
  diff: DiffToken[]
  editPercentage: number
  materialChangeCount: number
  styleChangeCount: number
}

export async function buildCertificate(
  input: BuildCertificateInput,
): Promise<ProvenanceCertificate> {
  const [aiDraftHash, finalReportHash] = await Promise.all([
    sha256Hex(input.aiDraft),
    sha256Hex(input.officerFinal),
  ])

  return {
    generatedAt: new Date().toISOString(),
    aiDraftHash,
    finalReportHash,
    editPercentage: input.editPercentage,
    materialChangeCount: input.materialChangeCount,
    styleChangeCount: input.styleChangeCount,
    diffSummary: summarizeDiff(input.diff),
  }
}

/** Triggers a client-side download of the certificate — a Blob + object
 * URL + synthetic <a download>, no server round trip. */
export function downloadCertificate(certificate: ProvenanceCertificate): void {
  const json = JSON.stringify(certificate, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const unixTimestamp = Math.floor(Date.now() / 1000)

  const link = document.createElement('a')
  link.href = url
  link.download = `provenance-certificate-${unixTimestamp}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
