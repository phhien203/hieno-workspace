import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnToggle } from './index'

@Component({
  imports: [HnToggle],
  template: `
    <button hnToggle type="button" [disabled]="off()" [(pressed)]="bold">
      Bold
    </button>
  `,
})
class Host {
  readonly bold = signal(false)
  readonly off = signal(false)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const button = (fixture.nativeElement as HTMLElement).querySelector(
    'button',
  ) as HTMLButtonElement
  return { app: fixture.componentInstance, button, fixture }
}

it('stays pressed until people press it again', async () => {
  const { app, button, fixture } = await setup()
  expect(button.getAttribute('aria-pressed')).toBe('false')

  button.click()
  await fixture.whenStable()
  expect(app.bold()).toBe(true)
  expect(button.getAttribute('aria-pressed')).toBe('true')

  button.click()
  await fixture.whenStable()
  expect(app.bold()).toBe(false)
  expect(button.getAttribute('aria-pressed')).toBe('false')
})

it('follows the app, and does nothing while it is disabled', async () => {
  const { app, button, fixture } = await setup()
  app.bold.set(true)
  app.off.set(true)
  await fixture.whenStable()
  expect(button.getAttribute('aria-pressed')).toBe('true')
  expect(button.disabled).toBe(true)

  button.click()
  expect(app.bold()).toBe(true)
})
