import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

test('the button of a code block copies the code', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openStory(page, 'components-code-block--highlighted')
  await page.getByRole('button', { name: 'Copy brand.ts' }).click()

  await expect(page.getByRole('status')).toHaveText('Copied')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "const color = '#5b2a86'",
  )
})

test('a code block scrolls with the keyboard', async ({ page }) => {
  await openStory(page, 'components-code-block--scrolling')
  const area = page.getByRole('region', { name: 'Terminal' })
  await area.focus()
  await page.keyboard.press('ArrowRight')

  await expect
    .poll(() => area.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0)
})

test('a native select works with the keyboard, and a press on its icon', async ({
  page,
}) => {
  await openStory(page, 'components-native-select--default')
  const select = page.getByRole('combobox')
  await select.focus()
  await page.keyboard.press('s')
  await expect(select).toHaveValue('Swedish')
  await page.keyboard.press('ArrowDown')
  await expect(select).toHaveValue('English')

  // The icon does not cover the select.
  const isSelect = await select.evaluate((element) => {
    const box = element.getBoundingClientRect()
    const y = box.top + box.height / 2
    return document.elementFromPoint(box.right - 28, y) === element
  })
  expect(isSelect).toBe(true)
})

test('the area of an aspect ratio does not cut off a focus indicator', async ({
  page,
}) => {
  await openStory(page, 'components-aspect-ratio--default')
  await expect(page.locator('.hn-aspect-ratio')).toHaveCSS(
    'overflow',
    'visible',
  )
})

test('an item reacts to a real pointer', async ({ page }) => {
  await openStory(page, 'components-item--links')
  const link = page.getByRole('link', { name: 'Book a room' })
  await expect(link).toHaveAccessibleName(
    'Book a room For groups of up to 12 people',
  )
  await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')

  await link.hover()
  await expect(link).toHaveCSS('background-color', 'rgb(242, 242, 242)')
})

test('nothing moves with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openStory(page, 'components-skeleton--default')
  await expect(page.locator('.hn-skeleton')).toHaveCSS('animation-name', 'none')

  // The story expects the animation, so this uses another one.
  await openStory(page, 'components-progress--values')
  const bar = page.getByRole('progressbar', { name: 'Half' })
  await bar.evaluate((element) => element.removeAttribute('value'))
  await expect(bar).toHaveCSS('animation-name', 'hn-progress-fade')
})

test('no display component is wider than a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const story of [
    'typography--headings',
    'typography--prose',
    'aspect-ratio--ratios',
    'button-group--default',
    'code-block--default',
    'code-block--scrolling',
    'empty--default',
    'item--group',
    'kbd--names',
    'native-select--default',
    'progress--default',
    'skeleton--in-card',
  ]) {
    await openStory(page, `components-${story}`)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(width, story).toBe(320)
  }
})

test('forced colours keep edges, bars and icons', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  for (const [story, selector] of [
    ['avatar--default', '.hn-avatar'],
    ['code-block--default', '.hn-code-block'],
    ['kbd--default', '.hn-kbd'],
    ['skeleton--default', '.hn-skeleton'],
    ['separator--default', '.hn-separator'],
    ['progress--default', '.hn-progress'],
    ['empty--border', '.hn-empty'],
    ['button-group--variants', '.hn-button >> nth=0'],
    ['typography--prose', '.hn-prose code'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const element = page.locator(selector)
    await expect(element, story).not.toHaveCSS('border-top-style', 'none')
    const canvas = await style(page.locator('body'), 'background-color')
    expect(await style(element, 'border-top-color'), story).not.toBe(canvas)
  }

  // These draw something with a background, which forced colours would replace.
  for (const [story, selector, pseudo] of [
    ['code-block--default', '.hn-code-block-copy-icon', undefined],
    ['native-select--default', '.hn-native-select', '::after'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const canvas = await style(page.locator('body'), 'background-color')
    const drawing = page.locator(selector)
    expect(await style(drawing, 'background-color', pseudo), story).not.toBe(
      canvas,
    )
  }

  // The browser does not tell the colour of a part that it draws itself.
  await openStory(page, 'components-progress--values')
  const [none, half] = await Promise.all(
    ['Not started', 'Half'].map((name) =>
      page.getByRole('progressbar', { name }).screenshot(),
    ),
  )
  expect(half?.equals(none as Buffer)).toBe(false)
  await openStory(page, 'components-progress--unknown')
  await expect(page.getByRole('progressbar')).toHaveCSS(
    'background-image',
    /linear-gradient/,
  )

  await openStory(page, 'components-item--links')
  await page.getByRole('link', { name: 'Book a room' }).hover()
  await expect(page.getByRole('link', { name: 'Book a room' })).toHaveCSS(
    'outline-style',
    'solid',
  )
})
