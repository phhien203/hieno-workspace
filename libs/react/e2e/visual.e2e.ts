import { expect, test } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { openStory } from './story'

const root = join(import.meta.dirname, '..')
const index: { entries: Record<string, { type: string }> } = JSON.parse(
  readFileSync(
    join(root, process.env['HN_STORYBOOK'] ?? 'dist-storybook', 'index.json'),
    'utf8',
  ),
)
const stories = Object.entries(index.entries)
  .filter(([, entry]) => entry.type === 'story')
  .map(([id]) => id)

const OVERLAYS =
  /^components-(command--in-dialog|(context-menu|cookie-consent|dialog|drawer|dropdown-menu|hover-card|menubar|popover|sheet)--)/

/** The story of @hieno/angular that shows the same. Forms have another name there. */
function counterpart(id: string) {
  return id
    .replace(/--native-form$/, '--signal-forms')
    .replace(/--react-hook-form$/, '--reactive-forms')
}

// Stories that have nothing to compare with, or that differ for the reason given.
const DIFFERENT: Record<string, string> = {
  'foundations-icons--icons':
    'The names of the icons are those of lucide-react',
  'status-components--components': 'Work on the two packages differs',
  'status-licences--licences': 'It has the notices of this package too',
}

for (const id of stories) {
  test(`${id} looks the same as in Angular`, async ({ page }) => {
    // Overlays depend on the height of the window, not of the page.
    if (OVERLAYS.test(id)) {
      await page.setViewportSize({ width: 900, height: 600 })
    }
    // The other stories of the header show how it looks on a small screen.
    if (/^components-header--(default|focus|hover|right|submenu)/.test(id)) {
      await page.setViewportSize({ width: 1100, height: 300 })
    }
    await openStory(page, id)
    if (id in DIFFERENT) return
    await expect(page).toHaveScreenshot(`${counterpart(id)}.png`, {
      fullPage: true,
    })
  })
}

test('every component has the same stories as in Angular', () => {
  const missing = stories.filter(
    (id) =>
      !(id in DIFFERENT) &&
      !existsSync(
        join(root, '../angular/e2e/baselines', `${counterpart(id)}.png`),
      ),
  )
  expect(missing).toEqual([])
})
