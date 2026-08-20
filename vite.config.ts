/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://kparekh5.github.io/draft-one-audit-trail/ — base must
// match the GitHub Pages project path or asset URLs 404 in production.
export default defineConfig({
  base: '/draft-one-audit-trail/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    css: false,
    // e2e/ holds Playwright specs, run via `playwright test`, not Vitest.
    exclude: ['e2e/**', 'node_modules/**'],
  },
})
