import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnLabel } from '../field'
import { HnInput } from '../input'
import {
  HnPasswordInput,
  type HnPasswordInputProps,
  HnPasswordInputTextsProvider,
} from './index'

function Password(props: HnPasswordInputProps) {
  return (
    <HnField>
      <HnLabel>Password</HnLabel>
      <HnPasswordInput {...props}>
        <HnInput type="password" required />
      </HnPasswordInput>
      <HnFieldError />
    </HnField>
  )
}

const input = () => screen.getByLabelText<HTMLInputElement>('Password')
const button = () => screen.getByRole('button')
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnPasswordInput', () => {
  it('shows and hides the password, and keeps it while people type', async () => {
    render(<Password />)
    expect(input().type).toBe('password')
    expect(button().getAttribute('aria-label')).toBe('Show password')

    await userEvent.type(input(), 'sec')
    await userEvent.click(button())
    await userEvent.type(input(), 'ret')
    expect(input().type).toBe('text')
    expect(input().value).toBe('secret')
    expect(button().getAttribute('aria-label')).toBe('Hide password')
    expect(button().dataset['icon']).toBe('eye-off')

    await userEvent.click(button())
    expect(input().type).toBe('password')
  })

  it('hides the password and shows an error only when people leave the field', async () => {
    render(<Password />)
    await userEvent.click(input())
    await userEvent.click(button())
    await settle()
    expect(document.activeElement).toBe(button())
    expect(input().type).toBe('text')
    expect(screen.queryByText('Fill in this field')).toBeNull()

    await userEvent.tab()
    await settle()
    expect(input().type).toBe('password')
    expect(screen.getByText('Fill in this field')).toBeTruthy()
  })

  it('can start revealed', () => {
    render(<Password defaultRevealed />)
    expect(input().type).toBe('text')
  })

  it('leaves the state to the app when that controls it', async () => {
    const onRevealedChange = vi.fn()
    render(<Password revealed onRevealedChange={onRevealedChange} />)
    await userEvent.click(button())
    expect(input().type).toBe('text')
    expect(onRevealedChange).toHaveBeenLastCalledWith(false)
  })

  it('takes texts from the provider, and first from its own prop', async () => {
    render(
      <HnPasswordInputTextsProvider texts={{ show: 'Visa', hide: 'Dölj' }}>
        <Password texts={{ show: 'Visa lösenordet' }} />
      </HnPasswordInputTextsProvider>,
    )
    expect(button().getAttribute('aria-label')).toBe('Visa lösenordet')
    await userEvent.click(button())
    expect(button().getAttribute('aria-label')).toBe('Dölj')
  })
})
