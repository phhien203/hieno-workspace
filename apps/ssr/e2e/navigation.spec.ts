import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server renders the navigation components', async ({ page }) => {
    await page.goto('/')

    const header = page.getByRole('banner')
    await expect(header.getByRole('link', { name: 'Hieno' })).toBeVisible()
    await expect(header.getByRole('link', { name: 'Start' })).toHaveCSS(
      'font-weight',
      '700',
    )
    await expect(header.getByRole('link', { name: 'Rooms' })).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'City of Oulu (goes to another site)' }),
    ).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Daycare' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByText('For small children')).toBeVisible()
    await expect(page.getByText('For pupils')).toBeHidden()
    await expect(
      page.getByRole('button', { name: 'Daycare. Step 2 of 2' }),
    ).toHaveAttribute('aria-current', 'step')
    await expect(
      page.getByRole('link', { name: 'Page 2', exact: true }),
    ).toHaveAttribute('href', '/?page=2')
    await expect(page.getByRole('contentinfo')).toBeVisible()

    // The server does not know what people chose.
    await expect(page.locator('.hn-cookie-banner-panel')).toHaveCount(0)
    await expect(page.getByText('Statistics: not allowed')).toBeVisible()
  })
})

test('the navigation components work after hydration', async ({
  context,
  page,
}) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')

  const banner = page.getByRole('region', { name: 'Hieno uses cookies' })
  await expect(banner).toBeVisible()
  expect(await context.cookies()).toEqual([])
  await page.keyboard.press('Tab')
  await expect(
    banner.getByRole('button', { name: 'Choose cookies' }),
  ).toBeFocused()
  await banner.getByRole('button', { name: 'Accept all cookies' }).click()
  await expect(banner).toHaveCount(0)
  await expect(page.getByText('Statistics: allowed')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Statistics: allowed')).toBeVisible()
  await expect(banner).toHaveCount(0)

  // Taking back consent deletes a database, also one that comes back later.
  const databases = () =>
    page.evaluate(async () =>
      (await indexedDB.databases()).map(({ name }) => name),
    )
  const store = () =>
    page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const request = indexedDB.open('visits')
          request.onsuccess = () => {
            request.result.close()
            resolve()
          }
        }),
    )
  await store()
  expect(await databases()).toEqual(['visits'])
  await page.getByRole('button', { name: 'Cookies', exact: true }).click()
  await expect(banner.getByRole('heading')).toBeFocused()
  await banner
    .getByRole('button', { name: 'Accept only necessary cookies' })
    .click()
  await expect(page.getByText('Statistics: not allowed')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Cookies', exact: true }),
  ).toBeFocused()
  await expect.poll(databases).toEqual([])
  await store()
  await expect.poll(databases).toEqual([])

  const header = page.getByRole('banner')
  await header.getByRole('button', { name: 'Services' }).click()
  await expect(header.getByRole('link', { name: 'Rooms' })).toBeVisible()
  await header.getByRole('button', { name: 'Account' }).click()
  await expect(header.getByRole('link', { name: 'Rooms' })).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(header.getByRole('link', { name: 'Settings' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Loans' }).click()
  await expect(page.getByRole('link', { name: 'Renew' })).toBeVisible()
  await page.getByRole('tab', { name: 'School' }).click()
  await expect(page.getByText('For pupils')).toBeVisible()
  await page.getByRole('button', { name: 'Child. Step 1 of 2' }).click()
  await expect(
    page.getByRole('heading', { name: 'Step 1 of 2: Child' }),
  ).toBeFocused()

  await page.getByRole('link', { name: 'Page 3', exact: true }).click()
  await expect(
    page.getByRole('link', { name: 'Page 3', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(page).toHaveURL('/')

  // The page has a <base>, which breaks an ordinary link to a part of it.
  await page.getByRole('link', { name: 'Skip to the content' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  await page.getByRole('button', { name: 'Back to top' }).focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to the content' }),
  ).toBeFocused()

  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await expect(
    page.getByRole('checkbox', { name: 'Statistics' }),
  ).not.toBeChecked()

  expect(problems).toEqual([])
})
