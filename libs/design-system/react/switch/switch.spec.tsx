import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { HnField, HnHelperText, HnLabel } from '../field'
import { HnSwitch } from './index'

it('is a native checkbox with the role and state of a switch', async () => {
  const changed = vi.fn()
  render(
    <HnField>
      <HnLabel>Notifications</HnLabel>
      <HnSwitch
        inline
        defaultChecked
        className="mine"
        onCheckedChange={changed}
      />
      <HnHelperText id="help">By email</HnHelperText>
    </HnField>,
  )
  const control = screen.getByRole<HTMLInputElement>('switch', {
    name: 'Notifications',
  })
  expect(control.type).toBe('checkbox')
  expect(control.className).toBe('hn-switch mine')
  expect(control.getAttribute('aria-describedby')).toBe('help')
  expect(control.hasAttribute('data-inline')).toBe(true)
  expect(control.checked).toBe(true)

  await userEvent.click(screen.getByText('Notifications'))
  expect(control.checked).toBe(false)
  expect(changed.mock.calls).toEqual([[false]])
})

it('stays as the app says', async () => {
  render(<HnSwitch aria-label="Notifications" checked />)
  const control = screen.getByRole<HTMLInputElement>('switch')
  expect(control.hasAttribute('data-inline')).toBe(false)
  await userEvent.click(control)
  expect(control.checked).toBe(true)
})
