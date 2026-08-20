import type { ChangeEvent } from 'react'
import './report-input.css'

interface ReportInputProps {
  aiDraft: string
  officerFinal: string
  onAiDraftChange: (value: string) => void
  onOfficerFinalChange: (value: string) => void
  onCompare: () => void
}

export function ReportInput({
  aiDraft,
  officerFinal,
  onAiDraftChange,
  onOfficerFinalChange,
  onCompare,
}: ReportInputProps) {
  return (
    <section className="report-input" aria-labelledby="input-heading">
      <h2 id="input-heading" className="visually-hidden">
        Report input
      </h2>
      <div className="report-input__grid">
        <label className="report-input__field">
          <span className="report-input__label">
            <span className="report-input__label-dot report-input__label-dot--ai" />
            AI Draft <em>(Original)</em>
          </span>
          <textarea
            className="report-input__textarea"
            value={aiDraft}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              onAiDraftChange(event.target.value)
            }
            spellCheck={false}
            aria-label="AI draft, original"
          />
        </label>
        <label className="report-input__field">
          <span className="report-input__label">
            <span className="report-input__label-dot report-input__label-dot--final" />
            Officer Final Report <em>(Edited)</em>
          </span>
          <textarea
            className="report-input__textarea"
            value={officerFinal}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              onOfficerFinalChange(event.target.value)
            }
            spellCheck={false}
            aria-label="Officer final report, edited"
          />
        </label>
      </div>
      <div className="report-input__actions">
        <button type="button" className="btn btn-primary" onClick={onCompare}>
          Compare Reports
        </button>
      </div>
    </section>
  )
}
