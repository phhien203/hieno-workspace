import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInput, type HnInputProps } from '../input'
import { HnNumberInput, HnNumberInputTextsProvider } from './index'

function Guests(props: HnInputProps) {
  return (
    <HnField validate={(value) => (value === '6' ? 'We are full' : undefined)}>
      <HnLabel>Guests</HnLabel>
      <HnNumberInput>
        <HnInput type="number" min={0} max={6} step={2} {...props} />
      </HnNumberInput>
      <HnFieldError />
    </HnField>
  )
}

const input = () => screen.getByRole<HTMLInputElement>('spinbutton')
const decrease = () => screen.getByRole('button', { name: 'Decrease' })
const increase = () => screen.getByRole('button', { name: 'Increase' })
const status = () =>
  document.querySelector('.hn-number-input-status')?.textContent
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnNumberInput', () => {
  it('is a group with the name of the field, and keeps native props', async () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <HnField>
        <HnLabel>Guests</HnLabel>
        <HnNumberInput ref={ref} className="mine" id="guests">
          <HnInput type="number" />
        </HnNumberInput>
      </HnField>,
    )
    const group = await screen.findByRole('group', { name: 'Guests' })
    expect(ref.current).toBe(group)
    expect(group.className).toBe('hn-number-input mine')
    expect(group.id).toBe('guests')
    expect(decrease().getAttribute('type')).toBe('button')
  })

  it('changes the value by one step, within the limits, and announces it', async () => {
    const onValueChange = vi.fn()
    render(<Guests defaultValue={4} onValueChange={onValueChange} />)
    expect(status()).toBe('')

    await userEvent.click(decrease())
    expect(status()).toBe('2')
    await userEvent.click(decrease())
    await userEvent.click(decrease())
    expect(input().value).toBe('0')
    // The last step changed nothing, so the app does not hear about it.
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['2', '0'])

    // Screen readers already announce what people type.
    await userEvent.type(input(), '3')
    expect(status()).toBe('')
  })

  it('leaves the value to the app when that controls it', async () => {
    render(<Guests value={4} onValueChange={() => undefined} />)
    await userEvent.click(increase())
    expect(input().value).toBe('4')
  })

  it('shows an error after people leave the buttons, not when they move to one', async () => {
    const onBlur = vi.fn()
    render(<Guests defaultValue={4} onBlur={onBlur} />)
    await userEvent.click(input())
    await userEvent.click(increase())
    await userEvent.tab({ shift: true })
    await settle()
    expect(screen.queryByText('We are full')).toBeNull()
    expect(onBlur).not.toHaveBeenCalled()

    await userEvent.click(document.body)
    await settle()
    expect(screen.getByText('We are full')).toBeTruthy()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('disables its buttons with the input', async () => {
    const { rerender } = render(<Guests />)
    expect(increase().hasAttribute('disabled')).toBe(false)
    rerender(<Guests disabled />)
    await settle()
    expect(increase().hasAttribute('disabled')).toBe(true)
  })

  it('takes texts from the provider, and first from its own prop', () => {
    render(
      <HnNumberInputTextsProvider
        texts={{ decrease: 'Minska', increase: 'Öka' }}
      >
        <HnNumberInput texts={{ increase: 'Fler gäster' }}>
          <HnInput type="number" aria-label="Gäster" />
        </HnNumberInput>
      </HnNumberInputTextsProvider>,
    )
    const names = screen
      .getAllByRole('button')
      .map((button) => button.getAttribute('aria-label'))
    expect(names).toEqual(['Minska', 'Fler gäster'])
  })
})
