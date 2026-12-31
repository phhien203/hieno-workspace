import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { HnBubble, HnBubbleReaction, HnBubbleReactions } from './index'

describe('HnBubble', () => {
  it('is a surface, so that links and buttons inside follow its colour', () => {
    const ref = createRef<HTMLDivElement>()
    const { rerender } = render(<HnBubble ref={ref} className="mine" />)
    expect([...(ref.current?.classList ?? [])].sort()).toEqual([
      'hn-bubble',
      'hn-surface',
      'mine',
    ])
    expect(ref.current?.dataset['variant']).toBe('tertiary')

    rerender(<HnBubble ref={ref} variant="primary" />)
    expect(ref.current?.dataset['variant']).toBe('primary')
  })

  it('can be another element', () => {
    render(<HnBubble render={<p />}>Open today</HnBubble>)
    const bubble = screen.getByText('Open today')
    expect(bubble.tagName).toBe('P')
    expect(bubble.classList).toContain('hn-bubble')
  })

  it('has a named group of reactions on a surface of their own', () => {
    render(<HnBubbleReactions aria-label="Reactions" />)
    const reactions = screen.getByRole('group', { name: 'Reactions' })
    expect(reactions.classList).toContain('hn-bubble-reactions')
    expect(reactions.classList).toContain('hn-surface')
    expect(reactions.dataset['variant']).toBe('plain')
  })

  it('has reactions that people press and take back', async () => {
    const changed = vi.fn()
    render(
      <>
        <HnBubbleReaction onPressedChange={(on) => changed(on)}>
          Like
        </HnBubbleReaction>
        <HnBubbleReaction disabled>Thanks</HnBubbleReaction>
      </>,
    )
    const like = screen.getByRole<HTMLButtonElement>('button', { name: 'Like' })
    const thanks = screen.getByRole('button', { name: 'Thanks' })
    expect(like.type).toBe('button')
    expect(like.getAttribute('aria-pressed')).toBe('false')

    await userEvent.click(like)
    expect(like.getAttribute('aria-pressed')).toBe('true')
    await userEvent.click(like)
    await userEvent.click(thanks)
    expect(changed.mock.calls).toEqual([[true], [false]])
    expect(like.getAttribute('aria-pressed')).toBe('false')
    expect(thanks.getAttribute('aria-pressed')).toBe('false')
  })

  it('leaves a reaction as it is while the app decides', async () => {
    const changed = vi.fn()
    render(
      <HnBubbleReaction pressed onPressedChange={(on) => changed(on)}>
        Like
      </HnBubbleReaction>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(changed).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
  })
})
