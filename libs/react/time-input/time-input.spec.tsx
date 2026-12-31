import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnTimeInput } from './index'

const input = () => screen.getByRole<HTMLInputElement>('textbox')
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

function setup(validate?: (value: string) => string | undefined) {
  const onValueChange = vi.fn()
  render(
    <HnField validate={validate}>
      <HnLabel>Time</HnLabel>
      <HnTimeInput required onValueChange={onValueChange} />
      <HnFieldError />
    </HnField>,
  )
  return onValueChange
}

describe('HnTimeInput', () => {
  it.each([
    ['14:30', '14:30'],
    ['9.05', '09:05'],
    ['9 05', '09:05'],
    ['930', '09:30'],
    ['0000', '00:00'],
    ['23:59', '23:59'],
    ['7', '07:00'],
    ['١٤:٣٠', '14:30'],
  ])(
    'understands %j as %j, and tidies it after people leave',
    async (text, value) => {
      const onValueChange = setup()
      await userEvent.type(input(), text)
      expect(onValueChange).toHaveBeenLastCalledWith(value)
      expect(input().value).toBe(text)

      await userEvent.tab()
      expect(input().value).toBe(value)
      expect(onValueChange).toHaveBeenLastCalledWith(value)
    },
  )

  it.each(['24:00', '12:60', '9:5', 'noon', '2:30 pm', '12345'])(
    'does not guess what %j means',
    async (text) => {
      const onValueChange = setup()
      await userEvent.type(input(), text)
      await userEvent.tab()
      await settle()
      const last = onValueChange.mock.lastCall?.[0] ?? ''
      expect(last).toBe('')
      expect(input().value).toBe(text)
      expect(screen.getByText('Enter a time, such as 14:30')).toBeTruthy()
    },
  )

  it('gives its value to `validate`, not the text', async () => {
    setup((time) => (time && time < '08:00' ? 'We are closed' : undefined))
    await userEvent.type(input(), '730')
    await userEvent.tab()
    await settle()
    expect(screen.getByText('We are closed')).toBeTruthy()
    // The rule also stops the form.
    expect(input().validity.customError).toBe(true)

    await userEvent.clear(input())
    expect(screen.getByText('Fill in this field')).toBeTruthy()
    await userEvent.type(input(), '830')
    expect(screen.queryByText('We are closed')).toBeNull()
    expect(input().validity.valid).toBe(true)
  })
})
