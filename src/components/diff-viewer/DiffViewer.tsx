import type { DiffToken } from '../../lib/diff'
import { isWordToken } from '../../lib/diff'
import './diff-viewer.css'

interface DiffViewerProps {
  diff: DiffToken[]
}

export function DiffViewer({ diff }: DiffViewerProps) {
  return (
    <div className="diff-viewer card" role="group" aria-label="Word-level diff">
      <p className="diff-viewer__legend">
        <span className="diff-viewer__legend-item">
          <ins className="diff-viewer__sample diff-viewer__sample--ins">added</ins>
        </span>
        <span className="diff-viewer__legend-item">
          <del className="diff-viewer__sample diff-viewer__sample--del">removed</del>
        </span>
      </p>
      <p className="diff-viewer__text">
        {diff.map((token, index) => {
          // Whitespace-only tokens render as plain text even when
          // inserted/deleted — strikethrough/underline on bare spaces is
          // visual noise, not information.
          if (!isWordToken(token.text)) {
            return <span key={index}>{token.text}</span>
          }
          if (token.type === 'insert') {
            return (
              <ins key={index} className="diff-viewer__ins">
                {token.text}
              </ins>
            )
          }
          if (token.type === 'delete') {
            return (
              <del key={index} className="diff-viewer__del">
                {token.text}
              </del>
            )
          }
          return <span key={index}>{token.text}</span>
        })}
      </p>
    </div>
  )
}
