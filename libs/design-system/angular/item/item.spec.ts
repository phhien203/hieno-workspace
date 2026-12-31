import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnItem,
  HnItemActions,
  HnItemGroup,
  HnItemHeading,
  HnItemMedia,
  HnItemText,
} from './index'

@Component({
  imports: [
    HnItem,
    HnItemActions,
    HnItemGroup,
    HnItemHeading,
    HnItemMedia,
    HnItemText,
  ],
  template: `
    <ul hnItemGroup>
      <li hnItem class="mine" [border]="border()">
        <div hnItemActions><button type="button">Renew</button></div>
        <h3 hnItemHeading>The Moomins</h3>
        <p hnItemText>Due on Friday</p>
        <svg hnItemMedia></svg>
      </li>
      <li><a hnItem href="#book">Another book</a></li>
    </ul>
  `,
})
class Host {
  readonly border = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  return {
    app: fixture.componentInstance,
    fixture,
    item: host.querySelector('li') as HTMLElement,
    link: host.querySelector('a') as HTMLElement,
    list: host.querySelector('ul') as HTMLElement,
  }
}

describe('HnItem', () => {
  it('places the media first and the actions last', async () => {
    const { item } = await setup()
    const [media, content, actions] = item.children

    expect(item.children).toHaveLength(3)
    expect(media?.classList).toContain('hn-item-media')
    expect(content?.textContent).toContain('The Moomins')
    expect(content?.textContent).toContain('Due on Friday')
    expect(content?.textContent).not.toContain('Renew')
    expect(actions?.querySelector('button')).toBeTruthy()
  })

  it('keeps the element, and passes its edge to the styles', async () => {
    const { app, fixture, item, link } = await setup()
    expect(item.classList).toContain('mine')
    expect(item.hasAttribute('data-border')).toBe(false)
    expect(link.getAttribute('href')).toBe('#book')
    expect(link.textContent?.trim()).toBe('Another book')

    app.border.set(true)
    await fixture.whenStable()
    expect(item.hasAttribute('data-border')).toBe(true)
  })

  it('stays a list in Safari, which ignores lists without markers', async () => {
    const { list } = await setup()

    expect(list.getAttribute('role')).toBe('list')
  })
})
