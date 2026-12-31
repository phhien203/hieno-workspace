import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HnLinkbox, HnLinkboxHeading, HnLinkboxLink } from './index'

it('has one link, whose name is only the heading', () => {
  render(
    <HnLinkbox border data-testid="box" className="mine">
      <HnLinkboxHeading render={<h3 />}>
        <HnLinkboxLink href="#music" external target="_blank">
          Music
        </HnLinkboxLink>
      </HnLinkboxHeading>
      <p>Concerts and lessons</p>
    </HnLinkbox>,
  )

  const box = screen.getByTestId('box')
  expect(box.className).toBe('hn-linkbox mine')
  expect(box.hasAttribute('role')).toBe(false)
  expect(box.hasAttribute('tabindex')).toBe(false)
  expect(box.dataset['size']).toBe('medium')
  expect(box.hasAttribute('data-border')).toBe(true)
  expect(box.hasAttribute('data-transparent')).toBe(false)
  expect(screen.getByRole('heading', { level: 3 }).className).toBe(
    'hn-linkbox-heading',
  )

  const link = screen.getByRole('link')
  expect(link.getAttribute('href')).toBe('#music')
  expect(link.hasAttribute('data-external')).toBe(true)
  expect(link.textContent).toBe(
    'Music (opens in a new tab) (goes to another site)',
  )
})
