import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import {
  type HnStep,
  HnStepper,
  type HnStepperSize,
  hnProvideStepperTexts,
} from './index'

@Component({
  imports: [HnStepper],
  template: `
    <hn-stepper
      [heading]="heading()"
      [size]="size()"
      [steps]="steps()"
      [(selected)]="selected"
    />
  `,
})
class Host {
  readonly heading = signal(true)
  readonly selected = signal(1)
  readonly size = signal<HnStepperSize>('medium')
  readonly steps = signal<HnStep[]>([
    { label: 'Child', state: 'completed' },
    { label: 'Daycare' },
    { label: 'Contact', state: 'attention' },
    { label: 'Summary', state: 'disabled' },
  ])
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const buttons = [...host.querySelectorAll<HTMLButtonElement>('li button')]
  return {
    app: fixture.componentInstance,
    buttons,
    fixture,
    heading: () => host.querySelector<HTMLElement>('[role=heading]'),
    host,
  }
}

describe('HnStepper', () => {
  it('names every step with its number and state', async () => {
    const { buttons, host } = await setup()

    expect(host.querySelector('ol')?.getAttribute('aria-label')).toBe('Steps')
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Child. Step 1 of 4. Completed',
      'Daycare. Step 2 of 4',
      'Contact. Step 3 of 4. Needs attention',
      'Summary. Step 4 of 4',
    ])
    expect(buttons.map((button) => button.dataset['state'])).toEqual([
      'completed',
      'available',
      'attention',
      'disabled',
    ])
    expect(buttons.map((button) => button.disabled)).toEqual([
      false,
      false,
      false,
      true,
    ])
  })

  it('opens the step that people press, and moves focus to its heading', async () => {
    const { app, buttons, fixture, heading } = await setup()
    expect(buttons[1]?.getAttribute('aria-current')).toBe('step')
    expect(heading()?.textContent?.trim()).toBe('Step 2 of 4: Daycare')
    expect(heading()?.getAttribute('aria-level')).toBe('2')
    expect(document.activeElement).not.toBe(heading())

    buttons[2]?.click()
    await fixture.whenStable()
    expect(app.selected()).toBe(2)
    expect(buttons[1]?.hasAttribute('aria-current')).toBe(false)
    expect(buttons[2]?.getAttribute('aria-current')).toBe('step')
    expect(heading()?.textContent?.trim()).toBe('Step 3 of 4: Contact')
    expect(document.activeElement).toBe(heading())
  })

  it('follows the app, and leaves focus alone without a heading', async () => {
    const { app, buttons, fixture, heading } = await setup()
    app.heading.set(false)
    app.size.set('small')
    app.selected.set(0)
    await fixture.whenStable()

    expect(heading()).toBeNull()
    expect(buttons[0]?.getAttribute('aria-current')).toBe('step')
    expect(document.activeElement).toBe(document.body)
    expect(
      buttons[0]?.closest<HTMLElement>('hn-stepper')?.dataset['size'],
    ).toBe('small')
  })

  it('uses the texts of the app', async () => {
    TestBed.configureTestingModule({
      providers: [
        hnProvideStepperTexts({
          position: (step, count) => `Vaihe ${step}/${count}`,
        }),
      ],
    })
    const { buttons, heading } = await setup()

    expect(buttons[1]?.getAttribute('aria-label')).toBe('Daycare. Vaihe 2/4')
    expect(heading()?.textContent?.trim()).toBe('Vaihe 2/4: Daycare')
  })
})
