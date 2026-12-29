import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { HnButton, type HnButtonSize, type HnButtonVariant } from './index'

@Component({
  imports: [HnButton],
  template: `
    <button
      hnButton
      type="button"
      class="mine"
      [variant]="variant()"
      [size]="size()"
      [fullWidth]="fullWidth()"
      [disabled]="disabled()"
      (click)="pressed()"
    >
      <svg hnIconStart data-testid="start"></svg>
      Save
      <svg hnIconEnd data-testid="end"></svg>
    </button>
    <a
      hnButton
      href="#target"
      [disabled]="disabled()"
      (click)="followed($event)"
    >
      Open
    </a>
    <button hnButton fullWidth>Defaults</button>
    <button hnButton aria-disabled="true" tabindex="-1" id="static">Own</button>
    <button
      hnButton
      [attr.aria-disabled]="unavailable()"
      [tabindex]="unavailable() ? -1 : 0"
      id="bound"
    >
      Own
    </button>
  `,
})
class Host {
  readonly variant = signal<HnButtonVariant>('primary')
  readonly size = signal<HnButtonSize>('medium')
  readonly fullWidth = signal(false)
  readonly disabled = signal(false)
  readonly unavailable = signal(true)
  readonly pressed = vi.fn()
  readonly followed = vi.fn((event: Event) => event.preventDefault())
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [button, defaults] = host.querySelectorAll('button')
  const link = host.querySelector('a')
  if (!button || !defaults || !link) throw new Error('The host did not render')
  return { fixture, app: fixture.componentInstance, button, defaults, link }
}

// A record, so that a new variant cannot be forgotten.
const VARIANTS: Record<HnButtonVariant, true> = {
  primary: true,
  secondary: true,
  supplementary: true,
  clear: true,
  success: true,
  danger: true,
}

describe('HnButton', () => {
  it('keeps the native element, its content and the classes of the app', async () => {
    const { button, link } = await setup()

    expect(button.textContent?.trim()).toBe('Save')
    expect(button.type).toBe('button')
    expect(button.classList).toContain('mine')
    expect(link.getAttribute('href')).toBe('#target')
  })

  it('is a medium primary button by default', async () => {
    const { defaults } = await setup()

    expect(defaults.classList).toContain('hn-button')
    expect(defaults.dataset['variant']).toBe('primary')
    expect(defaults.dataset['size']).toBe('medium')
  })

  it.each(Object.keys(VARIANTS) as HnButtonVariant[])(
    'passes the %s variant to the styles',
    async (variant) => {
      const { fixture, app, button } = await setup()

      app.variant.set(variant)
      await fixture.whenStable()

      expect(button.dataset['variant']).toBe(variant)
    },
  )

  it('passes the size to the styles', async () => {
    const { fixture, app, button } = await setup()

    app.size.set('small')
    await fixture.whenStable()

    expect(button.dataset['size']).toBe('small')
  })

  it('passes full width to the styles, also from a bare attribute', async () => {
    const { fixture, app, button, defaults } = await setup()
    expect(button.hasAttribute('data-full-width')).toBe(false)
    expect(defaults.hasAttribute('data-full-width')).toBe(true)

    app.fullWidth.set(true)
    await fixture.whenStable()

    expect(button.hasAttribute('data-full-width')).toBe(true)
  })

  it('places icons around the label and hides them from assistive technology', async () => {
    const { button } = await setup()
    const [start, label, end] = button.children

    expect(start?.querySelector('[data-testid=start]')).toBeTruthy()
    expect(start?.getAttribute('aria-hidden')).toBe('true')
    expect(label?.textContent?.trim()).toBe('Save')
    expect(end?.querySelector('[data-testid=end]')).toBeTruthy()
    expect(end?.getAttribute('aria-hidden')).toBe('true')
  })

  it('emits clicks only while it is enabled', async () => {
    const { fixture, app, button } = await setup()

    button.click()
    expect(app.pressed).toHaveBeenCalledTimes(1)

    app.disabled.set(true)
    await fixture.whenStable()

    expect(button.disabled).toBe(true)
    expect(button.hasAttribute('aria-disabled')).toBe(false)
    button.click()
    expect(app.pressed).toHaveBeenCalledTimes(1)
  })

  it('keeps aria-disabled and tabindex from the app', async () => {
    const { fixture, app } = await setup()
    const host = fixture.nativeElement as HTMLElement

    for (const id of ['static', 'bound']) {
      const button = host.querySelector(`#${id}`)
      expect(button?.getAttribute('aria-disabled')).toBe('true')
      expect(button?.getAttribute('tabindex')).toBe('-1')
    }

    app.unavailable.set(false)
    await fixture.whenStable()

    const bound = host.querySelector('#bound')
    expect(bound?.getAttribute('aria-disabled')).toBe('false')
    expect(bound?.getAttribute('tabindex')).toBe('0')
  })

  it('disables a link, which has no native disabled state', async () => {
    const { fixture, app, link } = await setup()
    link.click()
    expect(app.followed).toHaveBeenCalledTimes(1)
    expect(link.hasAttribute('aria-disabled')).toBe(false)

    app.disabled.set(true)
    await fixture.whenStable()

    expect(link.getAttribute('aria-disabled')).toBe('true')
    expect(link.tabIndex).toBe(-1)
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(true)
    expect(app.followed).toHaveBeenCalledTimes(1)
  })
})
