import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HnLoadingSpinner, hnProvideLoadingSpinnerTexts } from './index'

@Component({
  imports: [HnLoadingSpinner],
  template: `
    @if (first()) {
      <hn-loading-spinner [texts]="{ loading: 'Searching' }" />
    }
    @if (second()) {
      <hn-loading-spinner size="small" />
    }
  `,
})
class Host {
  readonly first = signal(true)
  readonly second = signal(false)
}

const regions = () => document.querySelectorAll('[role=status]')
const said = () => regions()[0]?.textContent

describe('HnLoadingSpinner', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
  afterEach(() => vi.useRealTimers())

  async function setup(
    providers: Parameters<typeof hnProvideLoadingSpinnerTexts>[0] = {},
  ) {
    TestBed.configureTestingModule({
      providers: [hnProvideLoadingSpinnerTexts(providers)],
    })
    const fixture = TestBed.createComponent(Host)
    const render = () => {
      fixture.detectChanges()
      vi.advanceTimersByTime(100)
    }
    render()
    return { app: fixture.componentInstance, fixture, render }
  }

  it('is hidden from screen readers, and a live region speaks for it', async () => {
    const { fixture } = await setup()
    const spinner = (fixture.nativeElement as HTMLElement).querySelector(
      'hn-loading-spinner',
    )

    expect(spinner?.getAttribute('aria-hidden')).toBe('true')
    expect((spinner as HTMLElement).dataset['size']).toBe('medium')
    expect(said()).toBe('Searching')
  })

  it('has one live region, which says when the last spinner is gone', async () => {
    const { app, render } = await setup()
    app.second.set(true)
    render()
    expect(regions()).toHaveLength(1)

    app.first.set(false)
    render()
    expect(said()).not.toBe('The page has loaded')

    app.second.set(false)
    render()
    expect(said()).toBe('The page has loaded')

    vi.advanceTimersByTime(5000)
    expect(regions()).toHaveLength(0)
  })

  it('uses the texts of the app', async () => {
    const { app, render } = await setup({
      loading: 'Ladataan',
      finished: 'Valmis',
    })
    app.second.set(true)
    app.first.set(false)
    render()
    expect(said()).toBe('Ladataan')
    app.second.set(false)
    render()
    expect(said()).toBe('Valmis')
  })

  it('leaves no live region behind when the app goes away', async () => {
    await setup()
    TestBed.resetTestingModule()
    expect(regions()).toHaveLength(0)
  })
})
