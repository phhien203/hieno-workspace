import { expect, test } from '@playwright/test'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { openStory } from './story'

const root = join(import.meta.dirname, '..')
const index: { entries: Record<string, { type: string }> } = JSON.parse(
  readFileSync(join(root, 'dist-storybook/index.json'), 'utf8'),
)
const stories = Object.entries(index.entries)
  .filter(([, entry]) => entry.type === 'story')
  .map(([id]) => id)

const OVERLAYS =
  /^components-(command--in-dialog|(context-menu|cookie-consent|dialog|drawer|dropdown-menu|hover-card|menubar|popover|sheet)--)/

for (const id of stories) {
  test(`${id} looks the same`, async ({ page }) => {
    // Overlays depend on the height of the window, not of the page.
    if (OVERLAYS.test(id)) {
      await page.setViewportSize({ width: 900, height: 600 })
    }
    // The other stories of the header show how it looks on a small screen.
    if (/^components-header--(default|focus|hover|right|submenu)/.test(id)) {
      await page.setViewportSize({ width: 1100, height: 300 })
    }
    await openStory(page, id)
    await expect(page).toHaveScreenshot(`${id}.png`, { fullPage: true })
  })
}

test('every baseline belongs to a story', () => {
  const baselines = readdirSync(join(root, 'e2e/baselines'))

  expect(baselines.sort()).toEqual(stories.map((id) => `${id}.png`).sort())
})
