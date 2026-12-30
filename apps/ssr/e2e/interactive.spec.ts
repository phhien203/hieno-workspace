import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server renders the interactive components', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByLabel('Code', { exact: true })).toHaveValue('4829')
    await expect(page.getByRole('slider')).toHaveCSS('height', '44px')
    await expect(page.getByText('Rovaniemi')).toBeHidden()
    await expect(page.getByRole('separator').last()).toHaveAttribute(
      'aria-valuenow',
      '40',
    )
    await expect(
      page.getByRole('option', { name: 'Renew loans' }),
    ).toBeVisible()
    await expect(page.getByRole('link', { name: 'Films' })).toBeHidden()
    for (const role of ['dialog', 'menu'] as const) {
      await expect(page.getByRole(role)).toHaveCount(0)
    }
  })
})

test('the interactive components work after hydration', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(message.text())
    }
  })
  await page.goto('/')
  const press = (name: string) =>
    page.getByRole('button', { name, exact: true }).click()

  await press('Actions')
  await page.getByRole('menuitem', { name: 'Rename' }).click()
  await expect(page.getByText('Action: renamed')).toBeVisible()
  await page.getByText('Right button here').click({ button: 'right' })
  await expect(page.getByRole('menu', { name: 'Things to do' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)

  await page.getByRole('menuitem', { name: 'File' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused()

  for (const [button, heading] of [
    ['Hours', 'Opening hours'],
    ['Filters', 'Choose filters'],
    ['Share', 'Share the list'],
  ] as const) {
    await press(button)
    const dialog = page.getByRole('dialog', { name: heading })
    await expect(dialog).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: button, exact: true }),
    ).toBeFocused()
  }

  await page.getByRole('link', { name: 'Reading group' }).hover()
  await expect(page.getByText('Every Tuesday')).toBeVisible()

  await page.getByRole('combobox', { name: 'Commands' }).fill('ren')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Action: renewed')).toBeVisible()

  await press('Collections')
  await expect(page.getByRole('link', { name: 'Films' })).toBeVisible()
  await press('Map')
  await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await press('More libraries')
  await expect(page.getByText('Rovaniemi')).toBeVisible()

  await page.getByRole('slider').focus()
  await page.keyboard.press('ArrowRight')
  await page.getByLabel('Code', { exact: true }).fill('123 456')
  await expect(page.getByText('Search: 26 123456')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Rules' })).toHaveAttribute(
    'tabindex',
    '0',
  )

  expect(problems).toEqual([])
})
