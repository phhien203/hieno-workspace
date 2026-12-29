import { Directive, computed, input } from '@angular/core'

/**
 * A panel on top of the page. It is at the end of the document, so it takes the direction
 * and language of the text around the control that opens it.
 *
 * @internal
 */
@Directive({
  selector: '[hnPopupFor]',
  host: {
    class: 'hn-popup',
    '[attr.dir]': 'direction()',
    '[attr.lang]': 'language()',
    '(mousedown)': 'keepFocus($event)',
  },
})
export class HnPopup {
  /** The control that opens the panel. */
  readonly control = input.required<HTMLElement>({ alias: 'hnPopupFor' })

  protected readonly direction = computed(
    () => getComputedStyle(this.control()).direction || null,
  )
  protected readonly language = computed(
    () => this.control().closest('[lang]')?.getAttribute('lang') ?? null,
  )

  // A press on a text would take focus out of the panel, and Safari does not give focus to
  // a button that people press. Both would look as if people left the field.
  protected keepFocus(event: MouseEvent) {
    const target = event.target as HTMLElement
    if (target.closest('input, select')) return

    event.preventDefault()
    target.closest('button')?.focus()
  }
}
