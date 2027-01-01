import { type Page, expect, test } from '@playwright/test'
import { alert, expectAccessible, row, setBackend, signIn } from './property'

const outline = (page: Page) => page.getByRole('group', { name: 'Outline' })
const panel = (page: Page) =>
  page.getByRole('region', { name: /^(Question|Section)$/ })
const entry = (page: Page, name: string | RegExp) =>
  outline(page).getByRole('button', { name })

/** The questions of a section, from top to bottom. */
const questions = (page: Page, section: string) =>
  outline(page)
    .getByRole('list', { name: `Questions in ${section}` })
    .locator('.entry-text > span:first-child')

async function open(page: Page, id = 'quick') {
  await signIn(page, 'Aino Virtanen', `/t/northside/checklists/${id}`)
  await expect(outline(page)).toBeVisible()
}

async function publish(page: Page) {
  await page.getByRole('button', { name: 'Publish' }).click()
  await page
    .getByRole('dialog', { name: 'Publish this checklist?' })
    .getByRole('button', { name: 'Publish' })
    .click()
}

test('an admin builds a checklist, and an inspector uses it', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/checklists')
  await expect(row(page, 'Yearly inspection')).toContainText('Version 1')
  await expectAccessible(page)

  await page.getByRole('button', { name: 'New checklist' }).click()
  const dialog = page.getByRole('dialog', { name: 'New checklist' })
  await dialog.getByRole('button', { name: 'Create' }).click()
  await expect(dialog.getByText('Enter a name')).toBeVisible()
  await dialog.getByLabel('Name').fill('Boiler check')
  await dialog.getByRole('button', { name: 'Create' }).click()
  await expect(
    page.getByRole('heading', { name: 'Boiler check' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Add section' }).click()
  await expect(panel(page).getByLabel('Title')).toBeFocused()
  await page.keyboard.type('Boiler room')
  await page.getByRole('button', { name: 'Add question to' }).click()
  await expect(panel(page).getByLabel('Question')).toBeFocused()
  await page.keyboard.type('Is there a boiler?')
  await panel(page).getByLabel('Type of answer').selectOption('One answer')
  await panel(page).getByLabel('Answer 1', { exact: true }).fill('Yes')
  await panel(page).getByLabel('Answer 2', { exact: true }).fill('No')

  await page.getByRole('button', { name: 'Add question to' }).click()
  await expect(panel(page).getByLabel('Question')).toHaveValue('')
  await expect(panel(page).getByLabel('Question')).toBeFocused()
  await page.keyboard.type('Pressure')
  await panel(page).getByLabel('Type of answer').selectOption('Number')
  await panel(page).getByLabel('Unit').fill('bar')
  await panel(page).getByLabel('Lowest').fill('1')
  await panel(page).getByLabel('Highest').fill('2.5')
  await panel(page).getByLabel('A fault here is').selectOption('Urgent')
  await panel(page)
    .getByLabel('Ask this')
    .selectOption('Only after: Is there a boiler?')
  await expect(
    panel(page).getByText('Choose the answers for the rule'),
  ).toBeVisible()
  await expectAccessible(page)
  await panel(page).getByLabel('Yes').check()
  await expect(page.getByText('to fix before you publish')).toBeHidden()

  await publish(page)
  await expect(page.getByText('Version 1 is published').first()).toBeVisible()

  await page.goto('/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  const which = page.getByRole('dialog', { name: 'Which checklist?' })
  await expectAccessible(page)
  await which.getByLabel('Boiler check').check()
  await which.getByRole('button', { name: 'Start' }).click()

  await expect(page.getByText('0 of 1 answered')).toBeVisible()
  await page.getByRole('radio', { name: 'Yes' }).check()
  await expect(page.getByText('1 of 2 answered')).toBeVisible()
  const pressure = page.getByLabel('Pressure (bar)')
  await pressure.fill('1,8')
  await expect(page.getByText('This is a fault')).toBeHidden()
  await pressure.fill('0.4')
  await expect(page.getByText('This is a fault')).toBeVisible()
  await expectAccessible(page)
  await page.getByLabel('Note: Pressure').fill('It loses water')
  await page.getByRole('button', { name: 'Submit inspection' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Submit', exact: true })
    .click()
  await expect(page.getByText('Boiler check, version 1')).toBeVisible()
  await expect(page.getByText('0.4 bar')).toBeVisible()

  await page.getByRole('link', { name: 'Go to the building' }).click()
  const faults = page.getByRole('region', { name: 'Faults' })
  await expect(faults).toContainText('It loses water')
  await expect(faults).toContainText('Pressure: 0.4 bar')
  await expect(faults).toContainText('Urgent')
})

test('questions move by mouse and by button, and a change can be undone', async ({
  page,
}) => {
  await open(page)
  const outside = questions(page, 'Outside')
  await expect(outside).toHaveText([/roof/, /walls/, /yard/])

  const handle = (name: string) =>
    outline(page)
      .getByRole('listitem')
      .filter({ hasText: name })
      .locator('.handle')
  const from = await handle('The roof').boundingBox()
  const to = await handle('The lift').boundingBox()
  if (!from || !to) throw new Error('No handles')
  await page.mouse.move(from.x + 5, from.y + 10)
  await page.mouse.down()
  await page.mouse.move(to.x + 5, to.y, { steps: 15 })
  await page.mouse.move(to.x + 5, to.y + to.height - 5, { steps: 5 })
  await page.mouse.up()
  await expect(outside).toHaveText([/walls/, /yard/])
  await expect(
    questions(page, 'Shared areas').filter({ hasText: 'roof' }),
  ).toHaveCount(1)

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(outside).toHaveText([/roof/, /walls/, /yard/])
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled()
  await page.getByRole('button', { name: 'Redo' }).click()
  await expect(outside).toHaveText([/walls/, /yard/])
  await page.getByRole('button', { name: 'Undo' }).click()

  await entry(page, /yard/).click()
  await panel(page).getByRole('button', { name: 'Move down' }).click()
  await expect(outside).toHaveText([/roof/, /walls/])
  await expect(questions(page, 'Shared areas').first()).toHaveText(/yard/)

  await panel(page).getByRole('button', { name: 'Remove question' }).click()
  await expect(page.getByText('You can undo this')).toBeVisible()
  await expect(entry(page, /yard/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(entry(page, /yard/)).toHaveCount(1)
})

test('a rule that no longer works stops the publication', async ({ page }) => {
  await open(page, 'yearly')
  await entry(page, /What heats the building/).click()
  await panel(page).getByRole('button', { name: 'Remove question' }).click()

  await expect(page.getByText('1 thing to fix')).toBeVisible()
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(panel(page).getByLabel('Question')).toHaveValue(
    'Pressure of the boiler',
  )
  await expect(panel(page)).toContainText('a question that is gone')
  await expectAccessible(page)

  await panel(page).getByLabel('Ask this').selectOption('Always')
  await page.getByRole('button', { name: 'Publish' }).click()
  const dialog = page.getByRole('dialog', { name: 'Publish this checklist?' })
  await expect(dialog).toContainText('Changed')
  await expect(dialog).toContainText('Pressure of the boiler')
  await expect(dialog).toContainText('Removed')
  await expect(dialog).toContainText('What heats the building?')
  await expectAccessible(page)
})

test('people can try the draft, and the questions follow the answers', async ({
  page,
}) => {
  await open(page, 'yearly')
  await page.getByRole('button', { name: 'Try it' }).click()
  const lift = page.getByRole('radiogroup', { name: /have a lift/ })
  const ride = page.getByRole('group', { name: /during a ride/ })
  await expect(ride).toBeHidden()
  await lift.getByLabel('Yes').check()
  await ride.getByLabel('Noise').check()
  await expect(page.getByText('This is a fault')).toBeVisible()
  await expect(page.getByText(/answered, 1 fault/)).toBeVisible()
  await expectAccessible(page)
  await lift.getByLabel('No', { exact: true }).check()
  await expect(ride).toBeHidden()
  await expect(page.getByText(/answered, 0 faults/)).toBeVisible()

  await expect(page.getByText('Residents', { exact: true })).toBeVisible()
  await page.getByLabel('Type of building').selectOption('Retail')
  await expect(page.getByText('Residents', { exact: true })).toBeHidden()
  await expect(page.getByText('Visitors', { exact: true })).toBeVisible()
})

test('a draft is saved without reaching inspectors, and leaving asks first', async ({
  page,
}) => {
  await open(page)
  await page.getByLabel('Name of the checklist').fill('Winter round')
  await page.getByRole('link', { name: 'Buildings' }).click()
  const dialog = page.getByRole('dialog', { name: 'Leave without saving?' })
  await dialog.getByRole('button', { name: 'Stay' }).click()

  await setBackend(page, { fail: '/checklists' })
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(alert(page, 'Your changes are still here')).toBeVisible()
  await setBackend(page, {})
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByText('Draft saved')).toBeVisible()

  await page.getByRole('link', { name: 'Checklists' }).click()
  await expect(row(page, 'Winter round')).toContainText('Unpublished changes')
})

test('a change of somebody else is not lost', async ({ page }) => {
  await open(page)
  await page.evaluate(async () => {
    const url = '/api/tenants/northside/checklists/quick'
    const checklist = await (await fetch(url)).json()
    await fetch(url, {
      method: 'PUT',
      body: JSON.stringify({ ...checklist, name: 'Their name' }),
    })
  })
  await page.getByLabel('Name of the checklist').fill('My name')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(alert(page, 'Somebody else changed')).toBeVisible()
  await expect(page.getByLabel('Name of the checklist')).toHaveValue('My name')
})

test('only admins see the checklists', async ({ page }) => {
  await signIn(page, 'Mikko Laine', '/t/northside/checklists')
  await expect(page.getByRole('heading')).toHaveText(/do not have access/)
})

test('the long checklist can be inspected completely', async ({ page }) => {
  await signIn(page, 'Mikko Laine', '/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  const which = page.getByRole('dialog', { name: 'Which checklist?' })
  await which.getByLabel('Yearly inspection').check()
  await which.getByRole('button', { name: 'Start' }).click()
  await page
    .getByRole('radiogroup', { name: /have a lift/ })
    .getByLabel('Yes')
    .check()
  await expect(page.getByLabel('Nothing unusual')).toBeVisible()
  for (const radio of await page.getByRole('radio', { name: 'Pass' }).all()) {
    await radio.check()
  }
  await page.getByLabel('Good').check()
  await page.getByLabel('District heating').check()
  await page.getByRole('textbox', { name: /^Temperature of/ }).fill('hot')
  await page
    .getByRole('radiogroup', { name: /residents tell you/ })
    .getByLabel('No')
    .check()
  await page.getByRole('button', { name: 'Submit inspection' }).click()
  await expect(page.getByLabel('Nothing unusual')).toBeFocused()
  await expect(page.getByText('Enter a number, such as')).toBeVisible()

  await page.getByLabel('Nothing unusual').check()
  await page.getByRole('textbox', { name: /^Temperature of/ }).fill('60')
  await page.getByRole('button', { name: 'Submit inspection' }).click()
  await expect(page.getByRole('dialog')).toContainText('You found no faults')
  await page.getByRole('button', { name: 'Go on with' }).click()
  await expect(page.getByText('All answers saved')).toBeVisible()
  await page.reload()
  await expect(page.getByLabel('Nothing unusual')).toBeChecked()
})

test('the builder fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await open(page, 'yearly')
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320)
})

test('inspectors do not see the draft', async ({ page }) => {
  await open(page)
  await page.getByLabel('Name of the checklist').fill('Not ready')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByText('Draft saved')).toBeVisible()

  await page.goto('/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  const which = page.getByRole('dialog', { name: 'Which checklist?' })
  await expect(which.getByLabel('Quick round')).toBeVisible()
  await expect(which.getByText('Not ready')).toBeHidden()
})

test('a photo is kept when its question goes away during the upload', async ({
  page,
}) => {
  await signIn(page, 'Mikko Laine', '/t/northside/buildings/n-4')
  await page.getByRole('button', { name: 'Start inspection' }).click()
  const which = page.getByRole('dialog', { name: 'Which checklist?' })
  await which.getByLabel('Yearly inspection').check()
  await which.getByRole('button', { name: 'Start' }).click()

  await page.getByLabel('Loose parts').check()
  await page
    .getByRole('textbox', { name: 'Where are the loose parts?' })
    .fill('North side')
  await page
    .getByRole('button', { name: /^Add a note.*Where are the loose parts/ })
    .click()
  await expect(page.getByText('All answers saved')).toBeVisible()
  await setBackend(page, { delay: 1500 })
  await page.getByLabel('Photos: Where are the loose parts?').setInputFiles({
    name: 'wall.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64',
    ),
  })
  await page.getByLabel('Good').check()
  await expect(page.getByLabel('Photos: Where are the loose')).toBeHidden()
  await page.waitForResponse((response) => response.url().endsWith('/photos'))
  await setBackend(page, {})
  await expect(page.getByText('All answers saved')).toBeVisible()

  await page.getByLabel('Loose parts').check()
  await expect(
    page.getByRole('img', { name: 'Photo 1: Where are the loose parts?' }),
  ).toBeVisible()
  await expect(page.getByText('All answers saved')).toBeVisible()
  // Nothing waits for the upload any more.
  await page.getByRole('link', { name: 'Go to the building' }).click()
  await expect(
    page.getByRole('button', { name: 'Continue inspection' }),
  ).toBeVisible()
})

test('the state, undo and errors follow what people do', async ({ page }) => {
  await open(page)
  const name = page.getByLabel('Name of the checklist')
  const undo = page.getByRole('button', { name: 'Undo' })
  const save = page.getByRole('button', { name: 'Save draft' })
  const state = page.getByRole('status').filter({ hasText: /\w/ }).first()

  // Typing something and taking it back is no change.
  await name.press('End')
  await name.pressSequentially('s')
  await expect(state).toHaveText('Unsaved changes')
  await name.press('Backspace')
  await expect(state).toHaveText('Version 1 is published')
  await expect(page.getByRole('button', { name: 'Publish' })).toHaveAttribute(
    'aria-disabled',
    'true',
  )

  await name.fill('')
  await page.getByRole('button', { name: 'Publish' }).click()
  await expect(alert(page, 'Give the checklist a name first')).toBeVisible()
  await name.fill('Winter')
  await expect(alert(page, 'Give the checklist a name first')).toBeHidden()

  await setBackend(page, { delay: 800 })
  await save.click()
  await name.press('End')
  await name.pressSequentially(' round')
  await expect(state).toHaveText('Draft saved. You have newer changes.')
  await undo.click()
  await expect(name).toHaveValue('Winter')
  await expect(state).not.toHaveText('Unsaved changes')
})

test('the publication names the sections that are different', async ({
  page,
}) => {
  await open(page)
  await entry(page, /^Outside/).click()
  await panel(page).getByLabel('Office').check()
  await entry(page, /yard/).click()
  await panel(page).getByLabel('Question').fill('The yard is clean')
  await page.getByRole('button', { name: 'Publish' }).click()
  const dialog = page.getByRole('dialog', { name: 'Publish this checklist?' })
  await expect(dialog.getByRole('listitem')).toHaveText([
    'The yard is clean',
    'Outside',
  ])
  await expect(dialog).not.toContainText('The order is different')
})

test('a new checklist does not pull people back to the page they left', async ({
  page,
}) => {
  await signIn(page, 'Aino Virtanen', '/t/northside/checklists')
  await page.getByRole('link', { name: 'Buildings' }).click()
  // Going back only works to a page that has opened.
  await expect(page.getByRole('heading', { name: 'Buildings' })).toBeVisible()
  await page.getByRole('link', { name: 'Checklists' }).click()
  await page.getByRole('button', { name: 'New checklist' }).click()
  const dialog = page.getByRole('dialog', { name: 'New checklist' })
  await dialog.getByLabel('Name').fill('Late')
  await setBackend(page, { delay: 1000 })
  const created = page.waitForResponse(
    (response) => response.request().method() === 'POST',
  )
  await dialog.getByRole('button', { name: 'Create' }).click()
  await page.goBack()
  await created
  await expect(page.getByRole('heading', { name: 'Buildings' })).toBeVisible()
  await page.waitForTimeout(300)
  await expect(page).toHaveURL(/\/buildings/)
})
