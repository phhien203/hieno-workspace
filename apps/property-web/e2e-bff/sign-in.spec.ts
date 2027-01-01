import { expect, test } from '@playwright/test'
import { chooseCompany, fillIn, signIn } from './property'

const SESSION = '__Host-property-session'

test('people come back to the page that they wanted', async ({ page }) => {
  const address = '/t/northside/buildings?search=Birch'
  await signIn(page, 'aino', address)
  await expect(page).toHaveURL(address)
  await page.getByRole('link', { name: 'Birch House', exact: true }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Birch House' }),
  ).toBeVisible()

  // The API cannot change the brand yet, so nothing in the app offers it.
  await expect(page.getByRole('link', { name: 'Checklists' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Branding' })).toBeHidden()
})

test('the sign-in page shows accounts to try the demo', async ({ page }) => {
  await page.goto('/sign-in')
  const accounts = page.getByRole('table', { name: 'Accounts to try the demo' })
  for (const name of ['aino', 'mikko', 'sofia', 'noora']) {
    await expect(
      accounts.getByRole('cell', { name, exact: true }),
    ).toBeVisible()
  }
})

test('scripts in the browser cannot read the session or a token', async ({
  page,
  context,
}) => {
  await signIn(page, 'aino')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  const cookies = await context.cookies('http://localhost:4325')
  expect(cookies.find(({ name }) => name === SESSION)).toMatchObject({
    httpOnly: true,
    secure: true,
    sameSite: 'Strict',
  })
  const seen = await page.evaluate(() =>
    JSON.stringify([
      document.cookie,
      { ...localStorage },
      { ...sessionStorage },
    ]),
  )
  expect(seen).not.toContain(SESSION)
  // Every token of Keycloak starts like this.
  expect(seen).not.toContain('eyJ')
  expect(cookies.map(({ value }) => value).join()).not.toContain('eyJ')
})

test('an admin saves a building, and an inspector cannot', async ({
  page,
  browser,
}) => {
  await signIn(page, 'aino', '/t/northside/buildings?search=Granite')
  await page.getByRole('link', { name: 'Granite Block', exact: true }).click()
  await page.getByRole('link', { name: 'Edit building' }).click()
  await page.getByLabel('City').fill('Kerava')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('00530 Kerava')).toBeVisible()

  const other = await browser.newPage()
  await signIn(other, 'mikko', '/t/northside/buildings?search=Granite')
  await other.getByRole('link', { name: 'Granite Block', exact: true }).click()
  await expect(other.getByText('00530 Kerava')).toBeVisible()
  await expect(other.getByRole('link', { name: 'Edit building' })).toBeHidden()
  await other.close()
})

test('people cannot open a company of others', async ({ page }) => {
  await signIn(page, 'mikko', '/t/harbour/buildings')
  await expect(
    page.getByRole('heading', { name: /do not have access/ }),
  ).toBeVisible()
  const status = await page.evaluate(
    async () => (await fetch('/api/tenants/harbour/buildings')).status,
  )
  // Every company but the active one gets the same answer.
  expect(status).toBe(409)
})

test('all tabs are in the same company', async ({ page, context }) => {
  await signIn(page, 'aino', '/t/northside/buildings')
  const other = await context.newPage()
  await other.goto('/t/northside/buildings')
  await expect(
    other.getByRole('link', { name: 'Birch House', exact: true }),
  ).toBeVisible()

  await page.getByRole('button', { name: /^Company:/ }).click()
  await page
    .getByRole('menuitem', { name: 'Harbour Property Services' })
    .click()
  for (const tab of [page, other]) {
    await expect(tab).toHaveURL('/t/harbour/buildings')
  }
  const status = await other.evaluate(
    async () => (await fetch('/api/tenants/northside/buildings')).status,
  )
  expect(status).toBe(409)
})

test('somebody without a company can sign in as somebody else', async ({
  page,
}) => {
  await signIn(page, 'noora')
  await page.getByRole('link', { name: 'Sign in as somebody else' }).click()
  await page.getByRole('link', { name: 'Sign in', exact: true }).click()
  await fillIn(page, 'sofia')
  await expect(page).toHaveURL(/\/t\/harbour/)
})

test('signing out ends the session everywhere', async ({ page, context }) => {
  await signIn(page, 'aino', '/t/northside/buildings')
  await expect(
    page.getByRole('link', { name: 'Birch House', exact: true }),
  ).toBeVisible()
  const before = await context.cookies('http://localhost:4325')

  await page.goto('/sign-out')
  await expect(page).toHaveURL('/sign-in')

  // An old copy of the cookie is of no use.
  await context.addCookies(before)
  await page.goto('/t/northside/buildings')
  await expect(page).toHaveURL(/sign-in/)

  // Keycloak asks for the password again.
  await page.getByRole('link', { name: 'Sign in' }).click()
  await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
})

test('people who lose their session sign in and go on', async ({
  page,
  context,
}) => {
  await signIn(page, 'aino', '/t/northside/buildings')
  const house = page.getByRole('link', { name: 'Birch House', exact: true })
  await expect(house).toBeVisible()
  await context.clearCookies({ name: SESSION })
  await house.click()
  await expect(page).toHaveURL(/sign-in\?returnTo=/)
  // They are still signed in to Keycloak.
  await page.getByRole('link', { name: 'Sign in' }).click()
  await chooseCompany(page, 'Northside Care')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Birch House' }),
  ).toBeVisible()
})
