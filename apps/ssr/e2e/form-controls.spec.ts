import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server sends styled controls with their names and states', async ({
    page,
  }) => {
    await page.goto('/')

    const terms = page.getByRole('checkbox', { name: 'I accept the terms' })
    await expect(terms).toHaveCSS('width', '24px')
    await expect(terms).toHaveCSS('appearance', 'none')
    const reminders = page.getByRole('switch', { name: 'Reminders' })
    await expect(reminders).toHaveCSS('width', '56px')

    const room = page.getByRole('radiogroup', { name: 'Room' })
    await expect(room).toHaveAttribute('aria-required', 'true')
    await expect(room.getByRole('radio')).toHaveCount(2)
    await expect(page.getByRole('group', { name: 'Booking' })).toHaveCSS(
      'border-top-width',
      '2px',
    )

    await expect(
      page
        .getByRole('group', { name: 'Guests' })
        .getByRole('button', { name: 'Increase' }),
    ).toHaveCSS('position', 'absolute')
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
      'type',
      'password',
    )
    await expect(page.getByRole('textbox', { name: 'Message' })).toHaveCSS(
      'resize',
      'vertical',
    )

    // A date is the same day in every time zone, also on the server.
    const visit = page.getByRole('group', { name: 'Visit' })
    await expect(visit.getByLabel('Date', { exact: true })).toHaveValue(
      '31.12.2026',
    )
    await expect(visit.getByLabel('Time')).toHaveValue('09:30')
    await expect(visit.getByLabel('Phone number')).toHaveCSS('direction', 'ltr')
    await expect(visit.getByLabel('Attachments')).toHaveCSS('opacity', '0')
    await expect(
      visit.getByRole('combobox', { name: 'Language', exact: true }),
    ).toHaveText('Finnish')
    await expect(
      visit.getByRole('button', { name: 'Remove Swedish' }),
    ).toHaveCSS('cursor', 'pointer')
  })
})

test('the controls hydrate and work', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  // Ids count up on the server, so a second request gets other ids than the browser.
  await page.goto('/')
  await page.reload()

  await page.getByRole('button', { name: 'Increase' }).click()
  await expect(page.getByRole('spinbutton', { name: 'Guests' })).toHaveValue(
    '3',
  )

  const password = page.getByLabel('Password', { exact: true })
  await password.fill('secret')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(password).toHaveAttribute('type', 'text')

  const terms = page.getByRole('checkbox', { name: 'I accept the terms' })
  await expect(terms).toBeChecked()
  await page.getByText('I accept the terms').click()
  await expect(terms).not.toBeChecked()

  const reminders = page.getByRole('switch', { name: 'Reminders' })
  await expect(reminders).toBeChecked()
  await reminders.click()
  await expect(reminders).not.toBeChecked()

  const room = page.getByRole('radiogroup', { name: 'Room' })
  await room.getByRole('radio', { name: 'Small' }).focus()
  await page.keyboard.press('Tab')
  await expect(room).toHaveAccessibleDescription('Choose a room')
  await room.getByText('Large').click()
  await expect(room).not.toHaveAttribute('aria-invalid')
  await expect(room.getByRole('radio', { name: 'Large' })).toBeChecked()

  const visit = page.getByRole('group', { name: 'Visit' })
  const date = visit.getByLabel('Date', { exact: true })
  await visit.getByRole('button', { name: 'Choose a date' }).click()
  await expect(
    page.getByRole('button', { name: 'Thursday, December 31, 2026' }),
  ).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(date).toHaveValue('1.1.2027')
  await expect(page.getByRole('dialog')).toHaveCount(0)

  const time = visit.getByLabel('Time')
  await time.fill('1015')
  await time.blur()
  await expect(time).toHaveValue('10:15')

  const language = visit.getByRole('combobox', {
    name: 'Language',
    exact: true,
  })
  await language.click()
  await page.getByRole('option', { name: 'Swedish' }).click()
  await expect(language).toHaveText('Swedish')

  await visit.getByRole('combobox', { name: 'Other languages' }).click()
  const filter = page.getByRole('combobox', { name: 'Filter the options' })
  await expect(filter).toBeFocused()
  await page.keyboard.type('fin')
  const list = page.getByRole('listbox', { name: 'Other languages' })
  await expect(list.getByRole('option')).toHaveCount(1)
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(
    visit.getByRole('button', { name: 'Remove Finnish' }),
  ).toBeVisible()

  await visit.getByRole('combobox', { name: 'Place' }).fill('u')
  await page.getByRole('option', { name: 'Turku' }).click()
  await expect(visit.getByRole('combobox', { name: 'Place' })).toHaveValue(
    'Turku',
  )

  await visit.getByLabel('Attachments').setInputFiles({
    name: 'plan.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('1'),
  })
  await expect(visit.getByText('plan.pdf', { exact: true })).toBeVisible()

  expect(problems).toEqual([])
})

test('a press on another option waits with the error', async ({ page }) => {
  await page.goto('/')
  const room = page.getByRole('radiogroup', { name: 'Room' })
  await room.getByRole('radio', { name: 'Small' }).focus()

  // The press takes focus away before the release gives it to the other option.
  await room.getByText('Large').hover()
  await page.mouse.down()
  await expect(room.getByRole('radio', { name: 'Small' })).not.toBeFocused()
  await expect(room).not.toHaveAttribute('aria-invalid')

  await page.mouse.up()
  await expect(room.getByRole('radio', { name: 'Large' })).toBeFocused()
  await expect(room).not.toHaveAttribute('aria-invalid')
})
