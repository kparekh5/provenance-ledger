/**
 * SHA-256 hashing via the browser's native Web Crypto API.
 *
 * This is provenance-grade evidence of "these exact bytes existed at this
 * moment," not a legal chain-of-custody mechanism — there's no signing key,
 * no PKI, no tamper-proof timestamp authority behind it. See PRD §13.
 */
export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return bytesToHex(new Uint8Array(digest))
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}
