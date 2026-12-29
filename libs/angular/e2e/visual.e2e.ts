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

for (const id of stories) {
  test(`${id} looks the same`, async ({ page }) => {
    // A dialog is as high as the window at most, whatever the height of the page.
    if (id.startsWith('components-dialog-')) {
      await page.setViewportSize({ width: 900, height: 600 })
    }
    await openStory(page, id)
    await expect(page).toHaveScreenshot(`${id}.png`, { fullPage: true })
  })
}

test('every baseline belongs to a story', () => {
  const baselines = readdirSync(join(root, 'e2e/baselines'))

  expect(baselines.sort()).toEqual(stories.map((id) => `${id}.png`).sort())
})
