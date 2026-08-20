import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import '@testing-library/jest-dom/vitest'

// Explicit cleanup (rather than vitest's `globals: true`) keeps every test
// file's imports honest about what it depends on.
afterEach(() => {
  cleanup()
})
