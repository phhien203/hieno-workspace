import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import {
  HnCollapsible,
  HnCollapsibleContent,
  type HnCollapsibleProps,
  HnCollapsibleTrigger,
} from './index'

function Details({ id, ...props }: Omit<HnCollapsibleProps, 'children'>) {
  return (
    <HnCollapsible {...props}>
      {(open) => (
        <>
          <HnCollapsibleTrigger>{open ? 'Less' : 'More'}</HnCollapsibleTrigger>
          <HnCollapsibleContent id={id}>Details</HnCollapsibleContent>
        </>
      )}
    </HnCollapsible>
  )
}

const button = () => screen.getByRole('button')
const content = () => screen.getByText('Details')

it('shows and hides the content with its button', async () => {
  const changed = vi.fn()
  render(<Details onOpenChange={changed} />)
  expect(button().getAttribute('aria-controls')).toBe(content().id)
  expect(button().getAttribute('aria-expanded')).toBe('false')
  expect(content().getAttribute('hidden')).toBe('until-found')

  await userEvent.click(button())
  expect(changed).toHaveBeenLastCalledWith(true)
  expect(button().getAttribute('aria-expanded')).toBe('true')
  expect(button().textContent).toBe('Less')
  expect(content().hasAttribute('hidden')).toBe(false)

  await userEvent.click(button())
  expect(content().getAttribute('hidden')).toBe('until-found')
})

it('follows the app when it passes `open`', async () => {
  const { rerender } = render(<Details open={false} />)
  await userEvent.click(button())
  expect(content().getAttribute('hidden')).toBe('until-found')
  rerender(<Details open />)
  expect(content().hasAttribute('hidden')).toBe(false)
})

it('keeps the id of the app', () => {
  render(<Details id="details" />)
  expect(content().id).toBe('details')
  expect(button().getAttribute('aria-controls')).toBe('details')
})

it('opens when the browser finds a text in it', () => {
  const changed = vi.fn()
  render(<Details onOpenChange={changed} />)
  fireEvent(content(), new Event('beforematch'))
  expect(changed).toHaveBeenCalledExactlyOnceWith(true)
  expect(content().hasAttribute('hidden')).toBe(false)
})
