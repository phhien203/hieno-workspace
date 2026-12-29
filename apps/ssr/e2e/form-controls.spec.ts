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
