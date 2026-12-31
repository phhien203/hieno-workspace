import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { HnTag } from './index'

it('only informs by itself, with decorative icons', () => {
  const { container } = render(
    <HnTag className="mine" iconStart={<svg />} iconEnd={<svg />}>
      Music
    </HnTag>,
  )

  const tag = container.firstElementChild as HTMLElement
  expect(tag.tagName).toBe('SPAN')
  expect(tag.className).toBe('hn-tag mine')
  expect(tag.dataset['size']).toBe('small')
  expect(tag.hasAttribute('data-removable')).toBe(false)
  expect(tag.querySelectorAll('.hn-tag-icon[aria-hidden=true]')).toHaveLength(2)
})

it('is what the app renders', async () => {
  const removed = vi.fn()
  render(
    <>
      <HnTag render={<a href="#music" />} size="large">
        Music
      </HnTag>
      <HnTag
        render={<button type="button" />}
        removable
        aria-label="Remove Music"
        onClick={removed}
      >
        Music
      </HnTag>
    </>,
  )

  const link = screen.getByRole('link', { name: 'Music' })
  expect(link.getAttribute('href')).toBe('#music')
  expect(link.dataset['size']).toBe('large')

  const button = screen.getByRole('button', { name: 'Remove Music' })
  expect(button.hasAttribute('data-removable')).toBe(true)
  await userEvent.click(button)
  expect(removed).toHaveBeenCalledTimes(1)
})
