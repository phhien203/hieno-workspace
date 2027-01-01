import { expect, test } from '@playwright/test'
import { alert, row, setBackend, signIn } from './property'

test('the search, order and page are in the address', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  await page
    .getByRole('searchbox', { name: 'Search by name or address' })
    .pressSequentially('helsinki', { delay: 40 })
  await expect(page).toHaveURL('/t/northside/buildings?search=helsinki')
  await expect(page.getByRole('searchbox')).toBeFocused()
  await page.getByRole('button', { name: 'Last inspected' }).click()
  await page.getByRole('button', { name: 'Last inspected' }).click()
  await expect(page).toHaveURL(/order=descending/)
  await expect(page.getByRole('rowheader').first()).toHaveText(
    'Hillside School',
  )
  await page.getByRole('link', { name: /page 2/i }).click()
  await expect(page).toHaveURL(/page=2/)
  await expect(page.getByRole('rowheader')).toHaveCount(1)
  const names = await page.getByRole('rowheader').allTextContents()

  await page.reload()

  await expect(page.getByRole('rowheader')).toHaveText(names)
  await expect(page.getByRole('searchbox')).toHaveValue('helsinki')
  await expect(
    page.getByRole('columnheader', { name: 'Last inspected' }),
  ).toHaveAttribute('aria-sort', 'descending')

  await page.goBack()
  await expect(page).not.toHaveURL(/page=2/)
  await expect(page.getByRole('rowheader').first()).toHaveText(
    'Hillside School',
  )
})

test('slow answers do not undo what people type', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  await setBackend(page, { delay: 200 })
  const box = page.getByRole('searchbox')
  await box.pressSequentially('birch', { delay: 50 })
  await expect(page).toHaveURL(/search=birch/)
  await box.pressSequentially(' house', { delay: 150 })

  await expect(page).toHaveURL(/search=birch%20house|search=birch\+house/)
  await expect(box).toHaveValue('birch house')
  await expect(page.getByRole('rowheader')).toHaveText(['Birch House'])
})

test('a search without results can be cleared', async ({ page }) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/buildings?search=castle')
  await expect(
    page.getByRole('heading', { name: 'No buildings found' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Show all buildings' }).click()

  await expect(page).toHaveURL('/t/northside/buildings')
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(row(page, 'Alder Yard')).toBeVisible()
})

test('people can try again after an error', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  await setBackend(page, { fail: '/buildings' })
  await page.getByRole('button', { name: 'City' }).click()
  await expect(alert(page, 'We could not load the buildings')).toBeVisible()

  await setBackend(page, {})
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('table')).toBeVisible()
})

test('an admin adds a building', async ({ page }) => {
  await signIn(page, 'Aino Virtanen')
  await page.getByRole('link', { name: 'Add building' }).click()
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(page.getByLabel('Name')).toBeFocused()
  await expect(page.getByText('Choose a type').last()).toBeVisible()

  await page.getByLabel('Name').fill('Aspen House')
  await page.getByLabel('Type').selectOption('Residential')
  await page.getByLabel('Street address').fill('Haapatie 3')
  await page.getByLabel('Postal code').fill('123')
  await page.getByLabel('City').fill('Helsinki')
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(page.getByLabel('Postal code')).toBeFocused()
  await expect(page.getByText('Enter five digits, such as 00100')).toBeVisible()

  await page.getByLabel('Postal code').fill('00700')
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(page).toHaveURL('/t/northside/buildings')
  await expect(page.getByText('Building saved')).toBeVisible()
  await expect(row(page, 'Aspen House')).toContainText('Never')

  await page.reload()
  await expect(row(page, 'Aspen House')).toBeVisible()
  await expect(page.getByText('Building saved')).toBeHidden()
})

test('an admin changes a building, and keeps the text when saving fails', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen')
  await page.getByRole('link', { name: 'Edit Alder Yard' }).click()
  await expect(page.getByLabel('Street address')).toHaveValue('Leppätie 7')
  await page.getByLabel('Street address').fill('Leppätie 9')
  await setBackend(page, { fail: '/buildings' })
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(alert(page, 'We could not save the building')).toBeVisible()
  await expect(page.getByLabel('Street address')).toHaveValue('Leppätie 9')

  await setBackend(page, {})
  await page.getByRole('button', { name: 'Save building' }).click()
  await expect(row(page, 'Alder Yard')).toContainText('Leppätie 9')
})

test('a building of another company does not exist here', async ({ page }) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/buildings/h-1/edit')
  await expect(
    page.getByRole('heading', { name: 'We cannot find this building' }),
  ).toBeVisible()
})

test('an admin does not overwrite the change of somebody else', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/buildings/n-1/edit')
  await page.getByLabel('Name').fill('My name')
  await page.evaluate(async () => {
    const url = '/api/tenants/northside/buildings/n-1'
    const building = await (await fetch(url)).json()
    await fetch(url, {
      method: 'PUT',
      body: JSON.stringify({ ...building, name: 'Their name' }),
    })
  })
  await page.getByRole('button', { name: 'Save building' }).click()

  await expect(alert(page, 'Somebody else changed it')).toBeVisible()
  await expect(page.getByLabel('Name')).toHaveValue('My name')
  await page.reload()
  await expect(page.getByLabel('Name')).toHaveValue('Their name')
})
