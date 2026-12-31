import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnPhoneInput, type HnPhoneInputProps } from './index'

function Phone({ name, ...props }: HnPhoneInputProps) {
  return (
    <form data-testid="form" onSubmit={(event) => event.preventDefault()}>
      <HnField name={name}>
        <HnLabel>Phone</HnLabel>
        <HnPhoneInput {...props} />
        <HnFieldError />
      </HnField>
      <button type="reset">Reset</button>
    </form>
  )
}

const input = () => screen.getByRole<HTMLInputElement>('textbox')
const data = () =>
  Object.fromEntries(new FormData(screen.getByTestId<HTMLFormElement>('form')))
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))
const NOT_A_PHONE = 'Enter a phone number, such as +358 40 123 4567'

describe('HnPhoneInput', () => {
  it('sets the native attributes for phone numbers, and keeps those of the app', () => {
    const ref = createRef<HTMLInputElement>()
    render(<HnPhoneInput ref={ref} autoComplete="work tel" className="mine" />)
    expect(ref.current).toBe(input())
    expect(input().type).toBe('tel')
    expect(input().dir).toBe('ltr')
    expect(input().autocomplete).toBe('work tel')
    expect(input().className).toBe('hn-input hn-phone-input mine')
  })

  it('gives the app and the form only the digits, and keeps the text', async () => {
    const onValueChange = vi.fn()
    render(<Phone name="phone" onValueChange={onValueChange} />)
    await userEvent.type(input(), '+358 (0)40-123 45.67')
    await userEvent.tab()

    expect(onValueChange).toHaveBeenLastCalledWith('+3580401234567')
    expect(data()).toEqual({ phone: '+3580401234567' })
    expect(input().value).toBe('+358 (0)40-123 45.67')
  })

  it('has the value on the server', () => {
    const html = renderToString(<HnPhoneInput name="phone" value="112" />)
    expect(html).toContain('type="hidden" name="phone" value="112"')
  })

  it.each(['call me', '12', '+358 40 123 4567 8901 2', '358+40123'])(
    'explains that %j is not a phone number, after people leave',
    async (text) => {
      render(<Phone name="phone" />)
      await userEvent.type(input(), text)
      await settle()
      expect(screen.queryByText(NOT_A_PHONE)).toBeNull()
      expect(data()).toEqual({ phone: '' })
      expect(input().validity.valid).toBe(false)

      await userEvent.tab()
      await settle()
      expect(screen.getByText(NOT_A_PHONE)).toBeTruthy()
      expect(input().value).toBe(text)

      await userEvent.clear(input())
      await userEvent.type(input(), '+358 40 123')
      expect(screen.queryByText(NOT_A_PHONE)).toBeNull()
      expect(input().validity.valid).toBe(true)
    },
  )

  it('lets the app control the value, and keeps a text with a problem', async () => {
    function App() {
      const [phone, setPhone] = useState('112')
      return (
        <>
          <HnPhoneInput value={phone} onValueChange={setPhone} />
          <button onClick={() => setPhone('050123')}>Fill</button>
          <output>{phone}</output>
        </>
      )
    }
    render(<App />)
    expect(input().value).toBe('112')
    await userEvent.type(input(), ' x')
    expect(input().value).toBe('112 x')
    expect(screen.getByRole('status').textContent).toBe('')

    await userEvent.click(screen.getByRole('button'))
    expect(input().value).toBe('050123')
    expect(input().validity.valid).toBe(true)
  })

  it('does not change when the app refuses a value', async () => {
    render(<HnPhoneInput value="112" onValueChange={() => undefined} />)
    await userEvent.type(input(), '3')
    expect(input().value).toBe('112')
  })

  it('goes back to its first value when the form is reset', async () => {
    render(<Phone name="phone" defaultValue="112" />)
    await userEvent.type(input(), ' x')
    await userEvent.click(screen.getByRole('button'))
    await settle()
    expect(input().value).toBe('112')
    expect(input().validity.valid).toBe(true)
    expect(data()).toEqual({ phone: '112' })
  })

  it('is not sent while it is disabled', () => {
    render(<Phone name="phone" defaultValue="112" disabled />)
    expect(data()).toEqual({})
  })
})
