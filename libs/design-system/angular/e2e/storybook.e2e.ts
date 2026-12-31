import { expect, test } from '@playwright/test'

// A state that one story shows must not reach the others. It would reload the stories in
// frames again and again, and stay visible on every page that people open next.
for (const page of ['cookie-consent', 'dialog', 'notification']) {
  test(`the stories in the docs of ${page} load once`, async ({
    page: tab,
  }) => {
    test.setTimeout(60_000)
    const loads = new Map<string, number>()
    tab.on('request', (request) => {
      const url = new URL(request.url())
      const id = url.searchParams.get('id')
      if (request.isNavigationRequest() && id && !id.endsWith('--docs')) {
        loads.set(id, (loads.get(id) ?? 0) + 1)
      }
    })
    await tab.goto(`/?path=/docs/components-${page}--docs`)
    // Frames far below wait until people scroll to them.
    await expect.poll(() => loads.size, { timeout: 15_000 }).toBeGreaterThan(2)
    // The reloads started when a story with a state was ready.
    await tab.waitForTimeout(8000)

    expect([...loads].filter(([, count]) => count > 1)).toEqual([])
    expect(tab.url()).not.toContain('globals')
  })
}

test('a focused story does not change the next one', async ({ page }) => {
  await page.goto('/?path=/story/components-footer--focus')
  const story = page.frameLocator('#storybook-preview-iframe')
  const link = story.getByRole('link').first()
  await expect(link).toHaveCSS('outline-style', 'solid')

  await page.locator('[data-item-id="components-footer--links"]').click()
  await expect(story.getByRole('link', { name: 'Music' })).toBeVisible()
  await page.waitForTimeout(500)
  await expect(link).toHaveCSS('outline-style', 'none')
})
