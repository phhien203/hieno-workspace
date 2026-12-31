import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { HnAvatar } from '../avatar'
import {
  HnItem,
  HnItemContent,
  HnItemGroup,
  HnItemHeading,
  HnItemMedia,
  HnItemText,
} from './index'

describe('HnItem', () => {
  it('can be a link, and passes its edge to the styles', () => {
    const { rerender } = render(
      <HnItem render={<a href="#book" />} className="mine">
        <HnItemContent>
          <HnItemHeading>A book</HnItemHeading>
          <HnItemText render={<span />}>Due on Friday</HnItemText>
        </HnItemContent>
      </HnItem>,
    )

    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('#book')
    expect(link.className).toBe('hn-item mine')
    expect(link.hasAttribute('data-border')).toBe(false)
    expect(link.querySelector('.hn-item-content > .hn-item-text')).toBeTruthy()

    rerender(<HnItem render={<a href="#book" />} border />)
    expect(link.hasAttribute('data-border')).toBe(true)
  })

  it('gives the media its class without another element around it', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <HnItem>
        <HnItemMedia ref={ref} className="mine">
          <HnAvatar name="Ada Lovelace" className="photo" />
        </HnItemMedia>
        <HnItemMedia>
          <svg className="icon" />
        </HnItemMedia>
      </HnItem>,
    )

    const [avatar, icon] = container.firstElementChild?.children ?? []
    expect([...(avatar?.classList ?? [])].sort()).toEqual([
      'hn-avatar',
      'hn-item-media',
      'mine',
      'photo',
    ])
    expect(ref.current).toBe(avatar)
    expect(icon?.tagName).toBe('svg')
    expect([...(icon?.classList ?? [])].sort()).toEqual([
      'hn-item-media',
      'icon',
    ])
  })

  it('stays a list in Safari, which ignores lists without markers', () => {
    render(<HnItemGroup render={<ol />} aria-label="Loans" />)

    const list = screen.getByRole('list', { name: 'Loans' })
    expect(list.tagName).toBe('OL')
    expect(list.getAttribute('role')).toBe('list')
  })
})
