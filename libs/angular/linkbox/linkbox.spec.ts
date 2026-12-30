import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import {
  HnLinkbox,
  HnLinkboxHeading,
  HnLinkboxLink,
  type HnLinkboxSize,
} from './index'

@Component({
  imports: [HnLinkbox, HnLinkboxHeading, HnLinkboxLink],
  template: `
    <div hnLinkbox border [size]="size()" [transparent]="transparent()">
      <h3 hnLinkboxHeading>
        <a hnLinkboxLink href="#music" [external]="external()">Music</a>
      </h3>
      <p>Concerts and lessons</p>
    </div>
  `,
})
class Host {
  readonly external = signal(false)
  readonly size = signal<HnLinkboxSize>('medium')
  readonly transparent = signal(false)
}

it('has one link, whose name is only the heading', async () => {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const box = host.querySelector('.hn-linkbox') as HTMLElement
  const link = box.querySelector('a') as HTMLAnchorElement

  expect(box.hasAttribute('role')).toBe(false)
  expect(box.hasAttribute('tabindex')).toBe(false)
  expect(box.dataset['size']).toBe('medium')
  expect(box.hasAttribute('data-border')).toBe(true)
  expect(box.hasAttribute('data-transparent')).toBe(false)
  expect(link.getAttribute('href')).toBe('#music')
  expect(link.textContent?.trim()).toBe('Music')

  fixture.componentInstance.external.set(true)
  fixture.componentInstance.size.set('large')
  fixture.componentInstance.transparent.set(true)
  await fixture.whenStable()
  expect(box.dataset['size']).toBe('large')
  expect(box.hasAttribute('data-transparent')).toBe(true)
  expect(link.hasAttribute('data-external')).toBe(true)
  expect(link.textContent?.trim()).toBe('Music (goes to another site)')
})
