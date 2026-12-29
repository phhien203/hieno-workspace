import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

test('the buttons of a number input react to a real pointer', async ({
  page,
}) => {
  await openStory(page, 'components-number-input--unit-and-step')
  const input = page.getByRole('spinbutton')
  const increase = page.getByRole('button', { name: 'Increase' })

  await increase.hover()
  await expect(increase).toHaveCSS('background-color', 'rgb(242, 242, 242)')
  await increase.click()
  await increase.click()

  await expect(input).toHaveValue('700')
  await expect(increase).toBeFocused()
})

test('a revealed password is hidden when people press somewhere else', async ({
  page,
}) => {
  await openStory(page, 'components-password-input--default')
  const input = page.getByLabel('Password', { exact: true })

  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(input).toHaveAttribute('type', 'text')
  await page.mouse.click(5, 290)

  await expect(input).toHaveAttribute('type', 'password')
})

test('a text area can only become higher, not wider', async ({ page }) => {
  await openStory(page, 'components-textarea--default')

  await expect(page.getByRole('textbox')).toHaveCSS('resize', 'vertical')
})

test.describe('with forced colours', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: 'active' }))

  for (const name of ['number-input', 'password-input']) {
    test(`${name} keeps its icons and focus indicator`, async ({ page }) => {
      await openStory(page, `components-${name}--default`)
      const button = page.getByRole('button').first()
      const input = page.locator('.hn-input')
      const background = await style(input, 'background-color')
      const icon = await style(button, 'background-color', '::before')
      expect(icon).not.toBe(background)

      await button.focus()
      await page.keyboard.press('Shift')
      await expect(button).toHaveCSS('outline-style', 'solid')
      expect(await style(button, 'outline-color')).not.toBe(background)

      await openStory(page, `components-${name}--disabled`)
      expect(await style(button, 'background-color', '::before')).not.toBe(icon)
    })
  }
})
