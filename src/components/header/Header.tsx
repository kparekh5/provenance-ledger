import './header.css'

const EFF_ARTICLE_URL =
  'https://www.eff.org/deeplinks/2025/07/axons-draft-one-designed-defy-transparency'

export function Header() {
  return (
    <header className="header-banner">
      <div className="container header-banner__inner">
        <div className="header-banner__mast">
          <span className="kicker">Case File · Provenance Tool</span>
          <h1 className="header-banner__title">Draft-One Audit Trail</h1>
        </div>
        <p className="header-banner__statement">
          Axon's Draft One deletes the original AI draft on export — EFF found there's no
          way to prove what the AI wrote vs. what the officer changed.{' '}
          <a
            href={EFF_ARTICLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="header-banner__link"
          >
            Read the EFF investigation ↗
          </a>
          <br />
          This tool fixes that.
        </p>
        <p className="header-banner__disclaimer">
          Standalone demonstration — no connection to Axon systems. SHA-256 hashing shown
          here is provenance evidence, not a legal-grade chain-of-custody mechanism.
        </p>
      </div>
    </header>
  )
}
