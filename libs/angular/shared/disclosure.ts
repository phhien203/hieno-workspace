import { Directive, ElementRef, inject, input, model } from '@angular/core'

/**
 * Closes a panel when people are done with it. The element holds the panel and its button,
 * which has `aria-expanded` and `aria-controls`. A panel that covers the page also closes when
 * people go somewhere else; the CSS decides whether it does.
 *
 * @internal
 */
@Directive({
  selector: '[hnDisclosure]',
  host: {
    '(click)': 'onClick($event)',
    '(focusout)': 'onFocusOut($event)',
    '(keydown.escape)': 'onEscape($event)',
    '(document:pointerdown)': 'onPointerDown($event)',
  },
})
export class HnDisclosure {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /** Whether people see the panel. */
  readonly open = model.required<boolean>({ alias: 'hnDisclosure' })

  /** The id of the panel. */
  readonly panelId = input.required<string>({ alias: 'hnDisclosurePanel' })

  protected onClick({ target }: Event) {
    const choice = (target as Element).closest('a, [data-closes]')
    if (choice && this.open() && this.panel()?.contains(choice)) this.close()
  }

  protected onEscape(event: Event) {
    if (!this.open()) return

    // Escape closes only the innermost panel.
    event.stopPropagation()
    this.close()
  }

  protected onFocusOut({ relatedTarget }: FocusEvent) {
    // Without a new target, the window lost focus or people pressed a text.
    if (relatedTarget) this.closeUnlessInside(relatedTarget)
  }

  protected onPointerDown({ target }: Event) {
    this.closeUnlessInside(target)
  }

  private closeUnlessInside(target: EventTarget | null) {
    if (!this.open() || this.host.contains(target as Node | null)) return

    const panel = this.panel()
    if (panel && getComputedStyle(panel).position === 'absolute') {
      this.open.set(false)
    }
  }

  private close() {
    this.open.set(false)
    // Focus would be lost with the panel.
    this.host
      .querySelector<HTMLElement>(`[aria-controls="${this.panelId()}"]`)
      ?.focus()
  }

  private panel() {
    return this.host.querySelector(`[id="${this.panelId()}"]`)
  }
}
