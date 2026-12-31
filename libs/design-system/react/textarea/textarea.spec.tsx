import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnTextarea } from './index'

it('is a native text area in a field, with the props of the app', async () => {
  const changed = vi.fn()
  const ref = createRef<HTMLTextAreaElement>()
  render(
    <HnField>
      <HnLabel>Message</HnLabel>
      <HnTextarea
        ref={ref}
        rows={4}
        required
        className="mine"
        defaultValue="Hi"
        onValueChange={changed}
      />
      <HnFieldError />
      <HnHelperText id="help">Keep it short</HnHelperText>
    </HnField>,
  )
  const textarea = screen.getByLabelText<HTMLTextAreaElement>('Message')
  expect(ref.current).toBe(textarea)
  expect(textarea.tagName).toBe('TEXTAREA')
  expect(textarea.rows).toBe(4)
  expect(textarea.className).toBe('hn-input hn-textarea mine')
  expect(textarea.getAttribute('aria-describedby')).toBe('help')

  await userEvent.type(textarea, '{Enter}Ada')
  expect(textarea.value).toBe('Hi\nAda')
  expect(changed.mock.lastCall?.[0]).toBe('Hi\nAda')

  await userEvent.clear(textarea)
  await userEvent.tab()
  await act(() => new Promise((done) => setTimeout(done, 5)))
  expect(screen.getByText('Fill in this field')).toBeTruthy()
  expect(textarea.getAttribute('aria-invalid')).toBe('true')
})
