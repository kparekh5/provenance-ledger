import { expect, test } from '@playwright/test'

test('loads with pre-filled seed text and an already-computed diff', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Draft-One Audit Trail' })).toBeVisible()
  await expect(page.getByLabel('AI draft, original')).toHaveValue(/14:32/)
  await expect(page.getByLabel('Officer final report, edited')).toHaveValue(/14:47/)

  // Zero-click acceptance criterion: diff/stats are already rendered.
  await expect(page.locator('.diff-viewer__del').first()).toBeVisible()
  await expect(page.locator('.diff-viewer__ins').first()).toBeVisible()
})

test('flags both MATERIAL and STYLE changes in the default seed diff', async ({
  page,
}) => {
  await page.goto('/')

  await expect(page.getByText('⚠ Material').first()).toBeVisible()
  await expect(page.getByText('Style', { exact: true }).first()).toBeVisible()

  const timeRow = page.locator('tr', { hasText: '14:32' })
  await expect(timeRow.getByText('⚠ Material')).toBeVisible()
})

test('re-running Compare on edited text updates the diff and stats', async ({ page }) => {
  await page.goto('/')

  const aiTextarea = page.getByLabel('AI draft, original')
  await aiTextarea.fill('The officer arrived at 10:00 and left.')
  await page
    .getByLabel('Officer final report, edited')
    .fill('The officer arrived at 11:15 and left quickly.')
  await page.getByRole('button', { name: 'Compare Reports' }).click()

  await expect(page.locator('tr', { hasText: '10:00' })).toBeVisible()
  await expect(page.getByText('Edit %')).toBeVisible()
})

test('generating a certificate shows valid JSON and triggers a download', async ({
  page,
}) => {
  await page.goto('/')

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Generate Provenance Certificate' }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toMatch(/^provenance-certificate-\d+\.json$/)

  const jsonPreview = page.locator('.certificate__json')
  await expect(jsonPreview).toBeVisible()
  const text = await jsonPreview.textContent()
  const parsed = JSON.parse(text ?? '{}')

  expect(parsed).toMatchObject({
    aiDraftHash: expect.stringMatching(/^[0-9a-f]{64}$/),
    finalReportHash: expect.stringMatching(/^[0-9a-f]{64}$/),
    editPercentage: expect.any(Number),
    materialChangeCount: expect.any(Number),
    styleChangeCount: expect.any(Number),
  })
})

test('has no horizontal overflow at mobile, tablet, and desktop widths', async ({
  page,
}) => {
  for (const viewport of [
    { width: 375, height: 800 },
    { width: 768, height: 1000 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/')
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasOverflow, `overflow at ${viewport.width}px`).toBe(false)
  }
})
