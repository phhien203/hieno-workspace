import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnMessage,
  HnMessageAvatar,
  HnMessageFooter,
  HnMessageHeader,
  type HnMessageSide,
} from './index'

@Component({
  imports: [HnMessage, HnMessageAvatar, HnMessageFooter, HnMessageHeader],
  template: `
    <hn-message class="mine" [side]="side()">
      <p hnMessageFooter>Read</p>
      <p>The library is open.</p>
      <p hnMessageHeader [visuallyHidden]="hidden()">Tove</p>
      <span hnMessageAvatar>T</span>
    </hn-message>
    <hn-message
      ><p hnMessageHeader id="ada">Ada</p>
      Thanks</hn-message
    >
  `,
})
class Host {
  readonly side = signal<HnMessageSide>('start')
  readonly hidden = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [message, second] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll<HTMLElement>('hn-message')
  if (!message || !second) throw new Error('The host did not render')
  return { app: fixture.componentInstance, fixture, message, second }
}

describe('HnMessage', () => {
  it('puts the parts in the order in which people read them', async () => {
    const { message } = await setup()

    expect(message.children).toHaveLength(2)
    expect(message.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'TToveThe library is open.Read',
    )
  })

  it('is an article with the name of the person who wrote it', async () => {
    const { message, second } = await setup()

    expect(message.getAttribute('role')).toBe('article')
    const header = message.querySelector('.hn-message-header')
    expect(header?.id).toBeTruthy()
    expect(message.getAttribute('aria-labelledby')).toBe(header?.id)
    expect(second.getAttribute('aria-labelledby')).toBe('ada')
    // The header already says the name.
    const avatar = message.querySelector('.hn-message-avatar')
    expect(avatar?.getAttribute('aria-hidden')).toBe('true')
  })

  it('passes its side and a hidden header to the styles', async () => {
    const { app, fixture, message } = await setup()
    const header = message.querySelector('.hn-message-header')
    expect(message.classList).toContain('mine')
    expect(message.dataset['side']).toBe('start')
    expect(header?.classList.contains('hn-visually-hidden')).toBe(false)

    app.side.set('end')
    app.hidden.set(true)
    await fixture.whenStable()
    expect(message.dataset['side']).toBe('end')
    expect(header?.classList.contains('hn-visually-hidden')).toBe(true)
  })
})
