import { Component } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HnHoverCard, HnHoverCardFor } from './index'

@Component({
  imports: [HnHoverCard, HnHoverCardFor],
  template: `
    <div dir="rtl" lang="ar">
      <a href="#top" [hnHoverCardFor]="card">Oulu</a>
      <a href="#more" [hnHoverCardFor]="card">Turku</a>
      <hn-hover-card #card>A city in Finland</hn-hover-card>
    </div>
  `,
})
class Host {}

const card = () => document.querySelector<HTMLElement>('.hn-hover-card')

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  fixture.detectChanges()
  const [link, other] = [...host.querySelectorAll('a')] as [
    HTMLAnchorElement,
    HTMLAnchorElement,
  ]
  const pass = async (time: number) => {
    await vi.advanceTimersByTimeAsync(time)
    fixture.detectChanges()
    await vi.advanceTimersByTimeAsync(1)
    fixture.detectChanges()
  }
  return {
    link,
    other,
    pass,
    move: async (
      target: HTMLElement | null,
      type: 'pointerenter' | 'pointerleave',
      pointerType = 'mouse',
    ) => {
      const event = new Event(type)
      Object.defineProperty(event, 'pointerType', { value: pointerType })
      target?.dispatchEvent(event)
      await pass(600)
    },
  }
}

describe('HnHoverCard', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => {
    TestBed.resetTestingModule()
    vi.useRealTimers()
  })

  it('opens when the pointer rests on the link, and describes the link', async () => {
    const { link, move } = await setup()
    expect(card()).toBeNull()
    expect(link.hasAttribute('aria-describedby')).toBe(false)

    await move(link, 'pointerenter')
    expect(card()?.textContent?.trim()).toBe('A city in Finland')
    expect(card()?.dir).toBe('rtl')
    expect(card()?.lang).toBe('ar')
    expect(link.getAttribute('aria-describedby')).toBe(card()?.id)

    await move(link, 'pointerleave')
    expect(card()).toBeNull()
  })

  it('stays open while the pointer is on the card', async () => {
    const { link, move, pass } = await setup()
    await move(link, 'pointerenter')
    link.dispatchEvent(new Event('pointerleave'))
    await pass(50)
    await move(card(), 'pointerenter')
    expect(card()).toBeTruthy()
    await move(card(), 'pointerleave')
    expect(card()).toBeNull()
  })

  it('opens with keyboard focus, and closes when focus leaves', async () => {
    const { link, pass } = await setup()
    link.focus()
    await pass(600)
    expect(card()).toBeTruthy()
    link.blur()
    await pass(600)
    expect(card()).toBeNull()
  })

  it('closes at one link before it opens at another', async () => {
    const { link, move, other, pass } = await setup()
    await move(link, 'pointerenter')
    const first = card()
    link.dispatchEvent(new Event('pointerleave'))
    other.dispatchEvent(new Event('pointerenter'))
    await pass(500)
    await pass(100)
    expect(card()).toBeNull()
    expect(link.hasAttribute('aria-describedby')).toBe(false)
    await pass(100)
    expect(card()).toBeTruthy()
    expect(card()).not.toBe(first)
    expect(other.getAttribute('aria-describedby')).toBe(card()?.id)
  })

  it('does not open after Escape', async () => {
    const { link, pass } = await setup()
    link.focus()
    await pass(200)
    link.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
    await pass(600)
    expect(card()).toBeNull()
  })

  it('does not open when the pointer only passes, or on a touch screen', async () => {
    const { link, move, pass } = await setup()
    await move(link, 'pointerenter', 'touch')
    expect(card()).toBeNull()

    const enter = new Event('pointerenter')
    link.dispatchEvent(enter)
    await pass(50)
    await move(link, 'pointerleave')
    expect(card()).toBeNull()
  })
})
