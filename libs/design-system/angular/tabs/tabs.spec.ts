import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { describe, expect, it } from 'vitest'
import { HnTab, HnTabs, type HnTabsSize } from './index'

@Component({
  imports: [HnTab, HnTabs],
  template: `
    <div [attr.dir]="direction()">
      <hn-tabs aria-label="Services" [size]="size()" [(active)]="active">
        <hn-tab key="day care" label="Daycare">For children</hn-tab>
        <hn-tab key="closed" label="Closed" disabled>Nothing</hn-tab>
        <hn-tab key="school" label="School">For pupils</hn-tab>
        @if (hasMore()) {
          <hn-tab key="more" label="More">For everyone</hn-tab>
        }
      </hn-tabs>
    </div>
  `,
})
class Host {
  readonly active = signal<string | undefined>(undefined)
  readonly direction = signal('ltr')
  readonly hasMore = signal(true)
  readonly size = signal<HnTabsSize>('medium')
}

async function setup(active?: string) {
  const fixture = TestBed.createComponent(Host)
  const app = fixture.componentInstance
  app.active.set(active)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const press = async (key: string) => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    )
    await fixture.whenStable()
    return document.activeElement?.textContent?.trim()
  }
  const tab = (name: string) =>
    [...host.querySelectorAll<HTMLButtonElement>('[role=tab]')].find(
      (button) => button.textContent?.trim() === name,
    ) as HTMLButtonElement
  const visible = () =>
    [...host.querySelectorAll('[role=tabpanel]')].map((panel) =>
      panel.textContent?.trim(),
    )
  return { app, fixture, host, press, tab, visible }
}

describe('HnTabs', () => {
  it('connects every tab with its panel', async () => {
    const { host, tab } = await setup()
    const list = host.querySelector('[role=tablist]')
    const panels = host.querySelectorAll('hn-tab')

    expect(list?.getAttribute('aria-label')).toBe('Services')
    expect(host.querySelector('hn-tabs')?.hasAttribute('aria-label')).toBe(
      false,
    )
    expect(panels).toHaveLength(4)
    expect(tab('Daycare').getAttribute('aria-controls')).toBe(panels[0]?.id)
    expect(panels[0]?.getAttribute('aria-labelledby')).toBe(tab('Daycare').id)
    expect(tab('Daycare').id).not.toContain(' ')
  })

  it('opens the first tab by default, and the one that people press', async () => {
    const { app, fixture, tab, visible } = await setup()
    expect(visible()).toEqual(['For children'])
    expect(tab('Daycare').getAttribute('aria-selected')).toBe('true')
    expect(tab('Daycare').tabIndex).toBe(0)
    expect(tab('School').tabIndex).toBe(-1)

    tab('School').click()
    await fixture.whenStable()
    expect(app.active()).toBe('school')
    expect(visible()).toEqual(['For pupils'])
    expect(tab('Daycare').getAttribute('aria-selected')).toBe('false')
  })

  it('opens the first tab when the app asks for one that people cannot open', async () => {
    const { app, fixture, visible } = await setup('closed')
    expect(visible()).toEqual(['For children'])

    app.active.set('more')
    await fixture.whenStable()
    expect(visible()).toEqual(['For everyone'])
    app.hasMore.set(false)
    await fixture.whenStable()
    expect(visible()).toEqual(['For children'])
  })

  it('moves with the arrow keys, Home and End, and skips disabled tabs', async () => {
    const { press, tab, visible } = await setup()
    tab('Daycare').focus()

    expect(await press('ArrowRight')).toBe('School')
    expect(visible()).toEqual(['For pupils'])
    expect(await press('End')).toBe('More')
    expect(await press('ArrowRight')).toBe('Daycare')
    expect(await press('ArrowLeft')).toBe('More')
    expect(await press('Home')).toBe('Daycare')
    expect(await press('ArrowDown')).toBe('Daycare')
  })

  it('moves the other way from right to left', async () => {
    const { app, fixture, press, tab } = await setup()
    app.direction.set('rtl')
    await fixture.whenStable()
    tab('Daycare').focus()

    expect(await press('ArrowLeft')).toBe('School')
    expect(await press('ArrowRight')).toBe('Daycare')
  })

  it('opens the tab in which the browser finds a text', async () => {
    const { app, host } = await setup()
    const panel = host.querySelectorAll('hn-tab')[2]
    expect(panel?.getAttribute('hidden')).toBe('until-found')
    expect(panel?.hasAttribute('tabindex')).toBe(false)

    panel?.dispatchEvent(new Event('beforematch', { bubbles: true }))
    expect(app.active()).toBe('school')
    // People cannot open this one, so the browser should not either.
    expect(host.querySelectorAll('hn-tab')[1]?.getAttribute('hidden')).toBe('')
  })
})
