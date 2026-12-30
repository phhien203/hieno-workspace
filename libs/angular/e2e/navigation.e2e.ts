import { expect, test } from '@playwright/test'
import { openStory, style } from './story'

const isWide = { width: 1100, height: 700 }
const isSmall = { width: 320, height: 640 }

/** The page itself does not scroll sideways. WCAG asks for this at 320 pixels. */
const overflow = () =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth

for (const id of [
  'components-breadcrumb--default',
  'components-cookie-consent--groups',
  'components-cookie-consent--settings',
  'components-footer--default',
  'components-header--default',
  'components-header--long-texts',
  'components-linkbox--default',
  'components-pagination--many',
  'components-step-by-step--default',
  'components-stepper--default',
  'components-tabs--default',
]) {
  test(`${id} fits on a small screen`, async ({ page }) => {
    await page.setViewportSize(isSmall)
    // Some play functions need parts that a small screen hides.
    await page.goto(`/iframe.html?id=${id}&viewMode=story`)
    await expect(page.locator('#storybook-root > *').first()).toBeAttached()
    expect(await page.evaluate(overflow)).toBe(0)
  })
}

test('a breadcrumb shows only the way back on a small screen', async ({
  page,
}) => {
  await page.setViewportSize(isWide)
  await openStory(page, 'components-breadcrumb--without-current-page')
  await expect(page.getByRole('link')).toHaveCount(2)

  await page.setViewportSize(isSmall)
  await expect(page.getByRole('link')).toHaveCount(1)
  await expect(page.getByRole('link')).toHaveText('Services')
})

test('people can press a linkbox anywhere', async ({ page }) => {
  await openStory(page, 'components-linkbox--default')
  await page.getByText('Learn an instrument').click({ force: true })
  await expect(page).toHaveURL(/#music$/)
})

test('a small pagination keeps the names of its buttons', async ({ page }) => {
  await openStory(page, 'components-pagination--small-space')
  const next = page.getByRole('button', { name: 'Next' })
  const box = await next.boundingBox()

  expect(box?.width).toBeGreaterThanOrEqual(40)
  expect(box?.height).toBeGreaterThanOrEqual(44)
  expect(box?.width).toBeLessThan(60)
})

test('a side navigation opens over the content on a small screen', async ({
  page,
}) => {
  await page.setViewportSize(isWide)
  await openStory(page, 'components-side-navigation--default')
  const toggle = page.getByRole('button', { name: 'Library' })
  const link = page.getByRole('link', { name: 'About us' })
  await expect(toggle).toBeHidden()

  await page.setViewportSize(isSmall)
  await expect(link).toBeHidden()
  await toggle.click()
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(toggle).toBeFocused()

  await toggle.click()
  await expect(link).toBeVisible()
  await page.mouse.click(310, 630)
  await expect(link).toBeHidden()
})

for (const [name, id, area] of [
  ['tabs', 'components-tabs--many', '.hn-tabs-scroll'],
  ['steps', 'components-stepper--many', '.hn-stepper-scroll'],
] as const) {
  test(`the buttons at the edges scroll the ${name}`, async ({ page }) => {
    await openStory(page, id)
    const position = () =>
      page.locator(area).evaluate((element) => element.scrollLeft)
    const start = page.locator('.hn-scroll-button[data-side=start]')
    const end = page.locator('.hn-scroll-button[data-side=end]')

    // The button disappears at the start.
    await expect(async () => {
      if (await start.isVisible()) await start.click({ timeout: 500 })
      expect(await position()).toBe(0)
    }).toPass()
    await end.click()
    await expect.poll(position).toBeGreaterThan(0)
  })
}

test('the keyboard scrolls to a tab that is not visible', async ({ page }) => {
  await openStory(page, 'components-tabs--many')
  await page.getByRole('tab', { name: 'School', exact: true }).focus()
  await page.keyboard.press('End')
  const tab = page.getByRole('tab', { name: 'Sports' })

  await expect(tab).toBeFocused()
  await expect(tab).toBeInViewport({ ratio: 0.9 })
})

test('a closed tab is not in the way of the keyboard', async ({ page }) => {
  await openStory(page, 'components-tabs--small')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('tabpanel')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('#storybook-root :focus')).toHaveCount(0)
})

