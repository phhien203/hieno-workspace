import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, it } from 'vitest'
import { HnKbd } from './index'

it('is a native <kbd> that keeps the props of the app', () => {
  const ref = createRef<HTMLElement>()
  render(
    <HnKbd ref={ref} className="mine" title="Escape">
      Esc
    </HnKbd>,
  )

  const key = screen.getByText('Esc')
  expect(key.tagName).toBe('KBD')
  expect(key.className).toBe('hn-kbd mine')
  expect(key.title).toBe('Escape')
  expect(ref.current).toBe(key)
})
