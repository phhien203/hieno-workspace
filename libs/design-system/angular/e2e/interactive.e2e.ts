import { type Page, expect, test } from '@playwright/test'
import { openStory, style } from './story'

const isPhone = { width: 320, height: 640 }

async function drag(page: Page, selector: string, x: number, y: number) {
  const box = await page.locator(selector).boundingBox()
  if (!box) throw new Error(`${selector} is not visible`)
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x + x / 2, start.y + y / 2)
  await page.mouse.move(start.x + x, start.y + y)
  await page.mouse.up()
}

test('a slider works with the keyboard and the pointer', async ({ page }) => {
  await openStory(page, 'components-slider--default')
  const slider = page.getByRole('slider')
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slider).toHaveAccessibleName('Distance: 25 km')
  await page.keyboard.press('Home')
  await expect(slider).toHaveAccessibleName('Distance: 0 km')

  const box = await slider.boundingBox()
  await slider.click({ position: { x: (box?.width ?? 0) - 2, y: 20 } })
  await expect(slider).toHaveAccessibleName('Distance: 50 km')

  await openStory(page, 'components-slider--right-to-left')
  await page.getByRole('slider').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('slider')).toHaveValue('21')
})

test('people drag and press the handle of a resizable', async ({ page }) => {
  await openStory(page, 'components-resizable--default')
  const handle = page.getByRole('separator')
  const value = async () => Number(await handle.getAttribute('aria-valuenow'))
  await expect(handle).toHaveAttribute('aria-valuenow', '20')
  await drag(page, '.hn-resizable-handle', 200, 0)
  await expect.poll(value).toBeGreaterThan(40)
  expect(await value()).toBeLessThan(47)
  await drag(page, '.hn-resizable-handle', 800, 0)
  await expect(handle).toHaveAttribute('aria-valuenow', '70')
  await handle.click()
  await expect(handle).toHaveAttribute('aria-valuenow', '20')

  await openStory(page, 'components-resizable--right-to-left')
  const before = await value()
  await drag(page, '.hn-resizable-handle', -100, 0)
  await expect.poll(value).toBeGreaterThan(before)
})

test('people drag a drawer down to close it', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-drawer--open')
  const drawer = page.locator('.hn-drawer')
  await drag(page, '.hn-drawer-handle', 0, 20)
  await expect(drawer).toBeVisible()
  await expect(drawer).toHaveCSS('translate', 'none')
  await drag(page, '.hn-drawer-handle', 0, 150)
  await expect(drawer).toHaveCount(0)

  await openStory(page, 'components-drawer--open')
  await page.mouse.click(5, 5)
  await expect(drawer).toHaveCount(0)
})

test('menus work with a real keyboard and pointer', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-dropdown-menu--default')
  const button = page.getByRole('button', { name: 'Actions' })
  await button.focus()
  for (const key of ['Enter', 'Space', 'ArrowDown']) {
    await page.keyboard.press(key)
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(button).toBeFocused()
  }
  await button.click()
  await page.getByRole('menuitem', { name: 'Move' }).click({ force: true })
  await expect(page.getByRole('menu')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await button.click()
  await page.mouse.click(600, 30)
  await expect(page.getByRole('menu')).toHaveCount(0)

  await openStory(page, 'components-dropdown-menu--items')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await button.click()
  await page.getByRole('menuitem', { name: 'Share' }).hover()
  await expect(page.getByRole('menuitem', { name: 'Email' })).toBeVisible()
  // The submenu is open already, and a press does not close it.
  await page.getByRole('menuitem', { name: 'Share' }).click()
  await expect(page.getByRole('menuitem', { name: 'Email' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'Email' }).click()
  await expect(page.getByRole('menu')).toHaveCount(0)
})

test('a context menu opens with the right button and the keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-context-menu--default')
  const button = page.getByRole('button')
  await button.focus()
  await page.getByText('Application.pdf').click({ button: 'right' })
  await expect(page.getByRole('menu')).toBeVisible()
  await page.mouse.click(600, 500)
  await expect(page.getByRole('menu')).toHaveCount(0)

  await button.focus()
  await page.keyboard.press('Shift+F10')
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(button).toBeFocused()
})

test('the menus of a menubar follow the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-menubar--default')
  await page.getByRole('menuitem', { name: 'File' }).click()
  await expect(page.getByRole('menu', { name: 'File' })).toBeVisible()
  await page.getByRole('menuitem', { name: 'Edit' }).hover()
  await expect(page.getByRole('menu', { name: 'Edit' })).toBeVisible()
  await expect(page.getByRole('menu')).toHaveCount(1)
})

test('people can move the pointer to a hover card', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-hover-card--default')
  const card = page.locator('.hn-hover-card')
  await page.getByRole('link').hover()
  await expect(card).toBeVisible()
  await card.hover()
  await page.waitForTimeout(500)
  await expect(card).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card).toHaveCount(0)
})

test('a popover and a panel of a navigation menu close outside', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 600 })
  await openStory(page, 'components-popover--open')
  const button = page.getByRole('button', { name: 'Rename' })
  await button.click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await button.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.mouse.click(600, 100)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await openStory(page, 'components-navigation-menu--open')
  await page.mouse.click(600, 220)
  await expect(page.getByRole('link', { name: 'Music' })).toBeHidden()
  await page.getByRole('button', { name: 'Services' }).click()
  await expect(page.getByRole('link', { name: 'Music' })).toBeVisible()
})

test('people choose a command with the pointer', async ({ page }) => {
  await openStory(page, 'components-command--default')
  const option = page.getByRole('option', { name: 'Settings' })
  await option.hover()
  await expect(option).toHaveAttribute('aria-selected', 'true')
  await option.click()
  await expect(page.getByRole('status').last()).toHaveText('Settings')
})

