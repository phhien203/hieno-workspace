import { type Page, expect, test } from '@playwright/test'
import {
  alert,
  expectAccessible,
  row,
  setBackend,
  chooseCompany,
  signIn,
  switchCompany,
} from './property'

const ROOF = 'The roof and gutters are clean and whole'
const YARD = 'The yard and paths are safe to walk on'
const PHOTO = {
  name: 'roof.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
}

const item = (page: Page, question: string) =>
  page
    .locator('property-answer-fields')
    .filter({ has: page.getByRole('radiogroup', { name: question }) })

const choose = (page: Page, question: string, answer: string) =>
  item(page, question).getByRole('radio', { name: answer, exact: true }).check()

const saved = (page: Page) =>
  expect(page.getByText('All answers saved')).toBeVisible()

/** Opens a new draft of a building that nobody has inspected. */
async function start(
  page: Page,
  name = 'Mikko Laine',
  checklist = 'Quick round',
) {
  await signIn(page, name, '/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  const dialog = page.getByRole('dialog', { name: 'Which checklist?' })
  await dialog.getByRole('radio', { name: checklist }).check()
  await dialog.getByRole('button', { name: 'Start' }).click()
  await expect(
    page.getByRole('heading', { name: 'Inspection of Pine Terrace' }),
  ).toBeVisible()
}

test('an inspector inspects a building and finds a fault', async ({ page }) => {
  await start(page)
  await expect(page.getByText('0 of 12 answered')).toBeVisible()
  await expectAccessible(page)

  // Nothing is submitted while answers are missing.
  await page.getByRole('button', { name: 'Submit inspection' }).click()
  await expect(
    item(page, ROOF).getByRole('radio', { name: 'Pass' }),
  ).toBeFocused()
  await expect(page.getByText('Choose an answer')).toHaveCount(12)
  await expectAccessible(page)

  for (const radio of await page.getByRole('radio', { name: 'Pass' }).all()) {
    await radio.check()
  }
  await choose(page, ROOF, 'Fail')
  await expect(page.getByText('12 of 12 answered')).toBeVisible()
  await page.getByRole('button', { name: 'Submit inspection' }).click()
  const note = page.getByRole('textbox', { name: `Note: ${ROOF}` })
  await expect(note).toBeFocused()
  await expect(page.getByText('Describe what is wrong')).toBeVisible()

  await note.fill('A tile is broken')
  await page.getByLabel(`Photos: ${ROOF}`).setInputFiles(PHOTO)
  const photo = page.getByRole('img', { name: `Photo 1: ${ROOF}` })
  await expect(photo).toBeVisible()
  await expect(photo).toHaveJSProperty('naturalWidth', 1)
  await saved(page)
  await expectAccessible(page)

  await page.getByRole('button', { name: 'Submit inspection' }).click()
  const dialog = page.getByRole('dialog', { name: 'Submit the inspection?' })
  await expect(dialog).toContainText('You found 1 fault.')
  await dialog.getByRole('button', { name: 'Submit', exact: true }).click()

  await expect(page.getByText('Inspection submitted')).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(0)
  await expect(page.getByText('A tile is broken')).toBeVisible()
  await expectAccessible(page)

  await page.getByRole('link', { name: 'Go to the building' }).click()
  const faults = page.getByRole('region', { name: 'Faults' })
  await expect(faults).toContainText('A tile is broken')
  await expect(faults.getByRole('img')).toBeVisible()
  await expect(page.getByText('Never')).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'Start inspection' }),
  ).toBeVisible()
  await expectAccessible(page)
})

test('a draft is there after people leave at once', async ({ page }) => {
  await start(page)
  await choose(page, YARD, 'Fail')
  await page.getByRole('textbox', { name: `Note: ${YARD}` }).fill('Ice')
  // Faster than the pause that saving waits for.
  await page.getByRole('link', { name: 'Go to the building' }).click()
  await page.getByRole('button', { name: 'Continue inspection' }).click()

  await expect(page.getByText('1 of 12 answered')).toBeVisible()
  await expect(
    page.getByRole('textbox', { name: `Note: ${YARD}` }),
  ).toHaveValue('Ice')

  await choose(page, ROOF, 'Not applicable')
  await expect(page.getByText('2 of 12 answered')).toBeVisible()
  await saved(page)
  await page.reload()
  await expect(page.getByText('2 of 12 answered')).toBeVisible()
})

test('signing out and switching company save the last answer first', async ({
  page,
}) => {
  await start(page, 'Aino Virtanen')
  const address = page.url()
  await choose(page, ROOF, 'Pass')
  await switchCompany(page, 'Harbour Property Services')
  await page.goBack()
  await chooseCompany(page, 'Northside Care')
  await expect(page.getByText('1 of 12 answered')).toBeVisible()

  await choose(page, YARD, 'Pass')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/sign-in')
  await signIn(page, 'Aino Virtanen', address)
  await expect(page.getByText('2 of 12 answered')).toBeVisible()
})

