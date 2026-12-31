import { Component, signal } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { expect, it } from 'vitest'
import { HnMenu, HnMenuItem } from '../dropdown-menu'
import { HnContextMenuFor } from './index'

@Component({
  imports: [HnContextMenuFor, HnMenu, HnMenuItem],
  template: `
    <div lang="fi" [hnContextMenuFor]="actions" [disabled]="off()">
      <button type="button">A file</button>
    </div>
    <ng-template #actions>
      <div hnMenu aria-label="File">
        <button hnMenuItem type="button" (click)="done.set(true)">Copy</button>
      </div>
    </ng-template>
  `,
})
class Host {
  readonly done = signal(false)
  readonly off = signal(false)
}

it('opens where people ask for it, and gives focus back', async () => {
  const fixture = TestBed.createComponent(Host)
  const host = fixture.nativeElement as HTMLElement
  document.body.append(host)
  await fixture.whenStable()
  const file = host.querySelector('button') as HTMLButtonElement
  const menu = () => document.querySelector<HTMLElement>('[role=menu]')
  const ask = async () => {
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
    })
    file.dispatchEvent(event)
    await fixture.whenStable()
    return event.defaultPrevented
  }
  file.focus()

  expect(await ask()).toBe(true)
  expect(menu()?.ariaLabel).toBe('File')
  expect(menu()?.lang).toBe('fi')
  expect(document.activeElement?.textContent?.trim()).toBe('Copy')

  menu()?.querySelector('button')?.click()
  await fixture.whenStable()
  expect(fixture.componentInstance.done()).toBe(true)
  expect(menu()).toBeNull()
  expect(document.activeElement).toBe(file)

  fixture.componentInstance.off.set(true)
  await fixture.whenStable()
  expect(await ask()).toBe(false)
  expect(menu()).toBeNull()
})
