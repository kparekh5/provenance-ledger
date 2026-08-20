# Draft-One Audit Trail

**Live demo:** https://kparekh5.github.io/draft-one-audit-trail/

A client-side tool that proves, cryptographically, exactly what an AI wrote vs. what a human editor changed — the exact safeguard investigators found missing in Axon's Draft One.

![Screenshot of the diff view showing a corrected time and surname flagged as material changes](docs/screenshot.jpg)

## The problem

Axon's **Draft One** uses body-worn-camera audio to auto-generate police incident narratives, which officers then review and edit before filing. The [Electronic Frontier Foundation's investigation](https://www.eff.org/deeplinks/2025/07/axons-draft-one-designed-defy-transparency) (July 2025) found that Draft One **deletes the original AI-generated draft the moment a report is exported** — so there's no retained record of what the AI wrote versus what the officer subsequently changed. When a filed report later contains an error or a disputed fact, no one can determine whether the AI or the officer is responsible.

This is a real, cited, ongoing transparency controversy about a specific shipping product — not a hypothetical.

## What this does

Paste (or use the pre-seeded) AI draft and officer-edited final report, and it produces:

1. **A word-level visual diff** — LCS-based, hand-rolled, zero dependencies.
2. **An edit-percentage score** and word-added/removed counts.
3. **A MATERIAL vs. STYLE classification** for every changed passage — a corrected time, name, or added detail is flagged as material; pure wording rewrites are not.
4. **A downloadable, hash-based provenance certificate** (JSON) — SHA-256 of both texts, timestamp, and a diff summary, ready to attach to a case file.

Nothing here talks to real Axon systems. It's a standalone demonstration of the missing capability, built as a portfolio project.

## Why this exists

I'm interested in SDE roles and wanted to demonstrate, concretely, how I'd approach a real transparency gap in a live product: research the problem, write a PRD ([`docs/PRD.md`](docs/PRD.md)), and build it with the rigor I'd bring to production code — typed core logic, a real test pyramid, and CI/CD, not just a single static page.

## Tech stack

| Layer                    | Choice                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| UI                       | React 19 + TypeScript, Vite                                                                                              |
| Diff engine              | Hand-rolled LCS word-level diff (no diff library)                                                                        |
| Hashing                  | `crypto.subtle.digest` (SHA-256), native Web Crypto                                                                      |
| Unit / integration tests | Vitest + Testing Library (40 tests)                                                                                      |
| E2E tests                | Playwright, across Chromium/Firefox/WebKit (15 tests)                                                                    |
| Lint / format            | oxlint, Prettier                                                                                                         |
| CI/CD                    | GitHub Actions — lint, typecheck, unit tests, and cross-browser e2e on every push; auto-deploy to GitHub Pages on `main` |

Zero network requests fire after the initial page load — no CDN dependencies, no external fonts, no analytics, no server, no persistence. Everything runs in browser memory for the session.

## Classification heuristic

MATERIAL vs. STYLE is a **demo-grade regex heuristic, not NLP-grade** — intentional for a portfolio prototype. A change is flagged MATERIAL if it contains a number, a date/time pattern, or a capitalized word that isn't just ordinary sentence-initial capitalization (a proxy for a name or place). See [`src/lib/classify.ts`](src/lib/classify.ts) for the full logic and reasoning, and [`docs/PRD.md`](docs/PRD.md) §13 for the explicit assumptions this makes.

Similarly, the SHA-256 hashing is **provenance evidence, not a legal-grade chain-of-custody mechanism** — there's no signing key, no PKI, no tamper-proof timestamp authority behind it.

## Running locally

```bash
npm install
npm run dev          # start dev server
npm run test         # unit + integration tests (Vitest)
npm run test:e2e     # e2e tests (Playwright — run `npx playwright install` first)
npm run lint
npm run typecheck
npm run build         # production build to dist/
```

## Project structure

```
src/
├── lib/            # diff, classify, hash, stats, certificate — pure, unit-tested
├── hooks/          # useReportCompare — owns the compare→classify→certify workflow
├── components/     # one feature folder per UI piece (component + scoped CSS)
├── styles/         # design tokens (light/dark) + global styles
e2e/                # Playwright specs
docs/               # PRD and this screenshot
```

---

Not affiliated with or endorsed by Axon Enterprise, Inc.
