import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnDialogTextsProvider } from '../dialog'
import {
  HnPopover,
  HnPopoverBody,
  HnPopoverClose,
  HnPopoverContent,
  HnPopoverHeader,
  HnPopoverHeading,
  type HnPopoverProps,
  HnPopoverTrigger,
} from './index'

const dialog = () => document.querySelector<HTMLElement>('[role=dialog]')

const popover = (props: HnPopoverProps = {}) => (
  <div dir="rtl" lang="ar">
    <HnPopover {...props}>
      <HnPopoverTrigger>Filters</HnPopoverTrigger>
      <HnPopoverContent className="mine">
        <HnPopoverHeader>
          <HnPopoverHeading>Filter the books</HnPopoverHeading>
        </HnPopoverHeader>
        <HnPopoverBody>
          <a href="#top">Clear</a>
          <HnPopoverClose>Done</HnPopoverClose>
        </HnPopoverBody>
      </HnPopoverContent>
    </HnPopover>
  </div>
)

describe('HnPopover', () => {
  it('opens and closes with its button', async () => {
    const onOpenChange = vi.fn()
    render(popover({ onOpenChange }))
    const button = screen.getByRole('button', { name: 'Filters' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.getAttribute('aria-haspopup')).toBe('dialog')
    expect(dialog()).toBeNull()

    await userEvent.click(button)
    expect(onOpenChange.mock.lastCall?.[0]).toBe(true)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(dialog()?.id)
    expect(dialog()?.className).toBe('hn-dialog hn-popover mine')

    await userEvent.click(button)
    expect(onOpenChange.mock.lastCall?.[0]).toBe(false)
    await expect.poll(dialog).toBeNull()
  })

  it('has the name of its heading, and does not block the page', async () => {
    render(popover({ defaultOpen: true }))
    expect(
      await screen.findByRole('dialog', { name: 'Filter the books' }),
    ).toBeTruthy()
    expect(dialog()?.getAttribute('aria-modal')).not.toBe('true')
  })

  it('moves focus to its heading, and back when it closes', async () => {
    render(popover())
    const button = screen.getByRole('button', { name: 'Filters' })
    await userEvent.click(button)
    await expect.poll(() => document.activeElement?.tagName).toBe('H2')
    await userEvent.click(screen.getByRole('button', { name: 'Done' }))
    await expect.poll(dialog).toBeNull()
    expect(document.activeElement).toBe(button)
  })

  it('closes when people tab out of it', async () => {
    render(popover())
    const button = screen.getByRole('button', { name: 'Filters' })
    await userEvent.click(button)
    await expect.poll(() => document.activeElement?.tagName).toBe('H2')
    const ends = dialog()?.querySelectorAll<HTMLElement>('.hn-popover-end')
    expect(ends).toHaveLength(2)
    act(() => ends?.[1]?.focus())
    await expect.poll(dialog).toBeNull()
    expect(document.activeElement).toBe(button)
  })

  it('opens from the app, with the direction, language and texts around it', async () => {
    const page = (open: boolean) => (
      <HnDialogTextsProvider texts={{ close: 'Sulje' }}>
        {popover({ open })}
      </HnDialogTextsProvider>
    )
    const { rerender } = render(page(false))
    expect(dialog()).toBeNull()
    rerender(page(true))
    await expect.poll(dialog).toBeTruthy()
    expect(dialog()?.dir).toBe('rtl')
    expect(dialog()?.lang).toBe('ar')
    expect(screen.getByRole('button', { name: 'Sulje' })).toBeTruthy()
  })
})
