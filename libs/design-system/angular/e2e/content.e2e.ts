import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

test.beforeEach(({ page }) => page.setViewportSize({ width: 900, height: 600 }))

test('Tab does not leave an open dialog', async ({ page }) => {
  await openStory(page, 'components-dialog--open')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading')).toBeFocused()

  for (const name of ['Close', 'Renew', 'Cancel', 'Close']) {
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name })).toBeFocused()
  }
  await page.keyboard.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
})

test('a press outside leaves a dialog open', async ({ page }) => {
  await openStory(page, 'components-dialog--open')
  await page.mouse.click(5, 595)
  await expect(page.getByRole('dialog')).toBeVisible()

  await page.getByRole('button', { name: 'Close' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a long dialog fits on a small screen, and scrolls with the keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 480 })
  await openStory(page, 'components-dialog--long-texts')
  const content = page.locator('.hn-dialog-content')
  await expect(page.getByRole('heading')).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Accept' })).toBeInViewport({
    ratio: 1,
  })
  const panel = await page.locator('.hn-dialog').boundingBox()
  expect(panel?.width).toBeLessThanOrEqual(320)

  await content.focus()
  await page.keyboard.press('End')
  await expect
    .poll(() => content.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0)
})

test('a press on the text of a tooltip leaves it open, and one outside closes it', async ({
  page,
}) => {
  await openStory(page, 'components-tooltip--open')
  const popup = page.locator('.hn-tooltip-popup')
  await popup.click()
  await expect(popup).toBeVisible()
  await expect(page.getByRole('button')).toBeFocused()

  await page.mouse.click(890, 590)
  await expect(popup).toHaveCount(0)
})

test('a tooltip stays in a small window', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 })
  await openStory(page, 'components-tooltip--open')
  const box = await page.locator('.hn-tooltip-popup').boundingBox()

  expect(box?.x).toBeGreaterThanOrEqual(0)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320)
})

test('a notification waits under the pointer, and closes itself later', async ({
  page,
}) => {
  await openStory(page, 'components-notification--auto-close')
  const notification = page.locator('.hn-notification')
  const progress = page.locator('.hn-notification-progress')
  await page.getByRole('button', { name: 'Close' }).blur()
  await expect(progress).toBeVisible()

  await notification.hover()
  await expect(progress).toHaveCount(0)
  await page.waitForTimeout(5000)
  await expect(notification).toContainText('Copied')

  await page.mouse.move(890, 5)
  await expect(progress).toBeVisible()
  await expect(notification).toHaveText('', { timeout: 8000 })
})

test('a closed notification does not cover the page', async ({ page }) => {
  await openStory(page, 'components-notification--toast')
  const notification = page.locator('.hn-notification')
  await page.getByRole('button', { name: 'Close' }).click()

  await expect(notification).toHaveCSS('height', '0px')
  await expect(notification).toHaveCSS('border-top-width', '0px')
})

test('links in an accordion work with the keyboard', async ({ page }) => {
  await openStory(page, 'components-accordion--default')
  await page.getByRole('button').press('Enter')
  await page.getByRole('link').press('Enter')

  await expect(page).toHaveURL(/#identity$/)
})

test('a table that does not fit scrolls, and shows where there is more', async ({
  page,
}) => {
  await openStory(page, 'components-table--scrolling')
  const table = page.locator('.hn-table')
  expect(await style(table, 'display', '::before')).toBe('none')
  expect(await style(table, 'display', '::after')).toBe('block')

  await page.getByRole('region').press('End')
  await page.getByRole('region').evaluate((area) => {
    area.scrollLeft = area.scrollWidth
  })
  await expect.poll(() => style(table, 'display', '::before')).toBe('block')
  expect(await style(table, 'display', '::after')).toBe('none')

  // With enough space, it is not one more stop for the keyboard.
  await openStory(page, 'components-table--default')
  await expect(page.locator('.hn-table-scroll')).not.toHaveAttribute('tabindex')
})

test('nothing moves with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openStory(page, 'components-loading-spinner--default')
  await expect(page.locator('.hn-loading-spinner')).toHaveCSS(
    'animation-name',
    'hn-loading-spinner-fade',
  )

  await openStory(page, 'components-notification--auto-close')
  await page.getByRole('button', { name: 'Close' }).blur()
  await expect(page.locator('.hn-notification-progress')).toHaveCSS(
    'display',
    'none',
  )
})

test('people can press an area that is large enough', async ({ page }) => {
  for (const [story, selector, size] of [
    ['dialog--open', '.hn-dialog-close', 44],
    ['notification--dismissible', '.hn-notification-close', 44],
    ['accordion--sizes', '[data-size=small] .hn-accordion-trigger', 44],
    ['tag--removable', '.hn-tag >> nth=0', 32],
  ] as const) {
    await openStory(page, `components-${story}`)
    const box = await page.locator(selector).boundingBox()
    expect(box?.height, story).toBeGreaterThanOrEqual(size)
    expect(box?.width, story).toBeGreaterThanOrEqual(size)
  }
})

test('no layout is wider than a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const story of [
    'hero--image-end',
    'hero--background',
    'image-with-card--default',
    'section--variants',
    'columns--default',
    'card--variants',
    'table--sorting-and-selection',
    'notification--toast',
  ]) {
    await openStory(page, `components-${story}`)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(width, story).toBe(320)
  }
})

test('forced colours keep edges and icons', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await openStory(page, 'components-status-label--variants')
  await expect(page.locator('.hn-status-label').first()).toHaveCSS(
    'border-top-style',
    'solid',
  )

  await openStory(page, 'components-notification--default')
  const [icon, canvas] = await page
    .locator('.hn-notification-icon')
    .evaluate((element) => [
      getComputedStyle(element).backgroundColor,
      getComputedStyle(document.body).backgroundColor,
    ])
  expect(icon).not.toBe(canvas)

  await openStory(page, 'components-dialog--open')
  await expect(page.locator('.hn-dialog')).toHaveCSS('border-left-width', '2px')

  // These draw an icon with a background, which forced colours would replace.
  for (const [story, selector, pseudo] of [
    ['accordion--default', '.hn-accordion-trigger', '::after'],
    ['tag--removable', '.hn-tag', '::after'],
    ['tooltip--open', '.hn-tooltip-button', '::before'],
    ['table--selected', '.hn-table-sort', '::after'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const drawing = page.locator(selector).first()
    expect(await style(drawing, 'background-color', pseudo), story).not.toBe(
      canvas,
    )
  }
  await openStory(page, 'components-card--default')
  await expect(page.locator('.hn-card')).toHaveCSS('border-left-width', '2px')
  await openStory(page, 'components-loading-spinner--default')
  const spinner = page.locator('.hn-loading-spinner')
  expect(await style(spinner, 'border-right-color')).not.toBe(
    await style(spinner, 'border-top-color'),
  )
})
