import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

const CONTROLS = [
  { name: 'checkbox', role: 'checkbox', label: 'Send me the newsletter' },
  { name: 'switch', role: 'switch', label: 'Notifications' },
] as const

for (const { name, role, label } of CONTROLS) {
  test(`${name} reacts to a real pointer on its label`, async ({ page }) => {
    await openStory(page, `components-${name}--default`)
    const control = page.getByRole(role)

    await page.getByText(label).click()
    await expect(control).toBeChecked()
    // The pointer on a label also counts as a pointer on its control.
    await expect(control).toHaveCSS('background-color', 'rgb(45, 21, 67)')

    await page.mouse.move(0, 0)
    await expect(control).toHaveCSS('background-color', 'rgb(91, 42, 134)')

    await control.hover()
    await expect(control).toHaveCSS('background-color', 'rgb(45, 21, 67)')
  })
}

test('an unselected option has a darker edge under the pointer', async ({
  page,
}) => {
  await openStory(page, 'components-radio-button--default')
  const radio = page.getByRole('radio', { name: 'Pick up from the library' })
  await expect(radio).toHaveCSS('border-top-color', 'rgb(128, 128, 128)')

  await radio.hover()
  await expect(radio).toHaveCSS('border-top-color', 'rgb(26, 26, 26)')
})

test('radio buttons of Reactive Forms are one tab stop with arrow keys', async ({
  page,
}) => {
  await openStory(page, 'components-radio-button--reactive-forms')
  const [post, pickup] = await page.getByRole('radio').all()
  if (!post || !pickup) throw new Error('The story has no radio buttons')

  await pickup.focus()
  await page.keyboard.press('ArrowUp')
  await expect(post).toBeFocused()
  await expect(post).toBeChecked()
  await page.keyboard.press('Tab')
  await expect(pickup).not.toBeFocused()
})

test('an error of a group is part of the accessibility tree', async ({
  page,
}) => {
  await openStory(page, 'components-selection-group--invalid')

  await expect(page.getByRole('group')).toHaveAccessibleDescription(
    'Choose at least one. Choose the languages that you speak',
  )
})

test('a disabled and chosen radio button stays grey under the pointer', async ({
  page,
}) => {
  await openStory(page, 'components-radio-button--disabled')
  const radio = page.getByRole('radio', { name: 'Post' })
  await radio.hover({ force: true })

  expect(await style(radio, 'background-color', '::before')).toBe(
    'rgb(153, 153, 153)',
  )
})

test('has no motion when people ask for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [story, selector] of [
    ['checkbox--checked', '.hn-checkbox'],
    ['radio-button--default', '.hn-radio-button'],
    ['switch--on', '.hn-switch'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const control = page.locator(selector).first()
    await expect(control).toHaveCSS('transition-duration', '0s')
    await expect(control).toHaveCSS('animation-name', 'none')
  }
})

test.describe('with forced colours', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: 'active' }))

  for (const [name, checked] of [
    ['checkbox', 'checked'],
    ['radio-button', 'default'],
    ['switch', 'on'],
  ] as const) {
    test(`${name} keeps its edge, mark and focus indicator`, async ({
      page,
    }) => {
      await openStory(page, `components-${name}--${checked}`)
      const control = page.locator(`.hn-${name}`).first()
      const canvas = await style(page.locator('body'), 'background-color')
      const background = await style(control, 'background-color')

      expect(await style(control, 'border-top-color')).not.toBe(canvas)
      expect(await style(control, 'background-color', '::before')).not.toBe(
        background,
      )

      await control.focus()
      await page.keyboard.press('Shift')
      await expect(control).toHaveCSS('outline-style', 'solid')
      expect(await style(control, 'outline-color')).not.toBe(canvas)
    })

    test(`a disabled ${name} differs from an enabled one`, async ({ page }) => {
      await openStory(page, `components-${name}--${checked}`)
      const mark = page.locator(`.hn-${name}:checked`)
      const enabled = await style(mark, 'background-color', '::before')
      const edge = await style(mark, 'border-top-color')
      await openStory(page, `components-${name}--disabled`)

      expect(await style(mark, 'background-color', '::before')).not.toBe(
        enabled,
      )
      expect(await style(mark, 'border-top-color')).not.toBe(edge)
    })
  }

  for (const [name, checked] of [
    ['radio-button', 'default'],
    ['switch', 'on'],
  ] as const) {
    test(`${name} uses system colours when disabled, and under the pointer`, async ({
      page,
    }) => {
      await openStory(page, `components-${name}--${checked}`)
      const mark = page.locator(`.hn-${name}:checked`)
      const enabled = await style(mark, 'background-color', '::before')
      await mark.hover()
      expect(await style(mark, 'background-color', '::before')).toBe(enabled)

      await openStory(page, `components-${name}--disabled`)
      const system = await page.evaluate(() => {
        const probe = document.createElement('i')
        probe.style.cssText = 'color: GrayText; background-color: Canvas'
        document.body.append(probe)
        const { color, backgroundColor } = getComputedStyle(probe)
        return { color, backgroundColor }
      })
      expect(await style(mark, 'border-top-color')).toBe(system.color)
      await expect(mark).toHaveCSS('background-color', system.backgroundColor)
    })
  }

  test('a fieldset keeps its edge', async ({ page }) => {
    await openStory(page, 'components-fieldset--border')
    const fieldset = page.locator('.hn-fieldset')

    expect(await style(fieldset, 'border-top-color')).not.toBe(
      await style(page.locator('body'), 'background-color'),
    )
  })
})
