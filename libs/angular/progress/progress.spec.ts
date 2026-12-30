import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnProgress } from './index'

@Component({
  imports: [HnProgress],
  template: `
    <label for="upload">Uploading</label>
    <progress
      hnProgress
      id="upload"
      class="mine"
      [max]="max()"
      [value]="value()"
    ></progress>
    <progress hnProgress aria-label="Static" value="3" max="4"></progress>
    <progress hnProgress aria-label="Unknown"></progress>
  `,
})
class Host {
  readonly max = signal(100)
  readonly value = signal<number | null | undefined>(40)
}

async function setup() {
  const fixture = TestBed.createComponent(Host)
  await fixture.whenStable()
  const [bound, fixed, unknown] = (
    fixture.nativeElement as HTMLElement
  ).querySelectorAll('progress')
  if (!bound || !fixed || !unknown) throw new Error('The host did not render')
  return { app: fixture.componentInstance, bound, fixed, fixture, unknown }
}

describe('HnProgress', () => {
  it('is a native progress bar, which a label can name', async () => {
    const { bound, fixed, unknown } = await setup()

    expect(bound.className.split(' ').sort()).toEqual(['hn-progress', 'mine'])
    expect(bound.labels[0]?.textContent).toBe('Uploading')
    expect(bound.position).toBe(0.4)
    expect(fixed.position).toBe(0.75)
    expect(unknown.position).toBe(-1)
  })

  it('follows the value, also when nobody knows it', async () => {
    const { app, bound, fixture } = await setup()

    for (const value of [null, undefined, Number.NaN]) {
      app.value.set(value)
      await fixture.whenStable()
      expect(bound.position).toBe(-1)
    }

    app.value.set(0)
    await fixture.whenStable()
    expect(bound.position).toBe(0)
  })

  it('takes a value outside the limits, such as when the maximum changes first', async () => {
    const { app, bound, fixture } = await setup()

    app.max.set(20)
    await fixture.whenStable()
    expect(bound.position).toBe(1)

    app.value.set(-5)
    await fixture.whenStable()
    expect(bound.position).toBe(0)
  })
})