test('answers are saved when the connection comes back', async ({ page }) => {
  await start(page)
  await setBackend(page, { fail: '/answers' })
  await choose(page, ROOF, 'Pass')
  await expect(alert(page, 'We could not save your answers')).toBeVisible()
  await expect(page.getByText('Not saved', { exact: true })).toBeVisible()
  await expectAccessible(page)
  await choose(page, YARD, 'Pass')

  await setBackend(page, {})
  await saved(page)
  await expect(alert(page, 'We could not save your answers')).toBeHidden()
  await page.reload()
  await expect(page.getByText('2 of 12 answered')).toBeVisible()
})

test('people choose when leaving would lose an answer', async ({ page }) => {
  await start(page)
  const address = page.url()
  await setBackend(page, { fail: '/answers' })
  await choose(page, ROOF, 'Pass')
  const leave = page.getByRole('link', { name: 'Go to the building' })
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })

  await leave.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page).toHaveURL(address)
  await expect(
    item(page, ROOF).getByRole('radio', { name: 'Pass' }),
  ).toBeChecked()

  await leave.click()
  await dialog.getByRole('button', { name: 'Leave', exact: true }).click()
  await expect(page).toHaveURL('/t/northside/buildings/n-4')
})

test('a change in another tab is not lost', async ({ page }) => {
  await start(page)
  const api = `/api/tenants/northside/inspections/${page.url().split('/').at(-1)}`
  await page.evaluate(async (url) => {
    await fetch(`${url}/answers/yard`, {
      method: 'PUT',
      body: JSON.stringify({
        values: ['fail'],
        note: 'Ice',
        photoIds: [],
        version: 1,
        saveId: 'other-tab',
      }),
    })
  }, api)
  await choose(page, ROOF, 'Pass')

  await expect(
    alert(page, 'This inspection changed somewhere else'),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Load the latest version' }).click()
  await expect(
    page.getByRole('textbox', { name: `Note: ${YARD}` }),
  ).toHaveValue('Ice')
  await choose(page, ROOF, 'Pass')
  await saved(page)
  await expect(page.getByText('2 of 12 answered')).toBeVisible()
})

test('a submission that fails keeps everything', async ({ page }) => {
  await start(page)
  for (const radio of await page.getByRole('radio', { name: 'Pass' }).all()) {
    await radio.check()
  }
  await setBackend(page, { fail: '/submission' })
  const submit = async () => {
    await page.getByRole('button', { name: 'Submit inspection' }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Submit', exact: true })
      .click()
  }
  await submit()
  await expect(alert(page, 'We could not submit the inspection')).toBeVisible()
  await expect(page.getByText('12 of 12 answered')).toBeVisible()

  await setBackend(page, {})
  await submit()
  await expect(page.getByText('Inspection submitted')).toBeVisible()
})

test('a file that is not a photo gives a message', async ({ page }) => {
  await start(page)
  await choose(page, ROOF, 'Fail')
  await page.getByLabel(`Photos: ${ROOF}`).setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from('no photo'),
  })
  await expect(page.getByText('We could not add broken.png')).toBeVisible()
})

test('others read a draft, but do not change it', async ({ page }) => {
  await start(page)
  await choose(page, ROOF, 'Pass')
  const address = page.url()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/sign-in')
  await signIn(page, 'Aino Virtanen', address)

  await expect(page.getByText('1 of 12 answered')).toBeVisible()
  await expect(page.getByText('Mikko Laine')).toBeVisible()
  await expect(page.getByRole('radio')).toHaveCount(0)
})

test('the list of inspections has a filter in the address', async ({
  page,
}) => {
  await start(page)
  await page.getByRole('link', { name: 'Inspections', exact: true }).click()
  await expect(row(page, 'Pine Terrace')).toContainText('0 of 12 answered')
  await expect(page.getByRole('rowheader')).toHaveCount(10)
  await expectAccessible(page)

  await page.getByLabel('Show').selectOption('Drafts')
  await expect(page).toHaveURL('/t/northside/inspections?status=draft')
  await expect(page.getByRole('rowheader')).toHaveText(['Pine Terrace'])
  await page.reload()
  await expect(page.getByLabel('Show')).toHaveValue('draft')
  await expect(page.getByRole('rowheader')).toHaveText(['Pine Terrace'])

  await page.getByRole('link', { name: 'Pine Terrace' }).click()
  await expect(page.getByText('0 of 12 answered')).toBeVisible()
})

test('an inspection of another company does not exist here', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/inspections/h-1-first')
  await expect(
    page.getByRole('heading', { name: 'We cannot find this inspection' }),
  ).toBeVisible()
})

test('the checklist fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await start(page)
  await choose(page, ROOF, 'Fail')
  await expect(page.getByLabel(`Photos: ${ROOF}`)).toBeVisible()

  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
  await expectAccessible(page)
})
