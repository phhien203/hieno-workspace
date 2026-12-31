import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

const isPhone = { width: 320, height: 640 }

test('a message scroller stays where people read', async ({ page }) => {
  await openStory(page, 'components-message-scroller--default')
  const area = page.getByRole('region', { name: 'Messages' })
  const top = () => area.evaluate((element) => element.scrollTop)
  const left = () =>
    area.evaluate(
      (element) =>
        element.scrollHeight - element.clientHeight - element.scrollTop,
    )
  const add = page.getByRole('button', { name: 'Add a message' })
  await expect.poll(left).toBeLessThanOrEqual(1)

  await area.hover()
  await page.mouse.wheel(0, -300)
  const latest = page.getByRole('button', { name: 'Latest message' })
  await expect(latest).toBeVisible()
  await expect.poll(left).toBeGreaterThan(200)
  const before = await top()
  await add.click()
  await expect(page.getByText('New', { exact: true })).toHaveCount(2)
  expect(await top()).toBe(before)

  await latest.click()
  await expect.poll(left).toBeLessThanOrEqual(1)
  await expect(area).toBeFocused()
  await add.click()
  await expect(page.getByText('New', { exact: true })).toHaveCount(3)
  await expect.poll(left).toBeLessThanOrEqual(1)

  // The keyboard scrolls it too, and it then stays there.
  await area.focus()
  await page.keyboard.press('Home')
  await expect.poll(top).toBe(0)
  await add.click()
  await expect(page.getByText('New', { exact: true })).toHaveCount(4)
  expect(await top()).toBe(0)
})

test('people scroll a carousel with the keyboard', async ({ page }) => {
  await openStory(page, 'components-carousel--default')
  const status = page.getByRole('status')
  const area = page.locator('.hn-carousel-scroll')
  const step = await area.evaluate(
    (element) => (element.scrollWidth - element.clientWidth) / 4,
  )
  await area.focus()
  for (const slide of [1, 2, 3, 4]) {
    await page.keyboard.press('ArrowRight')
    // The browser ignores keys until it has stopped at the slide.
    await expect
      .poll(() => area.evaluate((element) => element.scrollLeft))
      .toBeCloseTo(slide * step, 0)
    await expect(status).toHaveText(`${slide + 1} of 5`)
  }
  await expect(page.getByRole('button', { name: 'Next' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )

  // The link of another slide scrolls into view when it takes focus.
  await openStory(page, 'components-carousel--default')
  await page.getByRole('link', { name: 'Event 2' }).focus()
  await expect(status).toHaveText('2 of 5')

  // The same slide stays when the window changes.
  await page.setViewportSize(isPhone)
  await expect(status).toHaveText('2 of 5')
})

test('a chart shows the values under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  for (const [story, x, text] of [
    ['default', 0.1, 'January Books 420 Films 180 Games 90'],
    ['right-to-left', 0.9, 'يناير كتب 40 أفلام 20'],
  ] as const) {
    await openStory(page, `components-chart--${story}`)
    const box = await page.locator('.hn-chart-drawing').boundingBox()
    if (!box) throw new Error('There is no drawing')
    const values = page.locator('.hn-chart-values')
    // Also over a bar or a line of the grid.
    for (const y of [0.1, 0.9]) {
      await page.mouse.move(box.x + box.width * x, box.y + box.height * y)
      await expect(values).toHaveText(text)
    }
    await page.mouse.move(box.x + 5, box.y - 40)
    await expect(values).toHaveText('')
  }
})

test('the components fit on a small screen', async ({ page }) => {
  await page.setViewportSize(isPhone)
  for (const id of [
    'message--conversation',
    'bubble--reactions',
    'attachment--states',
    'marker--line',
    'trace--open',
    'message-scroller--earlier',
    'questionnaire--with-error',
    'questionnaire--optional',
    'carousel--default',
    'chart--default',
    'chart--six-series-of-lines',
    'chart--table-open',
  ]) {
    await openStory(page, `components-${id}`)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(width, id).toBeLessThanOrEqual(320)
  }
})

test('forced colours keep states and series apart', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await openStory(page, 'components-bubble--reactions')
  const thanks = page.getByRole('button', { name: 'Thanks 3' }).first()
  const helpful = page.getByRole('button', { name: 'Helpful 1' }).first()
  expect(await style(thanks, 'background-color')).not.toBe(
    await style(helpful, 'background-color'),
  )
  await expect(page.locator('.hn-bubble').first()).toHaveCSS(
    'outline-style',
    'solid',
  )

  await openStory(page, 'components-trace--open')
  const icon = page.locator('.hn-trace-icon').first()
  expect(await style(icon, 'background-color')).toBe(
    await style(page.locator('.hn-trace-label').first(), 'color'),
  )

  await openStory(page, 'components-chart--six-series-of-bars')
  const colors = await page
    .locator('.hn-chart-legend .hn-chart-bar-key')
    .evaluateAll((bars) => bars.map((bar) => getComputedStyle(bar).fill))
  const patterns = await page
    .locator('.hn-chart-legend .hn-chart-pattern')
    .evaluateAll((all) => all.map((pattern) => pattern.getAttribute('fill')))
  expect(new Set(colors).size).toBe(1)
  expect(new Set(patterns).size).toBe(5)
})
