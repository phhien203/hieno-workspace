import { type Locator, expect, test } from '@playwright/test'
import { openStory } from './story'

function style(locator: Locator, property: string) {
  return locator.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  )
}

test('reacts to a real pointer', async ({ page }) => {
  await openStory(page, 'components-button--secondary')
  const button = page.getByRole('button')
  await expect(button).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')

  await button.hover()
  await expect(button).toHaveCSS('background-color', 'rgb(245, 239, 250)')
  await expect(button).toHaveCSS('outline-style', 'none')

  await page.mouse.down()
  await expect(button).toHaveCSS('outline-style', 'solid')
})

test('stays disabled under the pointer', async ({ page }) => {
  await openStory(page, 'components-button--disabled')
  const button = page.getByRole('button', { name: 'primary' })

  await button.hover({ force: true })
  await expect(button).toHaveCSS('background-color', 'rgb(230, 230, 230)')
})

test('a disabled link ignores every mouse button', async ({
  page,
  context,
}) => {
  await openStory(page, 'components-button--disabled-link')
  const box = await page.getByRole('link').boundingBox()
  if (!box) throw new Error('The link is not visible')
  const url = page.url()

  for (const button of ['left', 'middle'] as const) {
    await page.mouse.click(box.x + 10, box.y + 10, { button })
  }
  await page.waitForTimeout(300)

  expect(page.url()).toBe(url)
  expect(context.pages()).toHaveLength(1)
})

test('has no motion when people ask for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openStory(page, 'components-button--primary')
  const button = page.getByRole('button')

  await expect(button).toHaveCSS('transition-duration', '0s')
  await expect(button).toHaveCSS('animation-name', 'none')
})

test.describe('with forced colours', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ forcedColors: 'active' }))

  for (const id of ['clear', 'primary', 'link']) {
    test(`${id} keeps a visible edge and focus indicator`, async ({ page }) => {
      await openStory(page, `components-button--${id}`)
      const button = page.locator('.hn-button')
      const background = await style(button, 'background-color')

      expect(await style(button, 'border-top-color')).not.toBe(background)
      const edge = await style(button, 'border-top-color')
      await button.hover()
      expect(await style(button, 'border-top-color')).not.toBe(edge)

      await button.focus()
      await expect(button).toHaveCSS('outline-style', 'solid')
      expect(await style(button, 'outline-color')).not.toBe(background)
    })
  }

  test('a disabled link differs from an enabled one', async ({ page }) => {
    await openStory(page, 'components-button--link')
    const enabled = await style(page.getByRole('link'), 'color')
    await openStory(page, 'components-button--disabled-link')

    expect(await style(page.getByRole('link'), 'color')).not.toBe(enabled)
  })
})
