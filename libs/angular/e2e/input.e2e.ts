import { type Locator, expect, test } from '@playwright/test'
import { openStory } from './story'

function style(locator: Locator, property: string, pseudo?: string) {
  return locator.evaluate(
    (element, [name, part]) =>
      getComputedStyle(element, part).getPropertyValue(name as string),
    [property, pseudo],
  )
}

test('reacts to a real pointer', async ({ page }) => {
  await openStory(page, 'components-text-input--required')
  const input = page.getByRole('textbox')
  await expect(input).toHaveCSS('border-top-color', 'rgb(128, 128, 128)')

  await input.hover()
  await expect(input).toHaveCSS('border-top-color', 'rgb(26, 26, 26)')

  await page.getByText('Street address').click()
  await expect(input).toBeFocused()
  await expect(input).toHaveCSS('outline-style', 'solid')
})

test('an error keeps its edge under the pointer', async ({ page }) => {
  await openStory(page, 'components-text-input--invalid')
  const input = page.getByRole('textbox')

  await input.hover()
  await expect(input).toHaveCSS('border-top-color', 'rgb(176, 16, 56)')
})

test('an error is part of the accessibility tree', async ({ page }) => {
  await openStory(page, 'components-text-input--invalid')
  const input = page.getByRole('textbox', { name: 'Email', exact: true })

  await expect(input).toHaveAccessibleDescription(
    'We send the decision to this address. Fill in this field',
  )
})

test('has no motion when people ask for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openStory(page, 'components-text-input--invalid')

  for (const selector of ['.hn-input', '.hn-field-error-message']) {
    const element = page.locator(selector)
    await expect(element).toHaveCSS('transition-duration', '0s')
    await expect(element).toHaveCSS('animation-name', 'none')
  }
})

test.describe('with forced colours', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: 'active' }))

  test('keeps a visible edge and focus indicator', async ({ page }) => {
    await openStory(page, 'components-text-input--required')
    const input = page.getByRole('textbox')
    const background = await style(input, 'background-color')
    const edge = await style(input, 'border-top-color')
    expect(edge).not.toBe(background)

    await input.hover()
    expect(await style(input, 'border-top-color')).not.toBe(edge)

    await input.focus()
    await expect(input).toHaveCSS('outline-style', 'solid')
    expect(await style(input, 'outline-color')).not.toBe(background)
  })

  for (const [id, selector] of [
    ['invalid', '.hn-field-error-message'],
    ['success', '.hn-helper-text'],
  ] as const) {
    test(`${id} keeps its icon and line`, async ({ page }) => {
      await openStory(page, `components-text-input--${id}`)
      const message = page.locator(selector)
      const background = await style(message, 'background-color')

      expect(await style(message, 'background-color', '::before')).not.toBe(
        background,
      )
      expect(await style(message, 'border-left-color')).not.toBe(background)
    })
  }

  test('a disabled input differs from an enabled one', async ({ page }) => {
    await openStory(page, 'components-text-input--required')
    const enabled = await style(page.getByRole('textbox'), 'color')
    await openStory(page, 'components-text-input--disabled')

    expect(await style(page.getByRole('textbox'), 'color')).not.toBe(enabled)
  })
})
