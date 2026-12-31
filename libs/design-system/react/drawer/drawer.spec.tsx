import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HnDialogHeader, HnDialogHeading } from '../dialog'
import { HnDrawer, HnDrawerContent } from './index'

async function setup(dismissible = true) {
  const onOpenChange = vi.fn()
  render(
    <HnDrawer defaultOpen dismissible={dismissible} onOpenChange={onOpenChange}>
      <HnDrawerContent>
        <HnDialogHeader>
          <HnDialogHeading>Share</HnDialogHeading>
        </HnDialogHeader>
      </HnDrawerContent>
    </HnDrawer>,
  )
  await screen.findByRole('dialog', { name: 'Share' })
  const panel = document.querySelector<HTMLElement>('.hn-dialog.hn-drawer')
  const handle = document.querySelector<HTMLElement>('.hn-drawer-handle')
  if (!panel) throw new Error('There is no drawer')
  // jsdom has no layout and no pointer capture.
  Object.defineProperty(panel, 'offsetHeight', { value: 400 })
  if (handle) handle.setPointerCapture = () => undefined
  const pointer = (type: string, clientY: number) =>
    fireEvent(
      handle as HTMLElement,
      new MouseEvent(type, { bubbles: true, clientY }),
    )
  return { handle, onOpenChange, panel, pointer }
}

const dialog = () => screen.queryByRole('dialog')

describe('HnDrawer', () => {
  it('follows the pointer, and goes back after a short drag', async () => {
    const { onOpenChange, panel, pointer } = await setup()
    pointer('pointerdown', 200)
    pointer('pointermove', 240)
    expect(panel.style.translate).toBe('0px 40px')
    pointer('pointermove', 100)
    expect(panel.style.translate).toBe('0px')
    pointer('pointerup', 100)
    expect(panel.style.translate).toBe('')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('closes after people drag it far enough', async () => {
    const { onOpenChange, pointer } = await setup()
    pointer('pointerdown', 200)
    pointer('pointermove', 320)
    pointer('pointerup', 320)
    expect(onOpenChange.mock.lastCall?.[0]).toBe(false)
    await expect.poll(dialog).toBeNull()
  })

  it('goes back when the app keeps it open', async () => {
    render(
      <HnDrawer open>
        <HnDrawerContent aria-label="Share" />
      </HnDrawer>,
    )
    await screen.findByRole('dialog')
    const panel = document.querySelector<HTMLElement>('.hn-drawer')
    const handle = document.querySelector<HTMLElement>('.hn-drawer-handle')
    if (!panel || !handle) throw new Error('There is no drawer')
    handle.setPointerCapture = () => undefined
    for (const [type, clientY] of [
      ['pointerdown', 0],
      ['pointermove', 90],
      ['pointerup', 90],
    ] as const) {
      fireEvent(handle, new MouseEvent(type, { bubbles: true, clientY }))
    }
    await expect.poll(() => panel.style.translate).toBe('')
    expect(dialog()).toBeTruthy()
  })

  it('closes after a press outside', async () => {
    await setup()
    await userEvent.click(
      document.querySelector('.hn-dialog-backdrop') as HTMLElement,
    )
    await expect.poll(dialog).toBeNull()
  })

  it('has nothing to drag when people cannot dismiss it', async () => {
    const { handle, onOpenChange } = await setup(false)
    expect(handle).toBeNull()
    await userEvent.click(
      document.querySelector('.hn-dialog-backdrop') as HTMLElement,
    )
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(dialog()).toBeTruthy()
  })
})
