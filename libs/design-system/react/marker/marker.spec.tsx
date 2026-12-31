import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnMarker } from './index'

it('shows an icon before the text, and lines on request', () => {
  const { rerender } = render(
    <HnMarker className="mine" icon={<svg className="own" />}>
      Ada joined
    </HnMarker>,
  )
  const marker = screen.getByRole('paragraph')
  const [icon, text] = marker.children

  expect(marker.className).toBe('hn-marker mine')
  expect([...(icon?.classList ?? [])].sort()).toEqual(['hn-marker-icon', 'own'])
  expect(icon?.getAttribute('aria-hidden')).toBe('true')
  expect(text?.textContent).toBe('Ada joined')
  expect(marker.hasAttribute('data-line')).toBe(false)

  rerender(<HnMarker line>Ada joined</HnMarker>)
  expect(marker.hasAttribute('data-line')).toBe(true)
  expect(marker.querySelector('.hn-marker-icon')).toBeNull()
})

it('can be a heading', () => {
  render(<HnMarker render={<h2 />}>Monday 4 May</HnMarker>)
  expect(
    screen.getByRole('heading', { level: 2, name: 'Monday 4 May' }).classList,
  ).toContain('hn-marker')
})
