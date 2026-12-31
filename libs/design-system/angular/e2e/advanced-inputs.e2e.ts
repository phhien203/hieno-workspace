import { type Page, expect, test } from '@playwright/test'
import { openStory, style } from './story'

const POPUPS = [
  ['select--open', 'listbox'],
  ['select--filter', 'listbox'],
  ['search-input--suggestions', 'listbox'],
  ['date-input--calendar', 'dialog'],
] as const

const focused = (page: Page) => page.locator(':focus')

test.beforeEach(({ page }) => page.setViewportSize({ width: 900, height: 700 }))

test('the arrow keys move through a select, and Escape changes nothing', async ({
  page,
}) => {
  await openStory(page, 'components-select--success')
  const select = page.getByRole('combobox', { name: 'City' })
  const highlighted = page.locator('.hn-option[data-highlighted]')

  await select.press('ArrowDown')
  await expect(highlighted).toHaveText('Oulu')
  await select.press('ArrowDown')
  await expect(highlighted).toHaveText('Rovaniemi')
  await select.press('End')
  await expect(highlighted).toHaveText('Vantaa')
  await expect(select).toHaveAttribute(
    'aria-activedescendant',
    String(await highlighted.getAttribute('id')),
  )
  await select.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(select).toHaveText('Oulu')

  await select.press('ArrowDown')
  await expect(highlighted).toHaveText('Oulu')
  await select.press('Home')
  await expect(highlighted).toHaveText('Espoo')
  await select.press('Enter')
  await expect(select).toHaveText('Espoo')
  await expect(select).toBeFocused()
})

test('the arrow keys move through the options of a filter', async ({
  page,
}) => {
  await openStory(page, 'components-select--multiple-open')
  const filter = page.getByRole('combobox', { name: 'Filter the options' })
  await filter.fill('ta')
  await expect(page.getByRole('option')).toHaveCount(2)
  await filter.press('ArrowDown')
  await filter.press('Enter')
  await filter.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.locator('.hn-select-trigger')).toBeFocused()
  await expect(page.locator('.hn-select-trigger')).toContainText('Vantaa')
})

test('a list is as wide as its control, and covers the page', async ({
  page,
}) => {
  await openStory(page, 'components-select--open')
  const list = await page.locator('.hn-popup').boundingBox()
  const select = await page.locator('.hn-select-trigger').boundingBox()
  expect(Math.round(list?.width ?? 0)).toBe(Math.round(select?.width ?? 1))
  expect(Math.round(list?.x ?? 0)).toBe(Math.round(select?.x ?? 1))
})

test('a press outside closes a popup', async ({ page }) => {
  for (const [story, role] of POPUPS) {
    await openStory(page, `components-${story}`)
    await expect(page.getByRole(role)).toBeVisible()
    await page.mouse.click(890, 5)
    await expect(page.getByRole(role)).toHaveCount(0)
  }
})

test('Tab leaves a list and closes it', async ({ page }) => {
  const firstTag = page.getByRole('button', { name: 'Remove Espoo' })
  await openStory(page, 'components-select--multiple')
  await page.getByRole('combobox', { name: 'Cities' }).press('ArrowDown')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(firstTag).toBeFocused()

  await openStory(page, 'components-search-input--suggestions')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Clear' })).toBeFocused()

  await openStory(page, 'components-select--multiple-open')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  // The list is at the end of the page, so focus first goes back to the button.
  await expect(page.locator('.hn-select-trigger')).toBeFocused()
})

test('a press on a text in a popup does not take focus out', async ({
  page,
}) => {
  await openStory(page, 'components-date-input--calendar')
  await page.locator('.hn-calendar-days th').first().click()
  await expect(page.getByRole('dialog').locator(':focus')).toHaveCount(1)
})

test('the browser drops files on the whole area', async ({ page }) => {
  await openStory(page, 'components-file-input--drop-area')
  const input = page.locator('input[type=file]')
  const area = await page.locator('.hn-file-input-area').boundingBox()
  const target = await input.boundingBox()
  expect(target?.width).toBeCloseTo(area?.width ?? 0, -1)
  expect(target?.height).toBeCloseTo(area?.height ?? 0, -1)

  const chooser = page.waitForEvent('filechooser')
  await input.click({ position: { x: 20, y: 20 } })
  await (
    await chooser
  ).setFiles([
    { name: 'plan.pdf', mimeType: 'application/pdf', buffer: Buffer.from('1') },
  ])
  await expect(page.getByRole('listitem')).toContainText('plan.pdf')
  // People can choose a file again after they removed it.
  await page.getByRole('button', { name: 'Remove plan.pdf' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(0)
  await expect(input).toBeFocused()
  expect(
    await input.evaluate((element: HTMLInputElement) => element.files?.length),
  ).toBe(0)
})

test('a click on the label of a select moves focus to it', async ({ page }) => {
  await openStory(page, 'components-select--success')
  await page.getByText('City', { exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'City' })).toBeFocused()
})

test('Tab stays in the calendar, and Escape closes it', async ({ page }) => {
  await openStory(page, 'components-date-input--calendar')
  const dialog = page.getByRole('dialog')
  for (let press = 0; press < 8; press++) {
    await page.keyboard.press('Tab')
    await expect(dialog.locator(':focus')).toHaveCount(1)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(focused(page)).toHaveAccessibleName('Choose a date')
})

test('popups fit on a small screen and keep the font', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const [story] of POPUPS) {
    await openStory(page, `components-${story}`)
    const popup = page.locator('.hn-popup')
    const box = await popup.boundingBox()
    expect(box?.x, story).toBeGreaterThanOrEqual(0)
    expect((box?.x ?? 0) + (box?.width ?? 999), story).toBeLessThanOrEqual(320)
    expect(await style(popup, 'font-family'), story).toBe(
      await style(page.locator('.hn-label').first(), 'font-family'),
    )
  }
})

test('has no motion when people ask for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [story] of POPUPS) {
    await openStory(page, `components-${story}`)
    const popup = page.locator('.hn-popup')
    await expect(popup).toHaveCSS('transition-duration', '0s')
    await expect(popup).toHaveCSS('animation-name', 'none')
  }
})

test.describe('with forced colours', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: 'active' }))

  test('the chosen option and day differ from the others', async ({ page }) => {
    await openStory(page, 'components-select--open')
    const option = (chosen: boolean) =>
      page.locator(`.hn-option[aria-selected=${chosen}]`).first()
    expect(await style(option(true), 'background-color')).not.toBe(
      await style(option(false), 'background-color'),
    )

    await openStory(page, 'components-date-input--calendar')
    const day = (chosen: boolean) =>
      page.locator(`[aria-selected=${chosen}] > .hn-calendar-day`).first()
    expect(await style(day(true), 'background-color')).not.toBe(
      await style(day(false), 'background-color'),
    )
  })

  test('icons stay visible', async ({ page }) => {
    for (const [story, selector, part] of [
      ['select--default', '.hn-select-trigger', '::after'],
      ['search-input--default', '.hn-input-button', '::before'],
      ['date-input--default', '.hn-input-button', '::before'],
      ['file-input--files', '.hn-file-input-remove', '::before'],
    ] as const) {
      await openStory(page, `components-${story}`)
      const icon = page.locator(selector).first()
      expect(await style(icon, 'background-color', part), story).not.toBe(
        await style(page.locator('body'), 'background-color'),
      )
    }
  })
})
