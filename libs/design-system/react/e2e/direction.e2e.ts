import { expect, test } from '@playwright/test'
import { openStory } from './story'

// The baselines show this only when the panel and its button have different widths, which depends
// on the fonts of the computer.
for (const [id, button, panel] of [
  ['dropdown-menu', '.hn-button', '.hn-menu'],
  ['popover', '.hn-button', '.hn-popover'],
] as const) {
  test(`${id} starts at the right edge of its button from right to left`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 600 })
    await openStory(page, `components-${id}--right-to-left`)
    const trigger = page.locator(button).first()
    await trigger.evaluate((element) => {
      element.style.inlineSize = '600px'
    })

    const end = (selector: typeof trigger) =>
      selector.evaluate((element) =>
        Math.round(element.getBoundingClientRect().right),
      )
    await expect
      .poll(async () =>
        Math.abs(
          (await end(page.locator(panel).first())) - (await end(trigger)),
        ),
      )
      .toBeLessThanOrEqual(1)
  })
}
