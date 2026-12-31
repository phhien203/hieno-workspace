import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnInputOtp } from './index'

const input = () => screen.getByRole<HTMLInputElement>('textbox')

describe('HnInputOtp', () => {
  it('is one native input that phones and browsers can fill in', () => {
    const ref = createRef<HTMLInputElement>()
    render(<HnInputOtp ref={ref} className="mine" name="code" />)
    expect(ref.current).toBe(input())
    expect(input().type).toBe('text')
    expect(input().autocomplete).toBe('one-time-code')
    expect(input().inputMode).toBe('numeric')
    expect(input().dir).toBe('ltr')
    expect(input().name).toBe('code')
    expect(input().className).toBe('hn-input-otp mine')
  })

  it.each([
    ['123 456', '123456'],
    ['٤٨٢', '482'],
    ['12a', '12'],
    ['12345678', '123456'],
  ])('makes %j into %j', (text, code) => {
    const onValueChange = vi.fn()
    render(<HnInputOtp onValueChange={onValueChange} />)
    fireEvent.change(input(), { target: { value: text } })
    expect(input().value).toBe(code)
    expect(onValueChange).toHaveBeenLastCalledWith(code)
  })

  it('keeps the cursor where people correct the code', async () => {
    render(<HnInputOtp defaultValue="12345" />)
    await userEvent.type(input(), 'x9', {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    })
    expect(input().value).toBe('192345')
    expect(input().selectionStart).toBe(2)
  })

  it('leaves the code to the app when that controls it', async () => {
    const onValueChange = vi.fn()
    render(<HnInputOtp value="12" onValueChange={onValueChange} />)
    await userEvent.type(input(), '3')
    expect(input().value).toBe('12')
    expect(onValueChange).toHaveBeenLastCalledWith('123')
  })

  it('can have letters and another length', () => {
    render(<HnInputOtp letters length={4} />)
    expect(input().inputMode).toBe('text')
    expect(input().style.getPropertyValue('--hn-input-otp-length')).toBe('4')
    fireEvent.change(input(), { target: { value: 'a1-b2c3' } })
    expect(input().value).toBe('a1b2')
  })
})
