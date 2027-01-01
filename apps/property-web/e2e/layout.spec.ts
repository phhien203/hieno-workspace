import { expect, test } from '@playwright/test'
import {
  alert,
  chooseCompany,
  expectAccessible,
  row,
  setBackend,
  signIn,
  switchCompany,
} from './property'

test('the sidebar stays small after a reload', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  const sidebar = page.getByRole('banner')
  await expect(sidebar).toHaveCSS('width', '256px')
  await page.getByRole('button', { name: 'Wide sidebar' }).click()
  await expect(sidebar).toHaveCSS('width', '64px')
  await page.reload()

  await expect(sidebar).toHaveCSS('width', '64px')
  await expect(
    page.getByRole('link', { name: 'Buildings', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(row(page, 'Alder Yard')).toBeVisible()
  await expectAccessible(page)
})

test('a small screen has the sidebar above the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await signIn(page, 'Aino Virtanen')
  await expect(row(page, 'Alder Yard')).toBeVisible()

  await expect(
    page.getByRole('link', { name: 'Buildings', exact: true }),
  ).toBeHidden()
  await page.getByRole('button', { name: 'Pages', exact: true }).click()
  await expect(
    page.getByRole('link', { name: 'Buildings', exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await expectAccessible(page)
})

test('people can skip to the content with the keyboard', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  await expect(row(page, 'Alder Yard')).toBeVisible()
  await page.reload()
  await expect(row(page, 'Alder Yard')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test('every page passes the automatic accessibility checks', async ({
  page,
}) => {
  await page.goto('/sign-in')
  await expect(
    page.getByRole('button', { name: 'Continue as Aino Virtanen' }),
  ).toBeVisible()
  await expectAccessible(page)

  await signIn(page, 'Aino Virtanen')
  await expect(row(page, 'Alder Yard')).toBeVisible()
  await expectAccessible(page)

  await page.goto('/t/harbour/buildings')
  await expect(page).toHaveURL(/select-company/)
  await expectAccessible(page)
  await chooseCompany(page, 'Harbour Property Services')
  await expect(row(page, 'Anchor Flats')).toBeVisible()
  await expectAccessible(page)

  await switchCompany(page, 'Northside Care')
  await page.goto('/t/northside/buildings?search=castle')
  await expect(page.getByText('No buildings found')).toBeVisible()
  await expectAccessible(page)

  await page.goto('/t/northside/buildings/new')
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(page.getByLabel('Name')).toBeFocused()
  await expectAccessible(page)

  await setBackend(page, { fail: '/buildings' })
  await page.goto('/t/northside/buildings')
  await expect(alert(page, 'could not load')).toBeVisible()
  await expectAccessible(page)

  await page.goto('/t/nobody/buildings')
  await expect(page.getByRole('heading')).toHaveText(/do not have access/)
  await expectAccessible(page)
})
