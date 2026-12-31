import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnSkeleton } from './index'

it('is hidden from screen readers, and passes its shape to the styles', () => {
  const { container, rerender } = render(
    <HnSkeleton className="mine" style={{ width: 10 }} />,
  )

  const skeleton = container.firstElementChild as HTMLElement
  expect(skeleton.getAttribute('aria-hidden')).toBe('true')
  expect(skeleton.className).toBe('hn-skeleton mine')
  expect(skeleton.style.width).toBe('10px')
  expect(skeleton.dataset['shape']).toBe('text')

  rerender(<HnSkeleton shape="circle" />)
  expect(skeleton.dataset['shape']).toBe('circle')
})
