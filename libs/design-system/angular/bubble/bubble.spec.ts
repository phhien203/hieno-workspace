import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnBubble,
  HnBubbleReaction,
  HnBubbleReactions,
  type HnBubbleVariant,
} from './index'

@Component({
  imports: [HnBubble, HnBubbleReaction, HnBubbleReactions],
  template: `
    <div hnBubble class="mine" [variant]="variant()">
      <div hnBubbleReactions>
        <button hnBubbleReaction [(pressed)]="likes">Like</button>
        <button hnBubbleReaction disabled>Thanks</button>
      </div>
      <p>The library is open.</p>
    </div>
  `,
})
class Host {
  readonly variant = signal<HnBubbleVariant>('tertiary')
  readonly likes = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const bubble = (fixture.nativeElement as HTMLElement).querySelector(
    '.hn-bubble',
  ) as HTMLElement
  const [like, thanks] = bubble.querySelectorAll('button')
  if (!like || !thanks) throw new Error('The host did not render')
  return { app: fixture.componentInstance, bubble, fixture, like, thanks }
}

describe('HnBubble', () => {
  it('is a surface, so that links and buttons inside follow its colour', async () => {
    const { app, bubble, fixture } = await setup()
    expect([...bubble.classList].sort()).toEqual([
      'hn-bubble',
      'hn-surface',
      'mine',
    ])
    expect(bubble.dataset['variant']).toBe('tertiary')

    app.variant.set('primary')
    await fixture.whenStable()
    expect(bubble.dataset['variant']).toBe('primary')
  })

  it('has the reactions after the text, on a surface of their own', async () => {
    const { bubble } = await setup()
    const reactions = bubble.lastElementChild as HTMLElement

    expect(reactions.classList).toContain('hn-bubble-reactions')
    expect(reactions.classList).toContain('hn-surface')
    expect(reactions.dataset['variant']).toBe('plain')
    expect(reactions.getAttribute('role')).toBe('group')
  })

  it('has reactions that people press and take back', async () => {
    const { app, fixture, like, thanks } = await setup()
    expect(like.type).toBe('button')
    expect(like.getAttribute('aria-pressed')).toBe('false')

    like.click()
    await fixture.whenStable()
    expect(app.likes()).toBe(true)
    expect(like.getAttribute('aria-pressed')).toBe('true')

    like.click()
    thanks.click()
    await fixture.whenStable()
    expect(app.likes()).toBe(false)
    expect(thanks.getAttribute('aria-pressed')).toBe('false')
  })
})
