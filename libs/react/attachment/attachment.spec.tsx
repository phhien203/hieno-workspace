import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  HnAttachment,
  HnAttachmentGroup,
  HnAttachmentMedia,
  HnAttachmentName,
} from './index'

describe('HnAttachment', () => {
  it('passes its state and layout to the styles, on any element', () => {
    const { rerender } = render(
      <HnAttachment render={<li />} className="mine" />,
    )
    const file = screen.getByRole('listitem')
    expect(file.className).toBe('hn-attachment mine')
    expect(file.dataset).toMatchObject({ state: 'done', layout: 'horizontal' })

    rerender(<HnAttachment render={<li />} state="error" layout="vertical" />)
    expect(file.dataset).toMatchObject({ state: 'error', layout: 'vertical' })
  })

  it('has an icon that screen readers skip, or the image of the app', () => {
    const { container, rerender } = render(<HnAttachmentMedia />)
    expect(container.firstElementChild?.className).toBe('hn-attachment-icon')
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe(
      'true',
    )

    rerender(
      <HnAttachmentMedia>
        <img alt="A lake" src="lake.jpg" />
      </HnAttachmentMedia>,
    )
    const image = screen.getByRole('img', { name: 'A lake' })
    expect(image).toBe(container.firstElementChild)
    expect(image.className).toBe('hn-attachment-media')
    expect(image.hasAttribute('aria-hidden')).toBe(false)
  })

  it('has a name that can be a link', () => {
    render(
      <HnAttachmentName render={<a href="#file" />}>Lake.jpg</HnAttachmentName>,
    )
    expect(screen.getByRole('link', { name: 'Lake.jpg' }).className).toBe(
      'hn-attachment-name',
    )
  })

  it('stays a list in Safari, which ignores lists without markers', () => {
    render(<HnAttachmentGroup />)
    expect(screen.getByRole('list').getAttribute('role')).toBe('list')
  })
})
