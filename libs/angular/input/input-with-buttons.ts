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
