import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it, vi } from 'vitest'
import { HnScrollArea } from './index'

it('is a region that people can focus, only while it scrolls', () => {
  const ref = createRef<HTMLDivElement>()
  const scrolled = vi.fn()
  render(
    <HnScrollArea
      ref={ref}
      aria-label="Terms"
      className="mine"
      onScroll={scrolled}
    >
      Content
    </HnScrollArea>,
  )
  const area = ref.current as HTMLDivElement
  expect(area.className).toBe('hn-scroll-area mine')
  expect(screen.queryByRole('region')).toBeNull()
  expect(area.hasAttribute('aria-label')).toBe(false)
  expect(area.hasAttribute('tabindex')).toBe(false)

  Object.defineProperty(area, 'scrollHeight', { value: 300 })
  fireEvent.scroll(area)
  expect(screen.getByRole('region', { name: 'Terms' })).toBe(area)
  expect(area.tabIndex).toBe(0)
  expect(scrolled).toHaveBeenCalledTimes(1)
})