test('a code goes into its boxes with a real keyboard', async ({ page }) => {
  await openStory(page, 'components-input-otp--hover')
  const input = page.getByRole('textbox')
  await input.click()
  await page.keyboard.type('12a34567')
  await expect(input).toHaveValue('123456')
  await expect(input).toHaveJSProperty('scrollLeft', 0)

  // A mistake in the middle does not move the cursor to the end.
  await page.keyboard.press('Backspace')
  await page.keyboard.press('Home')
  await page.keyboard.type('x9')
  await expect(input).toHaveValue('912345')
})

test('the search of the browser can look in a closed collapsible', async ({
  page,
}) => {
  await openStory(page, 'components-collapsible--default')
  await expect(page.locator('.hn-collapsible')).toHaveAttribute(
    'hidden',
    'until-found',
  )
})

test('a touch on a link does not open its hover card', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true })
  await openStory(page, 'components-hover-card--default')
  await page.getByRole('link').tap()
  await page.waitForTimeout(800)
  await expect(page.locator('.hn-hover-card')).toHaveCount(0)
  await page.close()
})

test('hidden content stays hidden in browsers without until-found', async ({
  page,
}) => {
  await openStory(page, 'components-collapsible--default')
  const content = page.locator('.hn-collapsible')
  await content.evaluate((element) => element.setAttribute('hidden', ''))
  await expect(content).toHaveCSS('display', 'none')
})

test('a new search shows the first command', async ({ page }) => {
  await openStory(page, 'components-command--default')
  const list = page.getByRole('listbox')
  await list.evaluate((element) => {
    element.style.maxBlockSize = '120px'
  })
  await page.getByRole('combobox').focus()
  await page.keyboard.press('ArrowUp')
  expect(await list.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.type('e')
  await expect.poll(() => list.evaluate((e) => e.scrollTop)).toBe(0)
})

test('no interactive component is wider than a small screen', async ({
  page,
}) => {
  await page.setViewportSize(isPhone)
  for (const story of [
    'collapsible--open',
    'command--default',
    'command--in-dialog',
    'context-menu--open',
    'drawer--open',
    'dropdown-menu--choices',
    'dropdown-menu--long-texts',
    'hover-card--open',
    'input-otp--default',
    'menubar--open',
    'navigation-menu--open',
    'popover--open',
    'resizable--default',
    'scroll-area--default',
    'sheet--open',
    'slider--default',
    'toggle--icons',
    'toggle-group--default',
  ]) {
    // Some play functions measure a larger screen.
    await page.goto(`/iframe.html?id=components-${story}&viewMode=story`)
    await expect(page.locator('#storybook-root > *').first()).toBeAttached()
    await page.waitForTimeout(100)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(width, story).toBe(320)
  }

  // The last box is inside the screen too.
  await openStory(page, 'components-input-otp--filled')
  const input = page.getByRole('textbox')
  const boxes = Number.parseFloat(await style(input, 'margin-right'))
  const right = await input.evaluate((e) => e.getBoundingClientRect().right)
  expect(right + boxes).toBeLessThanOrEqual(320)
})

test('forced colours keep what the interactive components show', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await page.setViewportSize({ width: 900, height: 600 })
  // A pressed toggle, the line of a slider and the boxes of a code are backgrounds.
  await openStory(page, 'components-toggle--hover')
  const [released, pressed] = await Promise.all(
    ['Bold', 'Italic'].map((name) =>
      style(page.getByRole('button', { name }), 'background-color'),
    ),
  )
  expect(pressed).not.toBe(released)
  await openStory(page, 'components-slider--default')
  await expect(page.getByRole('slider')).toHaveCSS(
    'forced-color-adjust',
    'none',
  )
  await openStory(page, 'components-input-otp--filled')
  await expect(page.getByRole('textbox')).toHaveCSS(
    'forced-color-adjust',
    'none',
  )

  // A disabled code keeps a box that its text can be read on.
  await openStory(page, 'components-input-otp--filled')
  const filled = await style(page.getByRole('textbox'), 'background-image')
  await openStory(page, 'components-input-otp--disabled')
  const field = /rgb\(255, 255, 255\)|rgb\(0, 0, 0\)/
  expect(filled).toMatch(field)
  expect(await style(page.getByRole('textbox'), 'background-image')).toMatch(
    field,
  )

  for (const [story, selector, pseudo] of [
    ['resizable--vertical', '.hn-resizable-handle', '::after'],
    ['drawer--open', '.hn-drawer-handle', '::before'],
    ['dropdown-menu--choices', '[aria-checked=true] >> nth=0', '::before'],
    ['dropdown-menu--items', '[role=menuitem][aria-haspopup]', '::after'],
    ['navigation-menu--default', '[aria-expanded]', '::after'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const canvas = await style(page.locator('body'), 'background-color')
    expect(
      await style(page.locator(selector), 'background-color', pseudo),
      story,
    ).not.toBe(canvas)
  }
})

test('nothing moves by itself', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  for (const [story, selector] of [
    ['sheet--open', '.hn-sheet'],
    ['drawer--open', '.hn-drawer'],
    ['popover--open', '.hn-popover'],
    ['dropdown-menu--choices', '.hn-menu'],
  ] as const) {
    await openStory(page, `components-${story}`)
    const element = page.locator(selector)
    await expect(element, story).toHaveCSS('animation-name', 'none')
    await expect(element, story).toHaveCSS('transition-duration', '0s')
  }
})
