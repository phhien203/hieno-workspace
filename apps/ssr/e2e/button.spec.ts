import { type Page, expect, test } from '@playwright/test'

const BRAND = 'rgb(91, 42, 134)'
const BRAND_DARK = 'rgb(45, 21, 67)'
const WHITE = 'rgb(255, 255, 255)'

function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server sends a styled primary Button', async ({ page }) => {
    await page.goto('/')

    const primary = button(page, 'Pressed 0 times')
    await expect(primary).toHaveCSS('background-color', BRAND)
    await expect(primary).toHaveCSS('color', WHITE)
    await expect(primary).toHaveCSS('min-height', '56px')
    await expect(primary).toHaveCSS('padding-left', '30px')
  })

  test('the server sends a styled link', async ({ page }) => {
    await page.goto('/')

    const link = page.getByRole('link', { name: 'Link', exact: true })
    await expect(link).toHaveCSS('background-color', BRAND)
    await expect(link).toHaveCSS('min-height', '56px')

    const disabled = page.getByRole('link', { name: 'Disabled link' })
    await expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await expect(disabled).toHaveAttribute('tabindex', '-1')
    await expect(disabled).toHaveCSS('pointer-events', 'none')
  })
})

test('Button hydrates without errors and works without Zone.js', async ({
  page,
}) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  // Deferred scripts run after `interactive`, so this is the server's element.
  await page.addInitScript(() => {
    document.addEventListener(
      'readystatechange',
      () => {
        const element = document.querySelector('main button')
        Object.assign(globalThis, { serverButton: element })
      },
      { once: true },
    )
  })
  await page.goto('/')

  const primary = button(page, /Pressed/)
  await primary.click()

  await expect(primary).toHaveText('Pressed 1 times')
  expect(
    await primary.evaluate(
      (element) => element === Reflect.get(globalThis, 'serverButton'),
    ),
  ).toBe(true)
  await expect(primary).toHaveCSS('background-color', BRAND_DARK)
  expect(await page.evaluate(() => 'Zone' in globalThis)).toBe(false)
  expect(problems).toEqual([])
})

test.describe('an app can override', () => {
  test.beforeEach(({ page }) => page.goto('/'))

  test('a token for the whole app', async ({ page }) => {
    await button(page, /Pressed/).focus()
    await expect(button(page, /Pressed/)).toHaveCSS(
      'outline-color',
      'rgb(200, 100, 0)',
    )
  })

  test('a token for part of the app', async ({ page }) => {
    await expect(button(page, 'Token')).toHaveCSS(
      'background-color',
      'rgb(0, 100, 0)',
    )
  })

  test('a component custom property', async ({ page }) => {
    await expect(button(page, 'Property')).toHaveCSS(
      'background-color',
      'rgb(0, 0, 100)',
    )
  })

  test('a declaration, with an ordinary class', async ({ page }) => {
    const overridden = button(page, 'Class')
    await expect(overridden).toHaveCSS('background-color', 'rgb(100, 0, 0)')
    await overridden.hover()
    await expect(overridden).toHaveCSS('background-color', 'rgb(100, 0, 0)')
  })
})
