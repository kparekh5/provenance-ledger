import { describe, expect, test } from 'vitest'
import { sha256Hex } from './hash'

describe('sha256Hex', () => {
  test('matches the known SHA-256 hash of an empty string', async () => {
    expect(await sha256Hex('')).toBe(
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    )
  })

  test('matches the known SHA-256 hash of "abc"', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  test('is deterministic for the same input', async () => {
    const text = 'Officer Martinez responded at 14:47.'
    expect(await sha256Hex(text)).toBe(await sha256Hex(text))
  })

  test('produces different hashes for different input', async () => {
    const a = await sha256Hex('draft version A')
    const b = await sha256Hex('draft version B')
    expect(a).not.toBe(b)
  })

  test('returns 64 lowercase hex characters', async () => {
    const hash = await sha256Hex('some report text')
    expect(hash).toMatch(/^[0-9a-f]{64}$/)
  })
})
