# PRD: Draft-One Audit Trail — AI/Human Provenance Diff Tool

**Status:** Ready for build · **Owner:** portfolio/pitch project · **Target build time:** ≤ 1 hour
**Handoff:** Give this file to Build Agent 1. No clarification round expected — all decisions below are final unless flagged `ASSUMPTION`.

---

## 1. One-line pitch

A tool that proves, cryptographically, exactly what an AI wrote vs. what an officer edited in a police report — the exact safeguard investigators found missing in Axon's Draft One.

## 2. Why we are building this (problem statement)

Axon's **Draft One** product uses body-worn-camera audio to auto-generate police incident narratives, which officers then review and edit before filing. The **Electronic Frontier Foundation's investigation, "Axon's Draft One Is Designed to Defy Transparency"** (July 2025), found that **Draft One deletes the original AI-generated draft the moment a report is exported** — meaning there is no retained record of what the AI wrote versus what the human officer subsequently changed.

Source: https://www.eff.org/deeplinks/2025/07/axons-draft-one-designed-defy-transparency

Consequence: when a filed report later contains an error, a biased characterization, or a disputed fact, **no one — not the department, not a defense attorney, not a journalist filing a FOIA request — can determine whether the AI or the officer is responsible.** This is a live, named, cited controversy about a specific Axon product, not a hypothetical.

## 3. What we are building

A self-contained web prototype that takes two texts — an "AI draft" and a "final officer-edited report" — and produces:

1. A word-level visual diff.
2. An edit-percentage score.
3. A classification of each change as **MATERIAL** (facts: names, numbers, dates, locations) vs **STYLE** (wording only).
4. A downloadable, hash-based **provenance certificate** (JSON) that immutably records what changed, between which two versions, and when.

This is the missing feature. Nothing here talks to Axon's real systems — it's a standalone demonstration of the capability.

## 4. Goals

- Make the "AI wrote this, human changed that" distinction visually obvious in under 10 seconds of looking at the screen.
- Produce an artifact (the certificate) a recruiter or hiring manager immediately understands as "portable proof," even without technical background.
- Fully client-side, zero setup, opens and works instantly — this is a pitch demo, not a deployed product.

## 5. Non-goals / explicitly out of scope

- No real integration with Axon Evidence, Axon Records, or any Axon API — no API access exists or is needed.
- No real AI report generation — the "AI draft" is pasted/seeded text, not a live model call.
- No user accounts, auth, or multi-user state.
- No server, database, or persistence of any kind — everything lives in browser memory for the session.
- No real cryptographic chain-of-custody / PKI signing — SHA-256 hashing only, explicitly **not** a legal-grade evidentiary system. Label it as such in the UI.
- No batch processing of multiple report pairs — v1 handles exactly one AI-draft/final-report pair at a time.
- No native mobile app — responsive web only.

## 6. Target users

- **Primary (actual audience):** A recruiter or engineering hiring manager at Axon watching a ~45-second live demo or clicking a link in a cold email. They will not read documentation — the tool must explain itself on load.
- **Illustrative persona (who this pretends to serve):** A records/compliance officer at a police department who must respond to a FOIA request or a defense subpoena asking "which parts of this report were written by AI, and which by the officer?" and currently has no way to answer.

## 7. Functional requirements

Numbered, explicit, binding. A build agent should treat each as a checklist item.

1. Single static HTML page. On page load (no user action required), two textareas are pre-populated: **"AI Draft (Original)"** and **"Officer Final Report (Edited)"**, each containing a realistic ~150–250 word mock police incident narrative pair (see §8 for the required seed content).
2. A **"Compare"** button triggers a client-side, word-level diff between the two texts.
3. Diff algorithm: implement an LCS-based (longest common subsequence) word-level diff in vanilla JS, inline in the page (~40–60 lines). Do **not** load an external diff library from a CDN — the page must make zero network requests.
4. Diff rendering: unchanged words in default text color; inserted words highlighted with a green background and underline; deleted words highlighted with a red background and strikethrough, shown inline in reading order.
5. Below the diff, render three stat tiles:
   - **Edit %** = (words changed [inserted + deleted] ÷ total words in the longer text) × 100, rounded to 1 decimal.
   - **Words Added**
   - **Words Removed**
6. Below the stats, render a **"Flagged Changes"** table. Each diff hunk (a contiguous insert/delete/replace) is one row, classified as:
   - **MATERIAL** if the changed text matches any of: a number (`\d`), a date/time pattern (e.g. `\d{1,2}:\d{2}`, month names, `\d{1,2}/\d{1,2}(/\d{2,4})?`), or a capitalized multi-word token not at sentence-start (proxy for a name or place).
   - **STYLE** otherwise.
   - Document this heuristic in an inline code comment: _"Demo-grade regex heuristic, not NLP-grade — intentional for a 1-hour prototype."_
