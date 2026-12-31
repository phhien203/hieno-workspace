import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnLink, type HnLinkSize, hnProvideLinkTexts } from './index'

@Component({
  imports: [HnLink],
  template: `
    <a
      hnLink
      href="#loans"
      [external]="external()"
      [size]="size()"
      [target]="target()"
      [visited]="visited()"
      ><svg hnIconStart></svg>Loans</a
    >
  `,
})
class Host {
  readonly external = signal(false)
  readonly size = signal<HnLinkSize | undefined>(undefined)
  readonly target = signal<string | null>(null)
  readonly visited = signal(true)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const link = (fixture.nativeElement as HTMLElement).querySelector(
    'a',
  ) as HTMLAnchorElement
  return { app: fixture.componentInstance, fixture, link }
}

describe('HnLink', () => {
  it('keeps the native link, with a decorative icon', async () => {
    const { link } = await setup()

    expect(link.getAttribute('href')).toBe('#loans')
    expect(link.textContent?.trim()).toBe('Loans')
    expect(link.hasAttribute('target')).toBe(false)
    expect(link.querySelector('svg')?.parentElement?.ariaHidden).toBe('true')
  })

  it('passes its inputs to the styles', async () => {
    const { app, fixture, link } = await setup()
    expect(link.dataset['size']).toBeUndefined()
    expect(link.hasAttribute('data-visited')).toBe(true)

    app.size.set('large')
    app.visited.set(false)
    await fixture.whenStable()
    expect(link.dataset['size']).toBe('large')
    expect(link.hasAttribute('data-visited')).toBe(false)
  })

  it('says that it opens a new tab or another site', async () => {
    const { app, fixture, link } = await setup()

    app.target.set('_blank')
    await fixture.whenStable()
    expect(link.target).toBe('_blank')
    expect(link.textContent?.trim()).toBe('Loans (opens in a new tab)')
    expect(link.querySelector('.hn-visually-hidden')).toBeNull()

    app.target.set('_self')
    app.external.set(true)
    await fixture.whenStable()
    expect(link.hasAttribute('data-external')).toBe(true)
    expect(link.textContent?.trim()).toBe('Loans (goes to another site)')
    expect(link.querySelector('.hn-visually-hidden')?.textContent?.trim()).toBe(
      '(goes to another site)',
    )
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideLinkTexts({ newTab: 'avautuu uuteen välilehteen' })],
    })
    const { app, fixture, link } = await setup()
    app.target.set('_blank')
    await fixture.whenStable()

    expect(link.textContent).toContain('(avautuu uuteen välilehteen)')
  })
})
