import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server renders the content components', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Hieno SSR check',
    )
    await expect(page.locator('.hn-hero')).toHaveCSS(
      'background-color',
      'rgb(91, 42, 134)',
    )
    await expect(
      page.getByRole('button', { name: 'Opening hours' }),
    ).toHaveAttribute('aria-expanded', 'false')
    await expect(page.getByText('Every day')).toBeHidden()
    await expect(
      page.getByRole('checkbox', { name: 'Select Oulu' }),
    ).toBeChecked()
    await expect(page.getByRole('region', { name: 'Selected' })).toContainText(
      '1 libraries',
    )
    await expect(page.locator('.hn-loading-spinner')).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByText('You cannot undo this.')).toHaveCount(0)
  })
})

test('the content components work after hydration', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')

  await page.getByRole('button', { name: 'Opening hours' }).click()
  await expect(page.getByText('Every day')).toBeVisible()

  await page.getByRole('button', { name: 'About the reference number' }).click()
  await expect(page.locator('.hn-tooltip-popup')).toHaveText(
    'It is on your letter.',
  )

  await page
    .getByRole('checkbox', { name: 'Select every row on this page' })
    .click()
  await expect(page.getByRole('region', { name: 'Selected' })).toContainText(
    '2 libraries',
  )
  const name = page.getByRole('columnheader', { name: 'Name' })
  await name.getByRole('button').click()
  await expect(name).toHaveAttribute('aria-sort', 'ascending')

  const status = page.locator('.hn-loading-status')
  await expect(status).toHaveText('The page is loading')
  await page.getByRole('button', { name: 'Stop loading' }).click()
  await expect(status).toHaveText('The page has loaded')
  // The stylesheet has gone with the spinner, but nobody should see this text.
  await expect(status).toHaveCSS('height', '1px')
  await expect(status).toHaveCount(0)

  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Delete it?' })
  await expect(dialog.getByRole('heading')).toBeFocused()
  await dialog.getByRole('button', { name: 'Yes, delete' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.hn-notification [role=status]')).toContainText(
    'Deleted',
  )

  expect(problems).toEqual([])
})
