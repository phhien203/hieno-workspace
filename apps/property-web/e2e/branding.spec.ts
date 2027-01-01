import { type Page, expect, test } from '@playwright/test'
import {
  alert,
  expectAccessible,
  setBackend,
  signIn,
  switchCompany,
} from './property'

const PURPLE = '#7a1f5c'
const YELLOW = '#ffd400'
const LOGO = {
  name: 'logo.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
}

const brandColor = (page: Page) =>
  page.evaluate(() =>
    document.documentElement.style.getPropertyValue('--hn-color-brand'),
  )

const preview = (page: Page) => page.frameLocator('iframe[title="Preview"]')
const previewLogo = (page: Page) => preview(page).locator('header img').first()

const previewColor = (page: Page) =>
  preview(page)
    .locator('html')
    .evaluate((html) => html.style.getPropertyValue('--hn-color-brand'))

async function open(page: Page) {
  await signIn(page, 'Aino Virtanen', '/t/northside/branding')
  await expect(preview(page).getByText('Alder Yard')).toBeVisible()
}

test('an admin tries a brand, and publishes it', async ({ page }) => {
  await open(page)
  const before = await brandColor(page)
  await expectAccessible(page)

  await page.getByLabel('Colour', { exact: true }).fill(PURPLE)
  await page.getByLabel('New logo').setInputFiles(LOGO)
  await expect.poll(() => previewColor(page)).toBe(PURPLE)
  await expect(previewLogo(page)).toHaveAttribute('src', /^data:image\/png/)
  // Nobody else sees it yet, and neither does the page around the preview.
  expect(await brandColor(page)).toBe(before)

  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Your brand is published')).toBeVisible()
  expect(await brandColor(page)).toBe(PURPLE)
  await expect(page.locator('header img').first()).toHaveAttribute(
    'src',
    /^data:image\/png/,
  )
  await expectAccessible(page)

  // It is only the brand of this company, and it stays.
  await switchCompany(page, 'Harbour Property Services')
  expect(await brandColor(page)).not.toBe(PURPLE)
  await switchCompany(page, 'Northside Care')
  await expect(page.getByRole('heading', { name: 'Buildings' })).toBeVisible()
  expect(await brandColor(page)).toBe(PURPLE)
})

test('a colour that people cannot read is not published', async ({ page }) => {
  await open(page)
  const color = page.getByLabel('Colour', { exact: true })
  await color.fill(YELLOW)
  await expect(page.getByText('This colour is hard to read')).toBeVisible()
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Choose a darker colour')).toBeVisible()
  await expect(color).toBeFocused()
  await expect(page.getByText('Your brand is published')).toBeHidden()
  await expectAccessible(page)

  await page.getByRole('button', { name: /^Use #/ }).click()
  await expect(page.getByText('This colour is hard to read')).toBeHidden()
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Your brand is published')).toBeVisible()
})

test('half a colour does not break the preview, and undo brings the brand back', async ({
  page,
}) => {
  await open(page)
  const before = await brandColor(page)
  const color = page.getByLabel('Colour', { exact: true })
  await color.fill(PURPLE)
  await color.fill('#7a1')
  await expect.poll(() => previewColor(page)).toBe(PURPLE)
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Enter a colour, such as')).toBeVisible()

  await page.getByRole('button', { name: 'Undo changes' }).click()
  await expect(color).toHaveValue(before)
  await expect.poll(() => previewColor(page)).toBe(before)
})

test('a brand stays in the form when publishing fails', async ({ page }) => {
  await open(page)
  await setBackend(page, { fail: '/brand' })
  await page.getByLabel('Pick a colour').fill(PURPLE)
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(alert(page, 'We could not publish the brand')).toBeVisible()
  await expect(page.getByLabel('Colour', { exact: true })).toHaveValue(PURPLE)

  await setBackend(page, {})
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Your brand is published')).toBeVisible()
})

test('a file that is not an image gives a message', async ({ page }) => {
  await open(page)
  await page
    .getByLabel('New logo')
    .setInputFiles({ ...LOGO, buffer: Buffer.from('no image') })
  await expect(page.getByText('We could not read logo.png')).toBeVisible()
})

test('only admins see the branding', async ({ page }) => {
  await signIn(page, 'Mikko Laine', '/t/northside/branding')
  await expect(page.getByRole('heading')).toHaveText(/do not have access/)
  await page.goto('/t/northside/buildings')
  await expect(page.getByRole('link', { name: 'Inspections' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Branding' })).toBeHidden()
})

test('the branding fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await open(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
})

test('the demo can start again', async ({ page }) => {
  await open(page)
  const before = await brandColor(page)
  await page.getByLabel('Colour', { exact: true }).fill(PURPLE)
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(page.getByText('Your brand is published')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()

  await page.getByRole('button', { name: 'Reset the demo' }).click()
  await expectAccessible(page)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.getByText('The demo starts again')).toBeVisible()
  await signIn(page, 'Aino Virtanen', '/t/northside/buildings')
  expect(await brandColor(page)).toBe(before)
})
