import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnButton } from './index'

describe('HnButton', () => {
  it('is a native, medium, primary button by default', () => {
    render(<HnButton>Save</HnButton>)

    const button = screen.getByRole<HTMLButtonElement>('button')
    expect(button.type).toBe('submit')
    expect(button.dataset).toMatchObject({ variant: 'primary', size: 'medium' })
    expect(button.hasAttribute('data-full-width')).toBe(false)
  })

  it('keeps the attributes, the class and the ref of the app', () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <HnButton ref={ref} type="button" className="mine" aria-disabled="true">
        Save
      </HnButton>,
    )

    const button = screen.getByRole<HTMLButtonElement>('button')
    expect(ref.current).toBe(button)
    expect(button.type).toBe('button')
    expect(button.className).toBe('hn-button mine')
    expect(button.getAttribute('aria-disabled')).toBe('true')
  })

  it('hides its icons from assistive technology', () => {
    render(
      <HnButton iconStart={<svg data-testid="start" />} iconEnd="→">
        Save
      </HnButton>,
    )

    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
    expect(
      screen.getByTestId('start').parentElement?.getAttribute('aria-hidden'),
    ).toBe('true')
  })

  it('ignores presses while it is disabled', async () => {
    const pressed = vi.fn()
    const { rerender } = render(<HnButton onClick={pressed}>Save</HnButton>)
    await userEvent.click(screen.getByRole('button'))
    expect(pressed).toHaveBeenCalledTimes(1)

    rerender(
      <HnButton onClick={pressed} disabled>
        Save
      </HnButton>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(pressed).toHaveBeenCalledTimes(1)
  })

  it('disables a link, which has no native disabled state', async () => {
    const followed = vi.fn()
    render(
      <HnButton render={<a href="#target" />} onClick={followed} disabled>
        Open
      </HnButton>,
    )

    const link = screen.getByRole('link')
    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.tabIndex).toBe(-1)
    expect(link.hasAttribute('type')).toBe(false)
    link.click()
    expect(followed).not.toHaveBeenCalled()
  })
})
