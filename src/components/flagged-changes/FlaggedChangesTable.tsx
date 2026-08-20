import type { ClassifiedHunk } from '../../hooks/useReportCompare'
import './flagged-changes.css'

interface FlaggedChangesTableProps {
  hunks: ClassifiedHunk[]
}

function hunkLabel(deleteText: string, insertText: string): { from: string; to: string } {
  return { from: deleteText.trim(), to: insertText.trim() }
}

export function FlaggedChangesTable({ hunks }: FlaggedChangesTableProps) {
  if (hunks.length === 0) {
    return (
      <div className="flagged-changes card flagged-changes--empty">
        No changes detected between the two reports.
      </div>
    )
  }

  return (
    <div className="flagged-changes card">
      <div className="flagged-changes__scroll">
        <table className="flagged-changes__table">
          <caption className="visually-hidden">
            Flagged changes between the AI draft and the officer's final report
          </caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Removed</th>
              <th scope="col">Added</th>
              <th scope="col">Classification</th>
            </tr>
          </thead>
          <tbody>
            {hunks.map(({ hunk, classification }, index) => {
              const { from, to } = hunkLabel(hunk.deleteText, hunk.insertText)
              return (
                <tr key={index}>
                  <td className="flagged-changes__index">{index + 1}</td>
                  <td>
                    {from ? (
                      <del className="flagged-changes__del">{from}</del>
                    ) : (
                      <span className="flagged-changes__muted">—</span>
                    )}
                  </td>
                  <td>
                    {to ? (
                      <ins className="flagged-changes__ins">{to}</ins>
                    ) : (
                      <span className="flagged-changes__muted">—</span>
                    )}
                  </td>
                  <td>
                    {classification === 'MATERIAL' ? (
                      <span className="badge badge-material">⚠ Material</span>
                    ) : (
                      <span className="badge badge-style">Style</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
