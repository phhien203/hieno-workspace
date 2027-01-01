import { expect, test } from '@playwright/test'
import { expectAccessible, signIn } from './property'

test('an inspection has a report to print, with the brand', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/inspections/n-1-first')
  await page.getByRole('link', { name: 'Open the report' }).click()

  const report = page.getByRole('article', { name: 'Inspection report' })
  await expect(report).toContainText('Northside Care')
  await expect(report).toContainText('Birch House')
  await expect(report).toContainText('Koivutie 4, 00700 Helsinki')
  await expect(
    report.getByRole('region', { name: '2 faults' }).getByRole('listitem'),
  ).toHaveCount(2)
  await expectAccessible(page)

  await page.evaluate(() => {
    window.print = () => document.body.setAttribute('data-printed', '')
  })
  const print = page.getByRole('button', { name: 'Print or save as PDF' })
  await print.click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', '')

  await page.emulateMedia({ media: 'print' })
  await expect(print).toBeHidden()
  await expect(page.getByRole('navigation')).toBeHidden()
  await expect(report).toBeVisible()
})

test('a report puts urgent faults first, with their readings', async ({
  page,
}) => {
  await signIn(
    page,
    'Aino Virtanen',
    '/t/northside/inspections/n-2-first/report',
  )
  const faults = page.getByRole('region', { name: '2 faults' })
  await expect(faults.getByRole('listitem')).toHaveText([
    /boiler loses water.*Urgent.*Pressure of the boiler: 0.4 bar/s,
    /squeaks.*Serious.*during a ride\? Noise/s,
  ])
  await expectAccessible(page)
})

test('a draft has no report yet', async ({ page }) => {
  await signIn(page, 'Mikko Laine', '/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Start' }).click()
  await expect(page.getByText('0 of 12 answered')).toBeVisible()
  await page.goto(`${page.url()}/report`)
  await expect(page.getByText('The report is not ready')).toBeVisible()
  await expectAccessible(page)
})
