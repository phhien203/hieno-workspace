import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { HnToggle } from './index'

const toggle = () => screen.getByRole<HTMLButtonElement>('button')

it('stays pressed until people press it again', async () => {
  const pressed = vi.fn()
  render(
    <HnToggle className="mine" iconStart="★" onPressedChange={pressed}>
      Bold
    </HnToggle>,
  )
  // The icon is not a part of the name.
  expect(screen.getByRole('button', { name: 'Bold' })).toBe(toggle())
  expect(toggle().className).toBe('hn-toggle mine')
  expect(toggle().type).toBe('button')
  expect(toggle().ariaPressed).toBe('false')

  await userEvent.click(toggle())
  expect(toggle().ariaPressed).toBe('true')
  await userEvent.click(toggle())
  expect(toggle().ariaPressed).toBe('false')
  expect(pressed.mock.calls.map(([value]) => value)).toEqual([true, false])
})

it('follows the app, and does nothing while it is disabled', async () => {
  const pressed = vi.fn()
  const { rerender } = render(
    <HnToggle pressed onPressedChange={pressed}>
      Bold
    </HnToggle>,
  )
  await userEvent.click(toggle())
  expect(pressed).toHaveBeenCalledTimes(1)
  expect(toggle().ariaPressed).toBe('true')

  rerender(
    <HnToggle pressed disabled onPressedChange={pressed}>
      Bold
    </HnToggle>,
  )
  expect(toggle().disabled).toBe(true)
  await userEvent.click(toggle())
  expect(pressed).toHaveBeenCalledTimes(1)
})
