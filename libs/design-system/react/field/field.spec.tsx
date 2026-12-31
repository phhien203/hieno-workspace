import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnInput } from '../input'
import {
  HnField,
  HnFieldError,
  HnFieldErrorTextsProvider,
  type HnFieldProps,
  HnHelperText,
  HnLabel,
} from './index'

function Email(props: HnFieldProps) {
  return (
    <HnField {...props}>
      <HnLabel>Email</HnLabel>
      <HnInput type="email" required />
      <HnFieldError />
      <HnHelperText>We reply to it.</HnHelperText>
    </HnField>
  )
}

const input = () => screen.getByRole<HTMLInputElement>('textbox')

function description() {
  const ids = input().getAttribute('aria-describedby')?.split(' ') ?? []
  return ids.map((id) => document.getElementById(id)?.textContent)
}

/** The field waits for a moment, because focus may go to a part of it. */
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnField', () => {
  it('links the label and the helper text without ids from the app', () => {
    render(<Email />)

    expect(screen.getByLabelText('Email')).toBe(input())
    expect(description()).toEqual(['We reply to it.'])
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('shows an error after people leave, and updates it while they type', async () => {
    render(<Email />)
    await userEvent.type(input(), 'ada')
    await settle()
    expect(screen.queryByText(/Enter an email/)).toBeNull()

    await userEvent.tab()
    await settle()
    expect(input().getAttribute('aria-invalid')).toBe('true')
    expect(description()).toContain(
      'Enter an email address, such as name@example.com',
    )

    await userEvent.clear(input())
    expect(screen.getByText('Fill in this field')).toBeTruthy()

    await userEvent.type(input(), 'ada@example.com')
    expect(screen.queryByText('Fill in this field')).toBeNull()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
    expect(description()).toEqual(['We reply to it.'])
  })

  it('does not show an error when people press Enter for the first time', async () => {
    render(<Email />)
    await userEvent.type(input(), 'ada{Enter}')
    await settle()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('does not submit a form with an error, and moves focus to the first', async () => {
    const submitted = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={submitted}>
        <Email />
        <Email />
        <button>Send</button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button'))
    await settle()

    expect(submitted).not.toHaveBeenCalled()
    expect(screen.getAllByText('Fill in this field')).toHaveLength(2)
    expect(document.activeElement).toBe(screen.getAllByRole('textbox')[0])
  })

  it('forgets that people were there when the form is reset', async () => {
    render(
      <form>
        <Email />
        <button type="reset">Reset</button>
      </form>,
    )
    await userEvent.click(input())
    await userEvent.tab()
    await settle()
    expect(screen.getByText('Fill in this field')).toBeTruthy()

    await userEvent.click(screen.getByRole('button'))
    await settle()
    expect(screen.queryByText('Fill in this field')).toBeNull()
  })

  it('checks a rule of the app after the native ones', async () => {
    render(
      <Email
        validate={(value) =>
          value.startsWith('admin') ? 'This address is taken' : undefined
        }
      />,
    )
    await userEvent.type(input(), 'admin@example.com')
    await userEvent.tab()
    await settle()
    expect(screen.getByText('This address is taken')).toBeTruthy()

    await userEvent.type(input(), '{Home}not-')
    expect(screen.queryByText('This address is taken')).toBeNull()
  })

  it('lets the app decide with `invalid`', async () => {
    const { rerender } = render(<Email invalid={false} />)
    await userEvent.click(input())
    await userEvent.tab()
    await settle()
    expect(input().hasAttribute('aria-invalid')).toBe(false)

    rerender(<Email invalid />)
    expect(input().getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Fill in this field')).toBeTruthy()
  })

  it('takes texts from the provider, and first from its own prop', () => {
    render(
      <HnFieldErrorTextsProvider texts={{ required: 'Fyll i fältet' }}>
        <HnField invalid>
          <HnInput required />
          <HnFieldError />
        </HnField>
        <HnField invalid>
          <HnInput required />
          <HnFieldError texts={{ required: 'Ange ditt namn' }} />
        </HnField>
      </HnFieldErrorTextsProvider>,
    )
    expect(screen.getByText('Fyll i fältet')).toBeTruthy()
    expect(screen.getByText('Ange ditt namn')).toBeTruthy()
  })
})
