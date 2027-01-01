import { type Page, expect } from '@playwright/test'

export async function fillIn(page: Page, name: string) {
  await page.getByLabel('Username or email').fill(name)
  await page.getByLabel('Password', { exact: true }).fill(name)
  await page.getByRole('button', { name: 'Sign In' }).click()
}

export async function signIn(page: Page, name: string, address = '/') {
  await page.goto(address)
  await page.getByRole('link', { name: 'Sign in' }).click()
  await fillIn(page, name)
  await page.waitForURL(/localhost:4325/)
  // Only Aino has several companies.
  if (name === 'aino') {
    await chooseCompany(
      page,
      address.startsWith('/t/harbour')
        ? 'Harbour Property Services'
        : 'Northside Care',
    )
  }
}

export async function chooseCompany(page: Page, name: string) {
  await page.getByRole('link', { name: `Open ${name}` }).click()
  await expect(page).not.toHaveURL(/select-company/)
}
