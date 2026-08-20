import './stat-tiles.css'

interface StatTilesProps {
  editPercentage: number
  wordsAdded: number
  wordsRemoved: number
}

export function StatTiles({ editPercentage, wordsAdded, wordsRemoved }: StatTilesProps) {
  return (
    <dl className="stat-tiles">
      <div className="stat-tile card">
        <dt className="stat-tile__label">Edit %</dt>
        <dd className="stat-tile__value stat-tile__value--accent">
          {editPercentage.toFixed(1)}%
        </dd>
      </div>
      <div className="stat-tile card">
        <dt className="stat-tile__label">Words Added</dt>
        <dd className="stat-tile__value stat-tile__value--insert">+{wordsAdded}</dd>
      </div>
      <div className="stat-tile card">
        <dt className="stat-tile__label">Words Removed</dt>
        <dd className="stat-tile__value stat-tile__value--delete">−{wordsRemoved}</dd>
      </div>
    </dl>
  )
}
