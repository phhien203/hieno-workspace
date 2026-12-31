import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  HnMessage,
  HnMessageAvatar,
  HnMessageContent,
  HnMessageHeader,
} from './index'

describe('HnMessage', () => {
  it('is an article with the name of the person who wrote it', () => {
    render(
      <>
        <HnMessage className="mine">
          <HnMessageAvatar name="Tove Jansson" />
          <HnMessageContent>
            <HnMessageHeader>Tove</HnMessageHeader>
          </HnMessageContent>
        </HnMessage>
        <HnMessage>
          <HnMessageContent>
            <HnMessageHeader id="ada">Ada</HnMessageHeader>
          </HnMessageContent>
        </HnMessage>
        <HnMessage aria-label="Assistant" />
      </>,
    )

    const message = screen.getByRole('article', { name: 'Tove' })
    expect(message.className).toBe('hn-message mine')
    // The styles find the avatar directly inside the message. The header already says the name.
    const avatar = message.firstElementChild
    expect(avatar?.classList).toContain('hn-message-avatar')
    expect(avatar?.classList).toContain('hn-avatar')
    expect(avatar?.getAttribute('aria-hidden')).toBe('true')

    const second = screen.getByRole('article', { name: 'Ada' })
    expect(second.getAttribute('aria-labelledby')).toBe('ada')
    expect(screen.getByRole('article', { name: 'Assistant' })).toBeTruthy()
  })

  it('passes its side and a hidden header to the styles', () => {
    const message = (side?: 'end') => (
      <HnMessage side={side}>
        <HnMessageHeader visuallyHidden={side === 'end'}>Tove</HnMessageHeader>
      </HnMessage>
    )
    const { rerender } = render(message())
    const article = screen.getByRole('article')
    const header = screen.getByText('Tove')
    expect(article.dataset['side']).toBe('start')
    expect(header.classList.contains('hn-visually-hidden')).toBe(false)

    rerender(message('end'))
    expect(article.dataset['side']).toBe('end')
    expect(header.classList.contains('hn-visually-hidden')).toBe(true)
  })
})
