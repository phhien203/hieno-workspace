import { type Page, expect, test } from '@playwright/test'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { openStory } from './story'

const root = join(import.meta.dirname, '..')
const index: { entries: Record<string, { type: string }> } = JSON.parse(
  readFileSync(
    resolve(
      root,
      process.env['HN_STORYBOOK'] ?? 'dist-storybook',
      'index.json',
    ),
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

// Base UI places a panel on whole pixels, and the Angular CDK between them. In these stories the
// edges of the letters then differ, depending on the width of the Arabic font. The numbers are a
// little above what CI finds. The other stories have the default of the configuration.
const ROUNDED: Record<string, number> = {
  'components-date-input--right-to-left': 800,
  'components-tooltip--right-to-left': 120,
}

// In Angular, an icon in the header and footer is in an element of its own, which makes the row of
// text 4 pixels higher, and some texts 2 pixels higher than the others in the row. Here they are in
// line. The test adds that element, and compares everything else.
function wrapIcons(page: Page) {
  return page.evaluate(() => {
    const icons = ':is(.hn-header-icon, .hn-footer-icon) > svg'
    for (const icon of document.querySelectorAll<SVGElement>(icons)) {
      const wrapper = document.createElement('span')
      wrapper.style.cssText =
        'display: inline-block; block-size: 1em; inline-size: 1em; overflow: hidden'
      icon.style.cssText = 'display: block; block-size: 1em; inline-size: 1em'
      icon.replaceWith(wrapper)
      wrapper.append(icon)
    }
  })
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
    if (/^components-(header|footer)--/.test(id)) {
      await wrapIcons(page)
    }
    if (id in DIFFERENT) return
    await expect(page).toHaveScreenshot(`${counterpart(id)}.png`, {
      fullPage: true,
      ...(id in ROUNDED && { maxDiffPixels: ROUNDED[id] }),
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
