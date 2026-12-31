import { type Locator, type Page, expect } from '@playwright/test'

// @hieno/react runs these tests against its own Storybook, where one kind of story has the name
// of another form library.
const isReact = process.env['HN_PACKAGE'] === 'react'

/** Opens a story from the built Storybook and waits until its play function has passed. */
export async function openStory(page: Page, name: string) {
  const id = isReact
    ? name.replace(/--reactive-forms$/, '--react-hook-form')
    : name
  await page.goto(`/iframe.html?id=${id}&viewMode=story`)
  const result = await page.waitForFunction(() => {
    const channel = Reflect.get(globalThis, '__STORYBOOK_ADDONS_CHANNEL__')
    return channel?.last('storyFinished')?.[0]
  })
  expect(await result.evaluate(({ status }) => status)).toBe('success')
  await page.evaluate(() => document.fonts.ready)
}

/** The computed value of a CSS property, also of a pseudo-element such as `::before`. */
export function style(locator: Locator, property: string, pseudo?: string) {
  return locator.evaluate(
    (element, [name, part]) =>
      getComputedStyle(element, part).getPropertyValue(name as string),
    [property, pseudo],
  )
}
