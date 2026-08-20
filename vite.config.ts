/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://kparekh5.github.io/provenance-ledger/ — base must
// match the GitHub Pages project path or asset URLs 404 in production.
export default defineConfig({
  base: '/provenance-ledger/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    css: false,
    // e2e/ holds Playwright specs, run via `playwright test`, not Vitest.
    exclude: ['e2e/**', 'node_modules/**'],
  },
})
