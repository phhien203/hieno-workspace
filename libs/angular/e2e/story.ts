import { type Page, expect } from '@playwright/test'

/** Opens a story from the built Storybook and waits until its play function has passed. */
export async function openStory(page: Page, id: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`)
  const result = await page.waitForFunction(() => {
    const channel = Reflect.get(globalThis, '__STORYBOOK_ADDONS_CHANNEL__')
    return channel?.last('storyFinished')?.[0]
  })
  expect(await result.evaluate(({ status }) => status)).toBe('success')
  await page.evaluate(() => document.fonts.ready)
}
