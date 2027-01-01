import { type Page, expect, test } from '@playwright/test'
import { row, setBackend, signIn, switchCompany } from './property'

const NORTHSIDE = 'Northside Care'
const HARBOUR = 'Harbour Property Services'

const brandColor = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue(
      '--hn-color-action',
    ),
  )

test('one person has another role, brand and data in each company', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen')
  await expect(page).toHaveURL('/t/northside/buildings')
  await expect(page).toHaveTitle(`Buildings – ${NORTHSIDE}`)
  await expect(row(page, 'Alder Yard')).toBeVisible()
  await expect(page.getByText('Admin', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Add building' })).toBeVisible()
  expect(await brandColor(page)).toBe('#0b5c4a')

  await switchCompany(page, HARBOUR)

  await expect(page).toHaveURL('/t/harbour/buildings')
  await expect(page).toHaveTitle(`Buildings – ${HARBOUR}`)
  await expect(row(page, 'Anchor Flats')).toBeVisible()
  await expect(row(page, 'Alder Yard')).toBeHidden()
  await expect(page.getByText('Inspector', { exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Add building' })).toBeHidden()
  await expect(page.getByRole('link', { name: /^Edit/ })).toHaveCount(0)
  await expect(page.getByRole('main')).toBeFocused()
  expect(await brandColor(page)).toBe('#a63c00')
})

test('a late answer never shows the data of the company before', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen')
  await switchCompany(page, HARBOUR)
  await expect(row(page, 'Anchor Flats')).toBeVisible()

  // Everything that the page shows from now on, also for one frame.
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { seen })
    new MutationObserver(() => {
      const company = document.querySelector('property-tenant-switcher .name')
      const table = document.querySelector('tbody')
      seen.push(`${company?.textContent?.trim()}|${table?.textContent}`)
    }).observe(document.body, { childList: true, subtree: true })
  })
  await setBackend(page, { tenantDelay: { northside: 1000 } })
  await switchCompany(page, NORTHSIDE)
  await expect(page.getByText('Loading buildings…')).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(0)
  await switchCompany(page, HARBOUR)
  await expect(row(page, 'Anchor Flats')).toBeVisible()
  await page.waitForTimeout(1200)

  await expect(row(page, 'Anchor Flats')).toBeVisible()
  const seen = await page.evaluate(
    () => (window as unknown as { seen: string[] }).seen,
  )
  expect(seen.some((each) => each.includes('Anchor Flats'))).toBe(true)
  expect(seen.filter((each) => each.includes('Alder Yard'))).toEqual([])
  expect(
    seen.filter(
      (each) => each.startsWith(NORTHSIDE) && each.includes('Anchor Flats'),
    ),
  ).toEqual([])
})

test('a late save does not pull people back to the company before', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/buildings/n-1/edit')
  await page.getByLabel('Name').fill('Birch House East')
  await setBackend(page, { tenantDelay: { northside: 800 } })
  await page.getByRole('button', { name: 'Save building' }).click()
  await switchCompany(page, HARBOUR)
  await page.waitForTimeout(1000)

  await expect(page).toHaveURL('/t/harbour/buildings')
  await expect(page.getByText('Building saved')).toBeHidden()

  await setBackend(page, {})
  await switchCompany(page, NORTHSIDE)
  await expect(row(page, 'Birch House East')).toBeVisible()
})

test('people outside a company cannot open it', async ({ page }) => {
  await signIn(page, 'Mikko Laine', '/t/harbour/buildings')

  await expect(
    page.getByRole('heading', { name: 'You do not have access to this page' }),
  ).toBeVisible()
  await expect(page).toHaveURL('/t/harbour/buildings')
  await page.getByRole('link', { name: NORTHSIDE }).click()
  await expect(row(page, 'Alder Yard')).toBeVisible()
  // With one company, there is nothing to switch to.
  await expect(page.getByRole('button', { name: /^Company:/ })).toHaveCount(0)
})

test('people without the permission cannot open the form', async ({ page }) => {
  await signIn(page, 'Aino Virtanen', '/t/harbour/buildings/new')

  await expect(
    page.getByRole('heading', { name: 'You do not have access to this page' }),
  ).toBeVisible()
})

test('signing out closes the company', async ({ page }) => {
  await signIn(page, 'Sofia Lindberg')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/sign-in')

  await page.goto('/t/harbour/buildings')
  await expect(page).toHaveURL(/sign-in\?returnTo=/)
})
