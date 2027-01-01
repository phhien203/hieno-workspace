import AxeBuilder from '@axe-core/playwright'
import { type Page, expect } from '@playwright/test'

/** See `MockSettings` in `@property/mock-api`. */
interface Settings {
  readonly delay?: number
  readonly tenantDelay?: Record<string, number>
  readonly fail?: string
}

/** Changes how the mock backend answers from now on. */
export async function setBackend(page: Page, settings: Settings) {
  await page.evaluate(
    (text) => sessionStorage.setItem('property-mock-settings', text),
    JSON.stringify({ delay: 0, ...settings }),
  )
}

const COMPANIES: Record<string, string> = {
  northside: 'Northside Care',
  harbour: 'Harbour Property Services',
}

/**
 * Opens an address as one of the demo users. People with several companies choose the one of the
 * address, or the first.
 */
export async function signIn(page: Page, name: string, address = '/') {
  await page.goto(address)
  await page.getByRole('button', { name: `Continue as ${name}` }).click()
  await expect(page.getByRole('main')).toBeVisible()
  await expect(page).not.toHaveURL(/sign-in/)
  if (name === 'Aino Virtanen') {
    const slug = /^\/t\/(\w+)/.exec(address)?.[1] ?? 'northside'
    await chooseCompany(page, COMPANIES[slug] ?? '')
  }
  await setBackend(page, {})
}

export async function chooseCompany(page: Page, name: string) {
  await expect(
    page.getByRole('heading', { name: 'Choose a company' }),
  ).toBeVisible()
  await page.getByRole('link', { name: `Open ${name}` }).click()
  await expect(page).not.toHaveURL(/select-company/)
}

export async function switchCompany(page: Page, name: string) {
  await page.getByRole('button', { name: /^Company:/ }).click()
  await page.getByRole('menuitem', { name }).click()
  await expect(
    page.getByRole('button', { name: `Company: ${name}` }),
  ).toBeVisible()
}

export function row(page: Page, building: string) {
  return page.getByRole('row').filter({
    has: page.getByRole('rowheader', { name: building, exact: true }),
  })
}

export function alert(page: Page, text: string) {
  return page.getByRole('alert').filter({ hasText: text })
}

export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)]),
  ).toEqual([])
}
