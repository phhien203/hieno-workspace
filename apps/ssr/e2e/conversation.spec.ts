import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server renders the conversation, the carousel and the chart', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(
      page.getByRole('article', { name: 'Signe Hammarsten' }),
    ).toHaveCount(4)
    await expect(page.getByRole('region', { name: 'Messages' })).toHaveCSS(
      'height',
      '192px',
    )
    await expect(page.getByRole('link', { name: 'Map.pdf' })).toBeVisible()
    await expect(page.getByText('Found the book')).toBeHidden()
    await expect(page.getByText('Question 1 of 2')).toBeVisible()
    await expect(page.getByLabel('Nickname')).toBeVisible()
    await expect(page.getByLabel('Wishes')).toBeHidden()
    await expect(page.getByRole('group', { name: '2 of 2' })).toContainText(
      'Reading',
    )

    // The server draws the chart, although it does not know how large it is.
    await expect(
      page.getByRole('img', { name: 'Loans. Bar chart' }),
    ).toBeVisible()
    const bars = page.locator('.hn-chart-bar')
    await expect(bars).toHaveCount(4)
    const heights = await bars.evaluateAll((all) =>
      all.map((bar) => Math.round(bar.getBoundingClientRect().height)),
    )
    expect(heights).toEqual([230, 288, 58, 115])
  })
})

test('the conversation, the carousel and the chart work after hydration', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')
  const press = (name: string) =>
    page.getByRole('button', { name, exact: true }).click()

  await page.getByRole('region', { name: 'Messages' }).scrollIntoViewIfNeeded()
  await expect(page.getByText('Four')).toBeInViewport()
  await press('Write')
  await expect(page.getByText('A new message')).toBeInViewport()

  const thanks = page.getByRole('button', { name: 'Thanks' }).last()
  await thanks.click()
  await expect(thanks).toHaveAttribute('aria-pressed', 'true')

  await press('Looked in the catalogue')
  await expect(page.getByText('Found the book')).toBeVisible()

  const questions = page.locator('hn-questionnaire')
  await questions.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByLabel('Nickname')).toBeFocused()
  await page.keyboard.type('Ada')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Question 2 of 2')).toBeVisible()
  await questions.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByText('Action: answered')).toBeVisible()

  const carousel = page.getByRole('region', { name: 'Events' })
  await carousel.getByRole('button', { name: 'Next' }).click()
  await expect(carousel.getByRole('status')).toHaveText('2 of 2')
  await expect(page.getByText('Reading', { exact: true })).toBeInViewport()

  await press('Values in a table')
  await expect(page.getByRole('row', { name: 'June 50 20' })).toBeVisible()

  expect(problems).toEqual([])
})
