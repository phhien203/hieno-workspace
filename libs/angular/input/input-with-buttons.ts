import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  contentChild,
  inject,
  signal,
} from '@angular/core'
import { HnInput } from './input'

/**
 * What components with buttons inside a text input have in common. They wrap the native
 * input, because it cannot contain other elements.
 *
 * @internal
 */
@Directive({ host: { '(focusout)': 'onFocusOut($event)' } })
export abstract class HnInputWithButtons {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef)
  private readonly inputRef = contentChild.required<
    HnInput,
    ElementRef<HTMLInputElement>
  >(HnInput, { read: ElementRef })
  private readonly disabled = signal(false)

  protected readonly isDisabled = this.disabled.asReadonly()

  constructor() {
    const destroyRef = inject(DestroyRef)
    // The app, Signal Forms and Reactive Forms all disable the native input, each in
    // its own way.
    afterNextRender(() => {
      const input = this.nativeInput()

      // The form shows an error after the input loses focus, but moving to a button is not
      // leaving the field. The host gets the event first, so the form does not see it.
      const host = this.host.nativeElement
      const keep = (event: FocusEvent) => {
        if (host.contains(event.relatedTarget as Node | null)) {
          event.stopPropagation()
        }
      }
      host.addEventListener('blur', keep, { capture: true })

      const update = () => this.disabled.set(input.disabled)
      const observer = new MutationObserver(update)
      observer.observe(input, { attributeFilter: ['disabled'] })
      destroyRef.onDestroy(() => observer.disconnect())
      update()
    })
  }

  protected nativeInput(): HTMLInputElement {
    return this.inputRef().nativeElement
  }

  // Safari does not move focus to a button that people press, so it would look as if they
  // left the field.
  protected focusButton(event: MouseEvent) {
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).focus()
  }

  /** Runs when focus leaves both the input and the buttons. */
  protected onLeave?(): void

  protected onFocusOut({ relatedTarget, target }: FocusEvent) {
    if (this.host.nativeElement.contains(relatedTarget as Node | null)) return

    // The form knows only the input, so leaving a button has to count as leaving it.
    const input = this.nativeInput()
    if (target !== input) input.dispatchEvent(new FocusEvent('blur'))
    this.onLeave?.()
  }
}
