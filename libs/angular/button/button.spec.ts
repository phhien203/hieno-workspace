import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it, vi } from 'vitest'
import { HnButton } from './index'

@Component({
  imports: [HnButton],
  template: `
    <button
      hnButton
      type="button"
      class="mine"
      [disabled]="disabled()"
      (click)="pressed()"
    >
      Save
    </button>
  `,
})
class Host {
  readonly disabled = signal(false)
  readonly pressed = vi.fn()
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const button = host.querySelector('button')
  if (!button) throw new Error('The button did not render')
  return { fixture, button }
}

describe('HnButton', () => {
  it('keeps the native button, its content and the classes of the app', async () => {
    const { button } = await setup()

    expect(button.textContent?.trim()).toBe('Save')
    expect(button.type).toBe('button')
    expect(button.classList).toContain('mine')
  })

  it('follows the styles contract for a primary button by default', async () => {
    const { button } = await setup()

    expect(button.classList).toContain('hn-button')
    expect(button.dataset['variant']).toBe('primary')
  })

  it('emits clicks only while it is enabled', async () => {
    const { fixture, button } = await setup()

    button.click()
    expect(fixture.componentInstance.pressed).toHaveBeenCalledTimes(1)

    fixture.componentInstance.disabled.set(true)
    await fixture.whenStable()

    expect(button.disabled).toBe(true)
    button.click()
    expect(fixture.componentInstance.pressed).toHaveBeenCalledTimes(1)
  })
})
