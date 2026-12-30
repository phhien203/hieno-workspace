import { DOCUMENT, Service, inject, signal } from '@angular/core'

const KEY = 'sidebar-collapsed'

/** Whether the sidebar shows only icons. The browser remembers it for every company. */
@Service()
export class SidebarState {
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage
  private readonly collapsed = signal(this.storage?.getItem(KEY) === 'true')

  readonly isCollapsed = this.collapsed.asReadonly()

  toggle() {
    this.collapsed.update((isCollapsed) => !isCollapsed)
    this.storage?.setItem(KEY, String(this.collapsed()))
  }
}
