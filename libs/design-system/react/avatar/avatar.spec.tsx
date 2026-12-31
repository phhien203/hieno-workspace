import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { HnAvatar, HnAvatarFallback, HnAvatarImage } from './index'

const fallbackOf = (container: Element) =>
  container.querySelector('.hn-avatar-fallback') as HTMLElement

describe('HnAvatar', () => {
  it('is an image with the name of the person', () => {
    render(<HnAvatar name="Ada Lovelace" className="mine" />)

    const avatar = screen.getByRole('img', { name: 'Ada Lovelace' })
    expect(avatar.className).toBe('hn-avatar mine')
    expect(avatar.dataset['size']).toBe('medium')
  })

  it.each([
    ['Ada Lovelace', 'AL'],
    ['ada king lovelace', 'AL'],
    ['  Ada  ', 'A'],
    ['Åsa Öberg', 'ÅÖ'],
    ['𝒜da', '𝒜'],
    ['', ''],
  ])('has the initials of "%s"', (name, initials) => {
    const { container } = render(<HnAvatar name={name} />)
    expect(fallbackOf(container).textContent).toBe(initials)
  })

  it('shows other content instead of the initials', () => {
    const { container } = render(
      <HnAvatar name="Guest">
        <HnAvatarFallback>
          <svg />
        </HnAvatarFallback>
      </HnAvatar>,
    )

    expect(fallbackOf(container).querySelector('svg')).toBeTruthy()
    expect(container.textContent).toBe('')
  })

  it('shows the initials until the photo has loaded, and when it fails', () => {
    const changed = vi.fn()
    const { container, rerender } = render(
      <HnAvatar name="Ada Lovelace">
        <HnAvatarImage src="ada.jpg" onLoadingStatusChange={changed} />
        <HnAvatarFallback />
      </HnAvatar>,
    )
    const image = container.querySelector('img') as HTMLImageElement
    const fallback = fallbackOf(container)

    expect(image.alt).toBe('')
    expect(image.getAttribute('src')).toBe('ada.jpg')
    expect(image.style.visibility).toBe('hidden')
    expect(fallback.style.visibility).toBe('')

    fireEvent.load(image)
    expect(image.style.visibility).toBe('')
    expect(fallback.style.visibility).toBe('hidden')
    expect(changed).toHaveBeenLastCalledWith('loaded')

    fireEvent.error(image)
    expect(image.style.visibility).toBe('hidden')
    expect(fallback.style.visibility).toBe('')

    fireEvent.load(image)
    rerender(
      <HnAvatar name="Ada Lovelace">
        <HnAvatarFallback />
      </HnAvatar>,
    )
    expect(fallbackOf(container).style.visibility).toBe('')
  })

  it('has the initials and the hidden photo in the HTML of a server', () => {
    const html = renderToString(
      <HnAvatar name="Ada Lovelace">
        <HnAvatarImage src="ada.jpg" />
        <HnAvatarFallback />
      </HnAvatar>,
    )
    expect(html).toContain('>AL<')
    expect(html).toMatch(/<img[^>]*visibility:hidden/)
  })
})
