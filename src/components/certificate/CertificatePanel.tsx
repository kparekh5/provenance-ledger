import type { ProvenanceCertificate } from '../../lib/certificate'
import { certificateFilename } from '../../lib/certificate'
import './certificate.css'

interface CertificatePanelProps {
  certificate: ProvenanceCertificate | null
  isGenerating: boolean
  onGenerate: () => void
}

export function CertificatePanel({
  certificate,
  isGenerating,
  onGenerate,
}: CertificatePanelProps) {
  return (
    <div className="certificate card">
      <div className="certificate__header">
        <div>
          <h3 className="certificate__title">Provenance Certificate</h3>
          <p className="certificate__subtitle">
            SHA-256 hashes of both full texts, timestamped and bundled with the diff
            summary — a portable artifact you could attach to a case file.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating…' : 'Generate Provenance Certificate'}
        </button>
      </div>

      {certificate && (
        <>
          <pre className="certificate__json" aria-live="polite">
            {JSON.stringify(certificate, null, 2)}
          </pre>
          <p className="certificate__downloaded">
            ✓ Downloaded as <code>{certificateFilename(certificate)}</code>
          </p>
        </>
      )}
    </div>
  )
}
