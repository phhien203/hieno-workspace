import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server renders the display components', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Display' })).toHaveCSS(
      'font-size',
      '32px',
    )
    await expect(page.getByText('Esc', { exact: true })).toHaveCSS(
      'border-bottom-width',
      '3px',
    )
    const bar = page.getByRole('progressbar', { name: 'Sending' })
    await expect(bar).toHaveJSProperty('position', 0.4)
    await expect(bar).toHaveCSS('height', '12px')
    await expect(page.locator('.hn-aspect-ratio')).toHaveCSS('height', '90px')
    await expect(page.locator('.hn-skeleton')).toBeVisible()
    await expect(page.getByText('AL', { exact: true })).toBeVisible()
    await expect(page.locator('.hn-code-block pre')).toHaveText('pnpm install')
    await expect(page.getByLabel('Delivery')).toHaveCSS('min-height', '56px')
  })
})

test('the display components work after hydration', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')

  // The photo failed before the page became interactive.
  await expect(page.getByText('AL', { exact: true })).toBeVisible()

  // This one loaded before that.
  const photo = page.getByRole('img', { name: 'Tove Jansson' }).locator('img')
  await expect(photo).toBeVisible()
  await expect(photo).toHaveCSS('position', 'absolute')
  await expect(page.getByText('TJ', { exact: true })).toBeHidden()

  await page.getByRole('button', { name: 'Copy Terminal' }).click()
  await expect(page.locator('.hn-code-block-status')).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'pnpm install',
  )

  const bar = page.getByRole('progressbar', { name: 'Sending' })
  await page.getByRole('button', { name: 'Send more' }).click()
  await expect(bar).toHaveJSProperty('position', 0.8)
  await page.getByRole('button', { name: 'Send again' }).click()
  await expect(bar).toHaveJSProperty('position', -1)

  // Angular does not write the chosen option into the HTML of the server.
  await expect(page.getByLabel('Delivery')).toHaveValue('pickup')
  await page.getByLabel('Delivery').selectOption('By post')
  await expect(page.getByText('Order: post')).toBeVisible()

  expect(problems).toEqual([])
})
