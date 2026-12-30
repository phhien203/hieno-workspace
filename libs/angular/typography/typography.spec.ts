import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnHeading,
  type HnHeadingSize,
  HnProse,
  HnText,
  type HnTextSize,
} from './index'

@Component({
  imports: [HnHeading, HnProse, HnText],
  template: `
    <h2 hnHeading class="mine" [size]="headingSize()">Opening hours</h2>
    <p hnText [size]="textSize()" [muted]="muted()">Every day</p>
    <p hnText muted>Closed</p>
    <article hnProse><h2>Rules</h2></article>
  `,
})
class Host {
  readonly headingSize = signal<HnHeadingSize | undefined>(undefined)
  readonly textSize = signal<HnTextSize>('medium')
  readonly muted = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [text, bare] = host.querySelectorAll('p')
  return {
    app: fixture.componentInstance,
    article: host.querySelector('article') as HTMLElement,
    bare: bare as HTMLElement,
    fixture,
    heading: host.querySelector('h2') as HTMLElement,
    text: text as HTMLElement,
  }
}

describe('Typography', () => {
  it('keeps the element of a heading, which decides its size', async () => {
    const { app, fixture, heading } = await setup()
    expect(heading.className.split(' ').sort()).toEqual(['hn-heading', 'mine'])
    expect(heading.textContent).toBe('Opening hours')
    expect(heading.hasAttribute('data-size')).toBe(false)

    app.headingSize.set('xs')
    await fixture.whenStable()
    expect(heading.dataset['size']).toBe('xs')
  })

  it('passes the size and emphasis of a text to the styles', async () => {
    const { app, bare, fixture, text } = await setup()
    expect(text.dataset['size']).toBe('medium')
    expect(text.hasAttribute('data-muted')).toBe(false)
    expect(bare.hasAttribute('data-muted')).toBe(true)

    app.textSize.set('large')
    app.muted.set(true)
    await fixture.whenStable()
    expect(text.dataset['size']).toBe('large')
    expect(text.hasAttribute('data-muted')).toBe(true)
  })

  it('leaves the elements of a longer text as they are', async () => {
    const { article } = await setup()

    expect(article.classList).toContain('hn-prose')
    expect(article.innerHTML).toBe('<h2>Rules</h2>')
  })
})
