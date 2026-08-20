import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeAll, describe, expect, test, vi } from 'vitest'
import { App } from './App'

// jsdom doesn't implement Blob object URLs or synthetic download clicks;
// stub them so the certificate flow can run without a real browser.
beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:mock')
  URL.revokeObjectURL = vi.fn()
})

describe('<App />', () => {
  test('renders pre-filled seed text and an already-computed diff on load', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'Draft-One Audit Trail' }),
    ).toBeInTheDocument()
    const aiTextarea = screen.getByLabelText('AI draft, original') as HTMLTextAreaElement
    expect(aiTextarea.value).toContain('14:32')
    // Zero-click: MATERIAL and STYLE badges are already present.
    expect(screen.getAllByText('⚠ Material').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Style').length).toBeGreaterThan(0)
  })

  test('re-running Compare on edited text updates the results', () => {
    render(<App />)

    fireEvent.change(screen.getByLabelText('AI draft, original'), {
      target: { value: 'a b c' },
    })
    fireEvent.change(screen.getByLabelText('Officer final report, edited'), {
      target: { value: 'a b d' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Compare Reports' }))

    // 1 word deleted + 1 word inserted, out of 3 words -> 66.7%
    expect(screen.getByText(/66\.7%/)).toBeInTheDocument()
  })

  test('generating a certificate renders valid JSON with required fields', async () => {
    render(<App />)

    fireEvent.click(
      screen.getByRole('button', { name: 'Generate Provenance Certificate' }),
    )

    await waitFor(() => {
      expect(screen.getByText(/"aiDraftHash"/)).toBeInTheDocument()
    })

    const pre = document.querySelector('.certificate__json')
    const certificate = JSON.parse(pre?.textContent ?? '{}')
    expect(certificate).toMatchObject({
      aiDraftHash: expect.stringMatching(/^[0-9a-f]{64}$/),
      finalReportHash: expect.stringMatching(/^[0-9a-f]{64}$/),
      editPercentage: expect.any(Number),
      materialChangeCount: expect.any(Number),
      styleChangeCount: expect.any(Number),
      diffSummary: expect.any(Array),
    })
  })
})
