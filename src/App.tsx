import { CertificatePanel } from './components/certificate/CertificatePanel'
import { DiffViewer } from './components/diff-viewer/DiffViewer'
import { FlaggedChangesTable } from './components/flagged-changes/FlaggedChangesTable'
import { Header } from './components/header/Header'
import { ReportInput } from './components/report-input/ReportInput'
import { StatTiles } from './components/stat-tiles/StatTiles'
import { useReportCompare } from './hooks/useReportCompare'
import './App.css'

export function App() {
  const {
    aiDraft,
    setAiDraft,
    officerFinal,
    setOfficerFinal,
    result,
    compare,
    certificate,
    isGeneratingCertificate,
    generateCertificate,
  } = useReportCompare()

  return (
    <>
      <Header />
      <main className="container app-main">
        <ReportInput
          aiDraft={aiDraft}
          officerFinal={officerFinal}
          onAiDraftChange={setAiDraft}
          onOfficerFinalChange={setOfficerFinal}
          onCompare={compare}
        />

        <section aria-labelledby="results-heading" className="app-section">
          <h2 id="results-heading" className="app-section__heading">
            Diff Results
          </h2>
          <DiffViewer diff={result.diff} />
          <StatTiles
            editPercentage={result.stats.editPercentage}
            wordsAdded={result.stats.wordsAdded}
            wordsRemoved={result.stats.wordsRemoved}
          />
        </section>

        <section aria-labelledby="flagged-heading" className="app-section">
          <h2 id="flagged-heading" className="app-section__heading">
            Flagged Changes
          </h2>
          <FlaggedChangesTable hunks={result.hunks} />
        </section>

        <section aria-labelledby="certificate-heading" className="app-section">
          <h2 id="certificate-heading" className="app-section__heading">
            Certificate
          </h2>
          <CertificatePanel
            certificate={certificate}
            isGenerating={isGeneratingCertificate}
            onGenerate={generateCertificate}
          />
        </section>
      </main>
      <footer className="app-footer">
        <div className="container">
          Built as a portfolio demonstration in response to EFF's Draft One transparency
          findings. Not affiliated with or endorsed by Axon.
        </div>
      </footer>
    </>
  )
}
