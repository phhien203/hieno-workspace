import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HnNotification,
  type HnNotificationProps,
  HnNotificationTextsProvider,
} from './index'

const root = () => document.querySelector<HTMLElement>('.hn-notification')
const icon = () => document.querySelector('[role=img]')
const closeButton = () =>
  document.querySelector<HTMLElement>('.hn-notification-close')

function Host({ onOpenChange, ...props }: HnNotificationProps) {
  const [open, setOpen] = useState(props.open ?? true)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Before
      </button>
      <HnNotification
        label="Not sent"
        variant="error"
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          onOpenChange?.(next)
        }}
      >
        <p>Try again later.</p>
      </HnNotification>
    </>
  )
}

describe('HnNotification', () => {
  afterEach(() => vi.useRealTimers())

  it('is a region with its label as the name', () => {
    render(<Host />)
    const heading = screen.getByRole('heading', { level: 2 })
    expect(root()?.getAttribute('role')).toBe('region')
    expect(root()?.getAttribute('aria-labelledby')).toBe(heading.id)
    expect(heading.textContent).toBe('Not sent')
    expect(icon()?.getAttribute('aria-label')).toBe('Error')
  })

  it('has a general name without a label', () => {
    render(<HnNotification />)
    expect(root()?.getAttribute('aria-label')).toBe('Notification')
    expect(root()?.hasAttribute('aria-labelledby')).toBe(false)
    expect(screen.queryByRole('heading')).toBeNull()
    expect(icon()).toBeTruthy()
  })

  it('keeps the attributes, the class, the events and the ref of the app', () => {
    const ref = createRef<HTMLDivElement>()
    const entered = vi.fn()
    render(
      <HnNotification
        ref={ref}
        className="mine"
        id="news"
        onMouseEnter={entered}
      />,
    )
    expect(ref.current).toBe(root())
    expect(root()?.className).toBe('hn-notification mine')
    expect(root()?.id).toBe('news')
    fireEvent.mouseEnter(root() as HTMLElement)
    expect(entered).toHaveBeenCalledOnce()
  })

  it('closes by itself when the app does not decide', () => {
    render(
      <HnNotification label="Saved" dismissible>
        Done
      </HnNotification>,
    )
    fireEvent.click(closeButton() as HTMLElement)
    expect(root()?.hidden).toBe(true)
    expect(root()?.textContent).toBe('')
  })

  it('gives focus back to where people were, and can open again', () => {
    const changed = vi.fn()
    render(<Host dismissible onOpenChange={changed} />)
    const before = screen.getByText('Before')
    act(() => before.focus())
    act(() => closeButton()?.focus())
    fireEvent.click(closeButton() as HTMLElement)
    expect(changed).toHaveBeenCalledWith(false)
    expect(document.activeElement).toBe(before)

    fireEvent.click(before)
    expect(root()?.hidden).toBe(false)
    expect(root()?.textContent).toContain('Try again later.')
  })

  it.each([
    ['error', 'alert'],
    ['alert', 'alert'],
    ['info', 'status'],
    ['success', 'status'],
  ] as const)('on top of the page, %s has the role %s', (variant, role) => {
    render(<Host variant={variant} position="top-end" />)
    expect(root()?.hasAttribute('role')).toBe(false)
    expect(screen.getByRole(role).textContent).toContain('Not sent')
    expect(screen.queryByRole('heading')).toBeNull()
  })

  it('keeps its live region while it is closed, so that people hear it open', () => {
    render(<Host position="top-end" open={false} />)
    const region = screen.getByRole('alert')
    expect(region.textContent).toBe('')
    expect(root()?.hidden).toBe(false)

    fireEvent.click(screen.getByText('Before'))
    expect(screen.getByRole('alert')).toBe(region)
    expect(region.textContent).toContain('Not sent')
  })

  it('closes itself after a time, but not while people use it', () => {
    vi.useFakeTimers()
    const changed = vi.fn()
    render(
      <Host
        position="top-end"
        autoClose
        autoCloseDuration={5000}
        onOpenChange={changed}
      />,
    )
    const pass = (time: number) => act(() => vi.advanceTimersByTime(time))
    pass(4000)
    fireEvent.mouseEnter(root() as HTMLElement)
    pass(60_000)
    expect(changed).not.toHaveBeenCalled()

    fireEvent.mouseLeave(root() as HTMLElement)
    pass(4999)
    expect(changed).not.toHaveBeenCalled()
    pass(1)
    expect(changed).toHaveBeenCalledWith(false)
  })

  it('still closes itself after people closed the one before', () => {
    vi.useFakeTimers()
    const changed = vi.fn()
    render(
      <Host
        position="top-end"
        autoClose
        dismissible
        autoCloseDuration={5000}
        onOpenChange={changed}
      />,
    )
    fireEvent.mouseEnter(root() as HTMLElement)
    act(() => closeButton()?.focus())
    fireEvent.click(closeButton() as HTMLElement)
    fireEvent.click(screen.getByText('Before'))
    act(() => vi.advanceTimersByTime(5000))
    expect(changed).toHaveBeenCalledTimes(2)
  })

  it('gives people more time to read a longer text', () => {
    vi.useFakeTimers()
    const changed = vi.fn()
    render(
      <Host
        label={'x'.repeat(200)}
        position="top-end"
        autoClose
        onOpenChange={changed}
      />,
    )
    act(() => vi.advanceTimersByTime(12_000))
    expect(changed).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(4000))
    expect(changed).toHaveBeenCalledOnce()
  })

  it('never closes itself between other content', () => {
    vi.useFakeTimers()
    const changed = vi.fn()
    render(<Host autoClose onOpenChange={changed} />)
    act(() => vi.advanceTimersByTime(60_000))
    expect(changed).not.toHaveBeenCalled()
  })

  it('can take focus when it appears, as a summary of errors', () => {
    render(<HnNotification label="Correct two answers" autoFocus />)
    expect(document.activeElement).toBe(screen.getByRole('heading'))
  })

  it('uses the texts of the app, and its own first', () => {
    render(
      <HnNotificationTextsProvider texts={{ close: 'Sulje', error: 'Virhe' }}>
        <HnNotification variant="error" dismissible texts={{ close: 'Pois' }} />
      </HnNotificationTextsProvider>,
    )
    expect(closeButton()?.getAttribute('aria-label')).toBe('Pois')
    expect(icon()?.getAttribute('aria-label')).toBe('Virhe')
  })
})
