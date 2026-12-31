import { createEvent, fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { HnMenuContent, HnMenuItem } from '../dropdown-menu'
import { HnContextMenu, HnContextMenuTrigger } from './index'

const done = vi.fn()

const file = (disabled = false) => (
  <HnContextMenu disabled={disabled}>
    <HnContextMenuTrigger lang="fi">
      <button type="button">A file</button>
    </HnContextMenuTrigger>
    <HnMenuContent aria-label="File">
      <HnMenuItem onClick={done}>Copy</HnMenuItem>
    </HnMenuContent>
  </HnContextMenu>
)

/** Whether the browser does not show its own menu. */
function ask(element: HTMLElement) {
  const event = createEvent.contextMenu(element)
  fireEvent(element, event)
  return event.defaultPrevented
}

it('opens where people ask for it, and gives focus back', async () => {
  const { rerender } = render(file())
  const button = screen.getByRole('button', { name: 'A file' })
  button.focus()
  expect(ask(button)).toBe(true)
  const menu = await screen.findByRole('menu', { name: 'File' })
  expect(menu.lang).toBe('fi')
  await expect.poll(() => document.activeElement?.textContent).toBe('Copy')

  await userEvent.click(screen.getByRole('menuitem', { name: 'Copy' }))
  expect(done).toHaveBeenCalledOnce()
  await expect.poll(() => screen.queryByRole('menu')).toBeNull()
  expect(document.activeElement).toBe(button)

  rerender(file(true))
  expect(ask(button)).toBe(false)
  expect(screen.queryByRole('menu')).toBeNull()
})
