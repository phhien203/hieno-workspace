import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnField, HnFieldError, HnHelperText, HnLabel } from '../field'
import { HnCheckbox } from './index'

const checkbox = () => screen.getByRole<HTMLInputElement>('checkbox')
const settle = () => act(() => new Promise((done) => setTimeout(done, 5)))

describe('HnCheckbox', () => {
  it('keeps native props, the class and the ref, and tells the app what people do', async () => {
    const ref = createRef<HTMLInputElement>()
    const checked = vi.fn()
    render(
      <HnField>
        <HnCheckbox
          ref={ref}
          name="terms"
          value="yes"
          className="mine"
          onCheckedChange={checked}
        />
        <HnLabel>Terms</HnLabel>
        <HnHelperText id="help">Read them</HnHelperText>
      </HnField>,
    )
    expect(ref.current).toBe(checkbox())
    expect(checkbox().className).toBe('hn-checkbox mine')
    expect([checkbox().name, checkbox().value]).toEqual(['terms', 'yes'])
    expect(checkbox().getAttribute('aria-describedby')).toBe('help')

    await userEvent.click(screen.getByText('Terms'))
    expect(checkbox().checked).toBe(true)
    await userEvent.click(checkbox())
    expect(checked.mock.calls).toEqual([[true], [false]])
  })

  it('stays as the app says', async () => {
    render(<HnCheckbox aria-label="Terms" checked={false} />)
    await userEvent.click(checkbox())
    expect(checkbox().checked).toBe(false)
  })

  it('has to be checked when it is required', async () => {
    render(
      <HnField>
        <HnCheckbox required />
        <HnLabel>Terms</HnLabel>
        <HnFieldError />
      </HnField>,
    )
    await userEvent.tab()
    await userEvent.tab()
    await settle()
    expect(screen.getByText('Fill in this field')).toBeTruthy()
    expect(checkbox().getAttribute('aria-invalid')).toBe('true')

    await userEvent.click(checkbox())
    expect(screen.queryByText('Fill in this field')).toBeNull()
    expect(checkbox().hasAttribute('aria-invalid')).toBe(false)
  })

  it('shows that some are selected until the app says otherwise', async () => {
    function All() {
      const [state, setState] = useState<'some' | 'all'>('some')
      return (
        <HnCheckbox
          aria-label="All"
          checked={state === 'all'}
          indeterminate={state === 'some'}
          onCheckedChange={() => setState('all')}
        />
      )
    }
    render(<All />)
    expect(checkbox().indeterminate).toBe(true)
    await userEvent.click(checkbox())
    expect(checkbox().indeterminate).toBe(false)
    expect(checkbox().checked).toBe(true)
  })
})
