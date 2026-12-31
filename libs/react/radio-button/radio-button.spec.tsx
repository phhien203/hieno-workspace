import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { type FormEvent, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  HnField,
  HnFieldError,
  HnHelperText,
  HnLabel,
  HnLegend,
} from '../field'
import {
  HnSelectionGroup,
  type HnSelectionGroupProps,
} from '../selection-group'
import { HnRadioButton } from './index'

const MESSAGE = 'Choose a delivery'

function Delivery(props: HnSelectionGroupProps) {
  return (
    <HnSelectionGroup {...props}>
      <HnLegend>Delivery</HnLegend>
      <HnField>
        <HnRadioButton value="post" />
        <HnLabel>Post</HnLabel>
        <HnHelperText id="post-help">Takes three days</HnHelperText>
      </HnField>
      <HnField>
        <HnRadioButton value="pickup" />
        <HnLabel>Pickup</HnLabel>
      </HnField>
      <HnFieldError texts={{ required: MESSAGE }} />
      <HnHelperText id="help">Both are free</HnHelperText>
    </HnSelectionGroup>
  )
}

const radio = (name: string) =>
  screen.getByRole<HTMLInputElement>('radio', { name })
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnRadioButton in a group', () => {
  it('has its own texts and the name of the group, which is a radio group', () => {
    render(<Delivery required />)
    const group = screen.getByRole('radiogroup', { name: 'Delivery' })
    expect(group.getAttribute('aria-required')).toBe('true')
    expect(group.getAttribute('aria-describedby')).toBe('help')
    expect(radio('Post').getAttribute('aria-describedby')).toBe('post-help')
    expect(radio('Pickup').hasAttribute('aria-describedby')).toBe(false)
    expect(radio('Post').name).toBeTruthy()
    expect(radio('Post').name).toBe(radio('Pickup').name)
    // The browser checks it without JavaScript too.
    expect(radio('Post').required).toBe(true)
  })

  it('keeps two groups apart', async () => {
    render(
      <>
        <Delivery />
        <Delivery name="second" />
      </>,
    )
    const [first, , , second] = screen.getAllByRole<HTMLInputElement>('radio')
    await userEvent.click(first as HTMLElement)
    await userEvent.click(second as HTMLElement)
    expect(first?.checked).toBe(true)
    expect(second?.name).toBe('second')
  })

  it('shows one error for the group, and none for the option', async () => {
    const submitted = vi.fn((event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      return new FormData(event.currentTarget).get('delivery')
    })
    render(
      <form onSubmit={submitted}>
        <Delivery name="delivery" required />
        <button>Send</button>
      </form>,
    )
    const group = screen.getByRole('radiogroup')
    await userEvent.click(screen.getByText('Send'))
    await settle()
    expect(submitted).not.toHaveBeenCalled()
    expect(screen.getAllByText(MESSAGE)).toHaveLength(1)
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(radio('Post'))
    // ARIA does not allow this on a radio button.
    expect(radio('Post').hasAttribute('aria-invalid')).toBe(false)

    await userEvent.click(screen.getByText('Pickup'))
    expect(screen.queryByText(MESSAGE)).toBeNull()
    expect(group.hasAttribute('aria-invalid')).toBe(false)
    await userEvent.click(screen.getByText('Send'))
    expect(submitted).toHaveReturnedWith('pickup')
  })

  it('follows the app', async () => {
    function Host() {
      const [size, setSize] = useState('small')
      return (
        <HnSelectionGroup>
          {['small', 'large'].map((value) => (
            <HnRadioButton
              key={value}
              aria-label={value}
              value={value}
              checked={size === value}
              onCheckedChange={() => setSize(value)}
            />
          ))}
        </HnSelectionGroup>
      )
    }
    render(<Host />)
    expect(radio('small').checked).toBe(true)
    await userEvent.click(radio('large'))
    expect(radio('large').checked).toBe(true)
    expect(radio('small').checked).toBe(false)
  })
})
