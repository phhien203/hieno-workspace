import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HOST_TAG_NAME,
  Renderer2,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
} from '@angular/core'
import { BrnButton } from '@spartan-ng/brain/button'

/** The emphasis or meaning of a button. */
export type HnButtonVariant =
  'primary' | 'secondary' | 'supplementary' | 'clear' | 'success' | 'danger'

/** The size of a button. */
export type HnButtonSize = 'medium' | 'small'

/**
 * A native button or link with the Hieno appearance.
 *
 * Add `hnIconStart` or `hnIconEnd` to an element inside it to place that element
 * before or after the label as a decorative icon.
 *
 * @import import { HnButton } from '@hieno/angular/button'
 */
@Component({
  selector: 'button[hnButton], a[hnButton]',
  template: `
    <span class="hn-button-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]"
    /></span>
    <span class="hn-button-label"><ng-content /></span>
    <span class="hn-button-icon" aria-hidden="true"
      ><ng-content select="[hnIconEnd]"
    /></span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/button.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: BrnButton, inputs: ['disabled'] }],
  host: {
    class: 'hn-button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[attr.data-full-width]': 'fullWidth() ? "" : null',
    // Brain also binds this attribute, and would remove the value of the app.
    '[attr.tabindex]': 'isDisabled() ? -1 : tabindex()',
  },
})
export class HnButton {
  protected readonly isDisabled: Signal<boolean> = inject(BrnButton).disabled

  /** The emphasis or meaning. */
  readonly variant = input<HnButtonVariant>('primary')

  /** The size. */
  readonly size = input<HnButtonSize>('medium')

  /** Whether the button fills the width of its container. */
  readonly fullWidth = input(false, { transform: booleanAttribute })

  /** The native `tabindex`. A disabled button always has -1. */
  readonly tabindex = input<number | string>()

  constructor() {
    // A button has a native disabled state, so its `aria-disabled` belongs to the
    // app. A host binding would remove it.
    if (inject(HOST_TAG_NAME) !== 'a') return

    const link = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const renderer = inject(Renderer2)
    effect(() => {
      if (this.isDisabled()) {
        renderer.setAttribute(link, 'aria-disabled', 'true')
      } else {
        renderer.removeAttribute(link, 'aria-disabled')
      }
    })
  }
}
