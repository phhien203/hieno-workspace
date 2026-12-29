import { type Locator, type Page, expect, test } from '@playwright/test'

const field = (page: Page) => page.getByRole('textbox', { name: 'Email' })

function expectDescription(input: Locator, text: string) {
  return expect(input).toHaveAccessibleDescription(text)
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server sends a styled field with its links', async ({ page }) => {
    await page.goto('/')

    const input = field(page)
    await expect(input).toHaveCSS('min-height', '56px')
    await expect(input).toHaveCSS('border-top-color', 'rgb(128, 128, 128)')
    await expect(input).toHaveAttribute('required')
    await expect(input).not.toHaveAttribute('aria-invalid')
    await expectDescription(input, 'We reply here')
  })
})

test('a field hydrates, keeps its links and shows errors after people leave it', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  // Ids count up on the server, so a second request gets other ids than the browser.
  await page.goto('/')
  await page.reload()

  const input = field(page)
  await expectDescription(input, 'We reply here')

  await input.pressSequentially('ada')
  await expect(input).not.toHaveAttribute('aria-invalid')
  await input.press('Tab')

  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveCSS('border-top-color', 'rgb(176, 16, 56)')
  await expectDescription(
    input,
    'We reply here Enter an email address, such as name@example.com',
  )

  await input.fill('ada@example.com')
  await expect(input).not.toHaveAttribute('aria-invalid')
  await expectDescription(input, 'We reply here')
  expect(problems).toEqual([])
})