7. MATERIAL rows show a `⚠ Material` badge (red/orange); STYLE rows show a `Style` badge (neutral gray).
8. A **"Generate Provenance Certificate"** button computes SHA-256 hashes of both full texts using the browser's native `crypto.subtle.digest('SHA-256', ...)`, and assembles this JSON object:
   ```json
   {
     "generatedAt": "<ISO 8601 UTC timestamp>",
     "aiDraftHash": "<sha256 hex>",
     "finalReportHash": "<sha256 hex>",
     "editPercentage": <number>,
     "materialChangeCount": <number>,
     "styleChangeCount": <number>,
     "diffSummary": [ { "type": "insert|delete|unchanged", "text": "<string>" } ]
   }
   ```
9. The certificate JSON is offered as a downloadable file named `provenance-certificate-<unix-timestamp>.json` via a client-side `Blob` + `<a download>` link — no server round trip.
10. A sticky header banner states the problem in one sentence and links to the EFF article, so the "why" is legible without narration: _"Axon's Draft One deletes the original AI draft on export — EFF found there's no way to prove what the AI wrote vs. what the officer changed. This tool fixes that."_
11. Zero network requests of any kind fire during normal use (verify via DevTools Network tab — should be empty after initial page load).
12. Layout must be usable with no horizontal scroll at 375px, 768px, and 1440px viewport widths; diff text must wrap, not overflow.
13. Support both light and dark OS theme via `prefers-color-scheme`; diff highlight colors (green/red) must retain readable contrast in both modes.
14. Users may freely replace the seeded text in either textarea and re-run Compare; the tool must work correctly on arbitrary pasted text, not just the seed.

## 8. Data model / seed content

No backend. In-memory JS only.

- `aiDraft: string`, `officerFinal: string` — both required as page-load defaults.
- The seed pair **must** contain, deliberately:
  - One corrected time (e.g., AI draft says `"14:32"`, final report says `"14:47"`).
  - One corrected name (e.g., a misspelled surname in the AI draft, corrected in the final).
  - One added exculpatory or clarifying detail present only in the final report.
  - 3–4 purely stylistic rewordings (sentence restructuring with no factual change).
  - This ensures the default (zero-click) demo state already shows both MATERIAL and STYLE flags without the user typing anything.

## 9. UI / screens

Single screen, top to bottom:

1. **Header banner** — title, one-line problem statement, EFF source link.
2. **Input section** — two textareas side-by-side on desktop (≥768px), stacked on mobile, each labeled clearly, with the Compare button below/between them.
3. **Results section** — diff view, then the 3 stat tiles, then the Flagged Changes table.
4. **Certificate section** — Generate button, a collapsed/scrollable `<pre>` JSON preview, and the download link.

## 10. Tech stack (binding)

- **Single self-contained HTML file** — inline `<style>` and `<script>`, vanilla JS. No framework, no npm install, no build step.
- Diff: inline hand-written LCS word-diff function (no CDN dependency).
- Hashing: `crypto.subtle.digest`.
- Deployment target: must run as a Claude Artifact or any static file / `file://` open — zero server dependency, strict CSP-safe (no external script/style/font/image loads).

## 11. Acceptance criteria (done checklist)

- [ ] Loads with pre-filled demo text; diff and certificate generate correctly with zero user typing.
- [ ] Diff correctly highlights all 4 seeded edit types (time, name, added detail, style rewrite).
- [ ] Edit % matches a hand-count of the seed example.
- [ ] Material vs. Style classification correctly tags the time/name changes as MATERIAL and pure rewordings as STYLE.
- [ ] Certificate JSON downloads and is valid, parseable JSON with all specified fields.
- [ ] No console errors; DevTools Network tab shows zero requests during use.
- [ ] Responsive at 375 / 768 / 1440px; readable in both light and dark OS theme.
- [ ] Works correctly when the user replaces the seed text with arbitrary pasted text.

## 12. Demo script (for the recruiter pitch, ~30–45 sec)

> "Axon's Draft One writes police reports from body-cam audio — but EFF found it deletes the original AI draft the moment an officer exports the report, so there's no way to prove what the AI wrote versus what the officer changed. That's a real transparency and liability problem in an AI system that feeds evidence. So I built this: paste the AI draft and the final report — [click Compare] — it shows exactly what changed, flags material changes like the corrected time and name versus pure rewording, and generates a hashed, timestamped provenance certificate you could attach to a case file. Built this in under an hour."

## 13. Open assumptions

- `ASSUMPTION`: "Material" classification uses regex heuristics, not real NLP/NER — acceptable for a demo; call this out verbally if asked in an interview.
- `ASSUMPTION`: SHA-256 client-side hashing is a **demonstration** of provenance, not a legally sufficient chain-of-custody mechanism — do not overstate this in the pitch.
