import { expect, test } from '@playwright/test'
import { signIn } from './property'

const ROOF = 'The roof and gutters are clean and whole'
const PHOTO = {
  name: 'roof.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
}

test('an admin publishes a checklist, and an inspector finds a fault with it', async ({
  page,
  browser,
}) => {
  await signIn(page, 'aino', '/t/northside/checklists')
  await page.getByRole('link', { name: 'Quick round' }).click()
  await page.getByLabel('Name of the checklist').fill('Winter round')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByText('Draft saved')).toBeVisible()
  await page.getByRole('button', { name: 'Publish' }).click()
  await page
    .getByRole('dialog', { name: 'Publish this checklist?' })
    .getByRole('button', { name: 'Publish' })
    .click()
  await expect(page.getByText('Version 2 is published').first()).toBeVisible()

  const other = await browser.newPage()
  await signIn(other, 'mikko', '/t/northside/buildings?search=Pine')
  await expect(other.getByRole('link', { name: 'Checklists' })).toBeHidden()
  await other.getByRole('link', { name: 'Pine Terrace', exact: true }).click()
  await expect(other.getByText('Never')).toBeVisible()
  await other.getByRole('button', { name: 'Start inspection' }).click()
  const which = other.getByRole('dialog', { name: 'Which checklist?' })
  await which.getByRole('radio', { name: 'Winter round' }).check()
  await which.getByRole('button', { name: 'Start' }).click()

  await expect(other.getByText('0 of 12 answered')).toBeVisible()
  for (const radio of await other.getByRole('radio', { name: 'Pass' }).all()) {
    await radio.check()
  }
  await other
    .getByRole('radiogroup', { name: ROOF })
    .getByRole('radio', { name: 'Fail' })
    .check()
  await other
    .getByRole('textbox', { name: `Note: ${ROOF}` })
    .fill('A tile is broken')
  await other.getByLabel(`Photos: ${ROOF}`).setInputFiles(PHOTO)
  await expect(
    other.getByRole('img', { name: `Photo 1: ${ROOF}` }),
  ).toHaveJSProperty('naturalWidth', 1)
  await expect(other.getByText('All answers saved')).toBeVisible()

  // Everything is in the database, not in the browser.
  await other.reload()
  await expect(other.getByText('12 of 12 answered')).toBeVisible()
  await other.getByRole('button', { name: 'Submit inspection' }).click()
  await other
    .getByRole('dialog', { name: 'Submit the inspection?' })
    .getByRole('button', { name: 'Submit', exact: true })
    .click()
  await expect(other.getByText('Inspection submitted')).toBeVisible()
  await expect(other.getByText('Winter round, version 2')).toBeVisible()
  await other.close()

  // The admin sees what the inspector found.
  await page.goto('/t/northside/inspections')
  await page.getByRole('link', { name: 'Pine Terrace' }).click()
  await expect(
    page.getByRole('heading', { name: 'Inspection of Pine Terrace' }),
  ).toBeVisible()
  await expect(page.getByText('Mikko Laine')).toBeVisible()
  await page.getByRole('link', { name: 'Go to the building' }).click()
  const faults = page.getByRole('region', { name: 'Faults' })
  await expect(faults).toContainText('A tile is broken')
  await expect(faults.getByRole('img')).toHaveJSProperty('naturalWidth', 1)
  await expect(page.getByText('Never')).toBeHidden()
})
