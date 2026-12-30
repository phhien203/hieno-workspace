import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnToggle } from '../toggle'
import { HnToggleGroup, HnToggleGroupItem } from './index'

@Component({
  imports: [HnToggle, HnToggleGroup, HnToggleGroupItem],
  template: `
    <div
      hnToggleGroup
      aria-label="View"
      [disabled]="off()"
      [multiple]="multiple()"
      [required]="required()"
      [(value)]="value"
    >
      <button hnToggle hnToggleGroupItem="list" type="button">List</button>
      <button hnToggle hnToggleGroupItem="map" type="button">Map</button>
    </div>
  `,
})
class Host {
  readonly value = signal<readonly string[]>(['list'])
  readonly multiple = signal(false)
  readonly off = signal(false)
  readonly required = signal(false)
}

async function setup(change: (app: Host) => void = () => undefined) {
  const fixture = TestBed.createComponent(Host)
  change(fixture.componentInstance)
  await fixture.whenStable()
  const host = fixture.nativeElement as HTMLElement
  const [list, map] = host.querySelectorAll('button')
  if (!list || !map) throw new Error('The host did not render')
  return {
    app: fixture.componentInstance,
    group: host.querySelector('[role=group]') as HTMLElement,
    list,
    map,
    press: async (button: HTMLButtonElement) => {
      button.click()
      await fixture.whenStable()
      return [list, map].map((toggle) => toggle.ariaPressed === 'true')
    },
  }
}

describe('HnToggleGroup', () => {
  it('is a group with a name, and shows the value of the app', async () => {
    const { group, list, map } = await setup()
    expect(group.getAttribute('aria-label')).toBe('View')
    expect(list.getAttribute('aria-pressed')).toBe('true')
    expect(map.getAttribute('aria-pressed')).toBe('false')
  })

  it('keeps at most one toggle pressed', async () => {
    const { app, map, press } = await setup()
    expect(await press(map)).toEqual([false, true])
    expect(app.value()).toEqual(['map'])
    expect(await press(map)).toEqual([false, false])
    expect(app.value()).toEqual([])
  })

  it('can keep several toggles pressed', async () => {
    const { app, list, map, press } = await setup((app) =>
      app.multiple.set(true),
    )
    expect(await press(map)).toEqual([true, true])
    expect(app.value()).toEqual(['list', 'map'])
    expect(await press(list)).toEqual([false, true])
  })

  it('does not release the last toggle when a choice is required', async () => {
    const { app, list, map, press } = await setup((app) =>
      app.required.set(true),
    )
    expect(await press(list)).toEqual([true, false])
    expect(await press(map)).toEqual([false, true])
    expect(app.value()).toEqual(['map'])
  })

  it('disables every toggle', async () => {
    const { list, map } = await setup((app) => app.off.set(true))
    expect([list.disabled, map.disabled]).toEqual([true, true])
  })
})
