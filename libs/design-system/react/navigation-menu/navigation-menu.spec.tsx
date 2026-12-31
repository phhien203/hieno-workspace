import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import {
  HnNavigationMenu,
  HnNavigationMenuLink,
  HnNavigationMenuPanel,
} from './index'

function Example({
  open,
  onOpenChange,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  return (
    <HnNavigationMenu aria-label="Library">
      <ul>
        <li>
          <HnNavigationMenuPanel
            label="Services"
            open={open}
            onOpenChange={onOpenChange}
          >
            <ul>
              <li>
                <HnNavigationMenuLink href="#rooms">Rooms</HnNavigationMenuLink>
              </li>
            </ul>
          </HnNavigationMenuPanel>
        </li>
      </ul>
    </HnNavigationMenu>
  )
}

it('shows and hides a panel with its button, Escape and a choice', async () => {
  render(<Example />)
  const button = screen.getByRole('button', { name: 'Services' })
  const link = () => screen.queryByRole('link', { name: 'Rooms' })
  expect(button.getAttribute('aria-expanded')).toBe('false')
  expect(link()).toBeNull()

  await userEvent.click(button)
  expect(button.getAttribute('aria-expanded')).toBe('true')
  await userEvent.tab()
  expect(document.activeElement).toBe(link())
  await userEvent.keyboard('{Escape}')
  expect(link()).toBeNull()
  expect(document.activeElement).toBe(button)

  await userEvent.click(button)
  await userEvent.click(link() as HTMLElement)
  expect(link()).toBeNull()
})

it('leaves the panel to the app when the app sets it', async () => {
  const changed = vi.fn()
  const { rerender } = render(<Example open={false} onOpenChange={changed} />)
  await userEvent.click(screen.getByRole('button'))
  expect(changed).toHaveBeenCalledExactlyOnceWith(true)
  expect(screen.queryByRole('link')).toBeNull()

  rerender(<Example open onOpenChange={changed} />)
  await userEvent.click(screen.getByRole('link'))
  expect(changed).toHaveBeenLastCalledWith(false)
})
