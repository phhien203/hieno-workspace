import { Component, type Type, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { FormControl, ReactiveFormsModule } from '@angular/forms'
import { FormField, disabled, form, max, min } from '@angular/forms/signals'
import { describe, expect, it } from 'vitest'
import { HnField, HnHelperText, HnLabel } from '../field'
import { HnSlider } from './index'

const PARTS = [HnField, HnHelperText, HnLabel, HnSlider]

interface FormHost {
  value(): number
  set(value: number): void
  setDisabled(): void
}

@Component({
  imports: [...PARTS, FormField],
  template: `
    <hn-field>
      <label hnLabel>Distance</label>
      <input type="range" hnSlider [formField]="search.distance" />
      <hn-helper-text>In kilometres</hn-helper-text>
    </hn-field>
  `,
})
class SignalHost implements FormHost {
  private readonly model = signal({ distance: 10 })
  private readonly off = signal(false)
  readonly search = form(this.model, (path) => {
    min(path.distance, 0)
    max(path.distance, 50)
    disabled(path.distance, { when: () => this.off() })
  })
  value = () => this.model().distance
  set = (distance: number) => this.model.set({ distance })
  setDisabled = () => this.off.set(true)
}

@Component({
  imports: [...PARTS, ReactiveFormsModule],
  template: `
    <hn-field>
      <label hnLabel>Distance</label>
      <input type="range" hnSlider min="0" max="50" [formControl]="distance" />
      <hn-helper-text>In kilometres</hn-helper-text>
    </hn-field>
    {{ changes() }}
  `,
})
class ReactiveHost implements FormHost {
  readonly distance = new FormControl(10, { nonNullable: true })
  readonly changes = signal(0)
  value = () => this.distance.value
  set = (distance: number) => {
    this.distance.setValue(distance)
    this.changes.update((count) => count + 1)
  }
  setDisabled = () => this.distance.disable()
}

const HOSTS: [string, Type<FormHost>][] = [
  ['Signal Forms', SignalHost],
  ['Reactive Forms', ReactiveHost],
]

describe.each(HOSTS)('HnSlider with %s', (_, type) => {
  async function setup() {
    const fixture = TestBed.createComponent(type)
    await fixture.whenStable()
    const host = fixture.nativeElement as HTMLElement
    const slider = host.querySelector('input') as HTMLInputElement
    return {
      app: fixture.componentInstance,
      fixture,
      helperText: host.querySelector('hn-helper-text') as HTMLElement,
      position: () => slider.style.getPropertyValue('--hn-slider-position'),
      slider,
    }
  }

  it('is a native slider with the label, description and value of the field', async () => {
    const { helperText, position, slider } = await setup()
    expect(slider.labels?.[0]?.textContent).toBe('Distance')
    expect(slider.getAttribute('aria-describedby')).toBe(helperText.id)
    expect(slider.value).toBe('10')
    expect(position()).toBe('0.2')
  })

  it('gives the value to the form, and shows where it is', async () => {
    const { app, fixture, position, slider } = await setup()
    slider.value = '25'
    slider.dispatchEvent(new Event('input', { bubbles: true }))
    await fixture.whenStable()
    expect(app.value()).toBe(25)
    expect(position()).toBe('0.5')
  })

  it('follows the form', async () => {
    const { app, fixture, position, slider } = await setup()
    app.set(50)
    await fixture.whenStable()
    expect(slider.value).toBe('50')
    expect(position()).toBe('1')

    app.setDisabled()
    await fixture.whenStable()
    expect(slider.disabled).toBe(true)
  })
})
