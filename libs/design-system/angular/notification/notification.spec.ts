import { Component, signal } from '@angular/core'
import { type ComponentFixture, TestBed } from '@angular/core/testing'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HnNotification,
  type HnNotificationPosition,
  type HnNotificationSize,
  type HnNotificationVariant,
  hnProvideNotificationTexts,
} from './index'

@Component({
  imports: [HnNotification],
  template: `
    <button type="button">Before</button>
    <hn-notification
      [label]="label()"
      [variant]="variant()"
      [size]="size()"
      [position]="position()"
      [dismissible]="dismissible()"
      [autoClose]="autoClose()"
      [autoCloseDuration]="duration()"
      [(open)]="open"
    >
      <p>Try again later.</p>
    </hn-notification>
  `,
})
class Host {
  readonly label = signal<string | undefined>('Not sent')
  readonly variant = signal<HnNotificationVariant>('error')
  readonly size = signal<HnNotificationSize>('medium')
  readonly position = signal<HnNotificationPosition>('inline')
  readonly dismissible = signal(false)
  readonly autoClose = signal(false)
  readonly duration = signal<number | undefined>(undefined)
  readonly open = signal(true)
}

function setup(change: (app: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host)
  change(fixture.componentInstance)
  render(fixture)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  return {
    app: fixture.componentInstance,
    before: host.querySelector('button') as HTMLButtonElement,
    close: () =>
      host.querySelector<HTMLButtonElement>('.hn-notification-close'),
    fixture,
    notification: host.querySelector('hn-notification') as HTMLElement,
  }
}

function render(fixture: ComponentFixture<unknown>) {
  fixture.autoDetectChanges()
  TestBed.tick()
  TestBed.tick()
}

describe('HnNotification', () => {
  afterEach(() => vi.useRealTimers())

  it('is a region with its label as the name', () => {
    const { notification } = setup()
    const heading = notification.querySelector('[role=heading]')

    expect(notification.getAttribute('role')).toBe('region')
    expect(notification.getAttribute('aria-labelledby')).toBe(heading?.id)
    expect(heading?.getAttribute('aria-level')).toBe('2')
    expect(heading?.textContent?.trim()).toBe('Not sent')
    expect(notification.textContent).toContain('Try again later.')
  })

  it('says its meaning, which the icon shows', () => {
    const { app, fixture, notification } = setup()
    const icon = notification.querySelector('[role=img]')
    expect(icon?.getAttribute('aria-label')).toBe('Error')

    app.variant.set('success')
    render(fixture)
    expect(icon?.getAttribute('aria-label')).toBe('Success')
    expect(notification.dataset['variant']).toBe('success')
  })

  it('has a general name without a label', () => {
    const { notification } = setup((app) => app.label.set(undefined))

    expect(notification.getAttribute('aria-label')).toBe('Notification')
    expect(notification.hasAttribute('aria-labelledby')).toBe(false)
    expect(notification.querySelector('[role=heading]')).toBeNull()
    expect(notification.querySelector('[role=img]')).toBeTruthy()
  })

  it('closes with its button, and the app can open it again', () => {
    const { app, close, fixture, notification } = setup()
    expect(close()).toBeNull()

    app.dismissible.set(true)
    render(fixture)
    expect(close()?.getAttribute('aria-label')).toBe('Close')
    close()?.click()
    render(fixture)
    expect(app.open()).toBe(false)
    expect(notification.hasAttribute('hidden')).toBe(true)
    expect(notification.textContent?.trim()).toBe('')

    app.open.set(true)
    render(fixture)
    expect(notification.hasAttribute('hidden')).toBe(false)
    expect(notification.textContent).toContain('Try again later.')
  })

  it('gives focus back to where people were', () => {
    const { before, close, fixture } = setup((app) => app.dismissible.set(true))
    before.focus()
    close()?.focus()
    close()?.click()
    render(fixture)

    expect(document.activeElement).toBe(before)
  })

  it.each([
    ['error', 'alert'],
    ['alert', 'alert'],
    ['info', 'status'],
    ['success', 'status'],
  ] as const)('on top of the page, %s has the role %s', (variant, role) => {
    const { notification } = setup((app) => {
      app.variant.set(variant)
      app.position.set('top-end')
    })

    expect(notification.hasAttribute('role')).toBe(false)
    expect(notification.querySelector(`[role=${role}]`)?.textContent).toContain(
      'Not sent',
    )
    expect(notification.querySelector('[role=heading]')).toBeNull()
  })

  it('keeps its live region while it is closed, so that people hear it open', () => {
    const { app, fixture, notification } = setup((app) => {
      app.position.set('top-end')
      app.open.set(false)
    })
    const region = notification.querySelector('[role=alert]')
    expect(region?.textContent?.trim()).toBe('')
    expect(notification.hasAttribute('hidden')).toBe(false)

    app.open.set(true)
    render(fixture)
    expect(notification.querySelector('[role=alert]')).toBe(region)
    expect(region?.textContent).toContain('Not sent')
  })

  it('closes itself after a time, but not while people use it', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { app, fixture, notification } = setup((app) => {
      app.position.set('top-end')
      app.autoClose.set(true)
      app.duration.set(5000)
    })
    vi.advanceTimersByTime(4000)
    notification.dispatchEvent(new Event('mouseenter'))
    render(fixture)
    vi.advanceTimersByTime(60_000)
    expect(app.open()).toBe(true)

    notification.dispatchEvent(new Event('mouseleave'))
    render(fixture)
    vi.advanceTimersByTime(4999)
    expect(app.open()).toBe(true)
    vi.advanceTimersByTime(1)
    expect(app.open()).toBe(false)
  })

  it('still closes itself after people closed the one before', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { app, close, fixture } = setup((app) => {
      app.position.set('top-end')
      app.autoClose.set(true)
      app.dismissible.set(true)
      app.duration.set(5000)
    })
    close()?.focus()
    close()?.click()
    render(fixture)
    app.open.set(true)
    render(fixture)
    vi.advanceTimersByTime(5000)

    expect(app.open()).toBe(false)
  })

  it('gives people more time to read a longer text', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { app } = setup((app) => {
      app.label.set('x'.repeat(200))
      app.position.set('top-end')
      app.autoClose.set(true)
    })
    vi.advanceTimersByTime(12_000)
    expect(app.open()).toBe(true)
    vi.advanceTimersByTime(4000)
    expect(app.open()).toBe(false)
  })

  it('never closes itself between other content', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { app } = setup((app) => app.autoClose.set(true))
    vi.advanceTimersByTime(60_000)

    expect(app.open()).toBe(true)
  })

  it('uses the texts of the app', () => {
    TestBed.configureTestingModule({
      providers: [
        hnProvideNotificationTexts({ close: 'Sulje', error: 'Virhe' }),
      ],
    })
    const { close, notification } = setup((app) => app.dismissible.set(true))

    expect(close()?.getAttribute('aria-label')).toBe('Sulje')
    expect(
      notification.querySelector('[role=img]')?.getAttribute('aria-label'),
    ).toBe('Virhe')
  })
})

@Component({
  imports: [HnNotification],
  template: `<hn-notification label="Correct two answers" autofocus />`,
})
class FocusHost {}

it('can take focus when it appears, as a summary of errors', async () => {
  const fixture = TestBed.createComponent(FocusHost)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()

  expect(document.activeElement?.textContent?.trim()).toBe(
    'Correct two answers',
  )
})
