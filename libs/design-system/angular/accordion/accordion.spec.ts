import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  HnAccordion,
  type HnAccordionHeadingLevel,
  type HnAccordionSize,
  hnProvideAccordionTexts,
} from './index'

@Component({
  imports: [HnAccordion],
  template: `
    <hn-accordion
      heading="Opening hours"
      [headingLevel]="level()"
      [size]="size()"
      [closeButton]="closeButton()"
      [(open)]="open"
    >
      <a href="#hours">All hours</a>
    </hn-accordion>
    <hn-accordion heading="Prices" card border [open]="true">Free</hn-accordion>
  `,
})
class Host {
  readonly level = signal<HnAccordionHeadingLevel>(2)
  readonly size = signal<HnAccordionSize>('medium')
  readonly closeButton = signal(true)
  readonly open = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  const [first, second] = host.querySelectorAll<HTMLElement>('hn-accordion')
  if (!first || !second) throw new Error('The host did not render')
  const trigger = first.querySelector('button') as HTMLButtonElement
  const content = first.querySelector('.hn-accordion-content') as HTMLElement
  return {
    app: fixture.componentInstance,
    content,
    first,
    fixture,
    second,
    trigger,
  }
}

describe('HnAccordion', () => {
  it('has a button in a heading, which names the content', async () => {
    const { app, content, first, fixture, trigger } = await setup()
    const heading = first.querySelector('[role=heading]')

    expect(heading?.getAttribute('aria-level')).toBe('2')
    expect(heading?.contains(trigger)).toBe(true)
    expect(trigger.textContent?.trim()).toBe('Opening hours')
    expect(trigger.type).toBe('button')
    expect(trigger.getAttribute('aria-controls')).toBe(content.id)

    app.level.set(4)
    await fixture.whenStable()
    expect(heading?.getAttribute('aria-level')).toBe('4')
  })

  it('opens and closes with its button, and tells the app', async () => {
    const { app, content, fixture, trigger } = await setup()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(content.getAttribute('hidden')).toBe('until-found')
    expect(content.hasAttribute('role')).toBe(false)

    trigger.click()
    await fixture.whenStable()
    expect(app.open()).toBe(true)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(content.hasAttribute('hidden')).toBe(false)
    expect(content.getAttribute('role')).toBe('region')
    expect(content.getAttribute('aria-labelledby')).toBe(trigger.id)

    trigger.click()
    await fixture.whenStable()
    expect(app.open()).toBe(false)
    expect(content.getAttribute('hidden')).toBe('until-found')
  })

  it('follows the app, also from bare attributes', async () => {
    const { app, content, fixture, second } = await setup()
    expect(
      second.querySelector('.hn-accordion-content')?.hasAttribute('hidden'),
    ).toBe(false)
    expect(second.hasAttribute('data-card')).toBe(true)
    expect(second.hasAttribute('data-border')).toBe(true)

    app.open.set(true)
    app.size.set('small')
    await fixture.whenStable()
    expect(content.hasAttribute('hidden')).toBe(false)
    expect(content.closest<HTMLElement>('hn-accordion')?.dataset['size']).toBe(
      'small',
    )
  })

  it('opens when the browser finds a text inside', async () => {
    const { app, content } = await setup()

    content.dispatchEvent(new Event('beforematch', { bubbles: true }))

    expect(app.open()).toBe(true)
  })

  it('has a second button at the end, which moves focus to the first', async () => {
    const { app, content, fixture, trigger } = await setup()
    trigger.click()
    await fixture.whenStable()

    const close = content.querySelector('button') as HTMLButtonElement
    expect(close.textContent?.trim()).toBe('Close')
    expect(close.getAttribute('aria-label')).toBe('Close Opening hours')
    close.focus()
    close.click()
    await fixture.whenStable()
    expect(app.open()).toBe(false)
    expect(document.activeElement).toBe(trigger)

    app.closeButton.set(false)
    await fixture.whenStable()
    expect(content.querySelector('button')).toBeNull()
  })

  it('has a name that contains the visible text, also when only that changes', async () => {
    TestBed.configureTestingModule({
      providers: [hnProvideAccordionTexts({ close: 'Sulje' })],
    })
    const { content } = await setup()

    expect(content.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Sulje Opening hours',
    )
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [
        hnProvideAccordionTexts({
          close: 'Sulje',
          closeName: (heading) => `Sulje ${heading}`,
        }),
      ],
    })
    const { content } = await setup()
    const close = content.querySelector('button')

    expect(close?.textContent?.trim()).toBe('Sulje')
    expect(close?.getAttribute('aria-label')).toBe('Sulje Opening hours')
  })
})