test('the navigation of a header opens with a button on a small screen', async ({
  page,
}) => {
  await page.setViewportSize(isWide)
  await openStory(page, 'components-header--hover')
  const toggle = page.getByRole('button', { name: 'Menu' })
  const link = page.getByRole('link', { name: 'Loans' })
  await expect(toggle).toBeHidden()
  await expect(link).toBeVisible()

  await page.setViewportSize(isSmall)
  await expect(link).toBeHidden()
  await toggle.click()
  await expect(link).toBeVisible()
  await page.getByRole('button', { name: 'Services' }).click()
  await expect(page.getByRole('link', { name: 'Rooms' })).toBeVisible()
  // The first press closes the submenu, and the second one the navigation.
  await page.keyboard.press('Escape')
  await expect(page.getByRole('link', { name: 'Rooms' })).toBeHidden()
  await expect(link).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(link).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('the menus of a header stay on a small screen', async ({ page }) => {
  await page.setViewportSize(isWide)
  await openStory(page, 'components-header--open-menu')
  await page.setViewportSize(isSmall)
  const panel = page.locator('.hn-header-panel:not([hidden])')
  await expect(panel).toBeVisible()
  const { x = -1, width = 0 } = (await panel.boundingBox()) ?? {}

  expect(x).toBeGreaterThanOrEqual(0)
  expect(x + width).toBeLessThanOrEqual(isSmall.width)
})

test('a menu closes when focus or the pointer goes somewhere else', async ({
  page,
}) => {
  await page.setViewportSize(isWide)
  await openStory(page, 'components-header--open-menu')
  const item = page.getByRole('button', { name: 'Log out' })
  await expect(item).toBeVisible()
  await item.focus()
  await page.keyboard.press('Tab')
  await expect(item).toBeHidden()

  await page.getByRole('button', { name: 'Account' }).click()
  await expect(item).toBeVisible()
  await page.mouse.click(500, 650)
  await expect(item).toBeHidden()
})

test('a skip link is visible only while it has focus', async ({ page }) => {
  await openStory(page, 'components-header--skip-link')
  const link = page.getByRole('link', { name: 'Skip to the content' })
  await link.focus()
  expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(24)
  await link.blur()
  expect((await link.boundingBox())?.height).toBe(1)
})

test('a cookie banner leaves the page usable and hides nothing for good', async ({
  page,
}) => {
  await page.setViewportSize(isSmall)
  await openStory(page, 'components-cookie-consent--groups')
  const panel = page.locator('.hn-cookie-banner-panel')
  const height = (await panel.boundingBox())?.height ?? 0
  expect(height).toBeLessThanOrEqual(0.8 * isSmall.height + 1)
  expect(await style(page.locator('html'), 'padding-bottom')).toBe(
    `${height}px`,
  )

  // Nothing is modal, and Escape is not a choice.
  await page.keyboard.press('Escape')
  await expect(panel).toBeVisible()
  await page
    .getByRole('button', { name: 'Accept only necessary cookies' })
    .click()
  await expect(panel).toHaveCount(0)
  expect(await style(page.locator('html'), 'padding-bottom')).toBe('0px')
})

test('accepting and refusing look the same', async ({ page }) => {
  await openStory(page, 'components-cookie-consent--open')
  const look = (name: string) =>
    page.getByRole('button', { name }).evaluate((element) => {
      const { backgroundColor, borderColor, color, fontSize, fontWeight } =
        getComputedStyle(element)
      const { height, top } = element.getBoundingClientRect()
      return {
        backgroundColor,
        borderColor,
        color,
        fontSize,
        fontWeight,
        height,
        top,
      }
    })

  expect(await look('Accept all cookies')).toEqual(
    await look('Accept only necessary cookies'),
  )
})

test('forced colours show the open tab and the current page', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  const highlight = await page.evaluate(() => {
    document.body.style.color = 'Highlight'
    return getComputedStyle(document.body).color
  })

  await openStory(page, 'components-tabs--small')
  const tab = (name: string) => page.getByRole('tab', { name })
  expect(await style(tab('Daycare'), 'border-bottom-color')).toBe(highlight)
  expect(await style(tab('School'), 'border-bottom-color')).not.toBe(highlight)

  await openStory(page, 'components-side-navigation--closed-group')
  expect(
    await style(
      page.getByRole('button', { name: 'Loans' }),
      'background-color',
      '::before',
    ),
  ).toBe(highlight)

  await openStory(page, 'components-pagination--last-page')
  expect(
    await style(page.getByRole('button', { name: 'Page 9' }), 'outline-color'),
  ).toBe(highlight)
})
