import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnDialogActions, HnDialogHeader, HnDialogHeading } from '../dialog'
import {
  HnSheet,
  HnSheetContent,
  type HnSheetProps,
  type HnSheetSide,
} from './index'

const panel = () => document.querySelector<HTMLElement>('.hn-dialog.hn-sheet')

const sheet = (props: HnSheetProps = {}, side?: HnSheetSide) => (
  <HnSheet defaultOpen texts={{ close: 'Sulje' }} {...props}>
    <HnSheetContent side={side} className="mine">
      <HnDialogHeader>
        <HnDialogHeading>Filters</HnDialogHeading>
      </HnDialogHeader>
      <HnDialogActions>
        <button type="button">Show</button>
      </HnDialogActions>
    </HnSheetContent>
  </HnSheet>
)

describe('HnSheet', () => {
  it('is a dialog with a name and actions', async () => {
    render(sheet())
    await screen.findByRole('dialog', { name: 'Filters' })
    expect(panel()?.classList.contains('mine')).toBe(true)
    expect(panel()?.querySelector('.hn-dialog-actions')?.textContent).toBe(
      'Show',
    )
  })

  it('is at the side that the app chooses', async () => {
    const { rerender } = render(sheet())
    await screen.findByRole('dialog')
    expect(panel()?.dataset['side']).toBe('end')
    rerender(sheet({}, 'start'))
    expect(panel()?.dataset['side']).toBe('start')
  })

  it('closes with its button, but not with a press outside', async () => {
    const onOpenChange = vi.fn()
    render(sheet({ onOpenChange }))
    await screen.findByRole('dialog')
    await userEvent.click(
      document.querySelector('.hn-dialog-backdrop') as HTMLElement,
    )
    expect(onOpenChange).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Sulje' }))
    expect(onOpenChange.mock.lastCall?.[0]).toBe(false)
    await expect.poll(panel).toBeNull()
  })

  it('can be impossible to dismiss', async () => {
    render(sheet({ dismissible: false }))
    await screen.findByRole('dialog')
    expect(screen.queryByRole('button', { name: 'Sulje' })).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(panel()).toBeTruthy()
  })
})
