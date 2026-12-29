import {
  ChangeDetectionStrategy,
  Component,
  HOST_TAG_NAME,
  ViewEncapsulation,
  booleanAttribute,
  computed,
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
    '[attr.aria-disabled]': 'linkDisabled()',
  },
})
export class HnButton {
  private readonly behaviour = inject(BrnButton)
  private readonly isLink = inject(HOST_TAG_NAME) === 'a'

  /** The emphasis or meaning. */
  readonly variant = input<HnButtonVariant>('primary')

  /** The size. */
  readonly size = input<HnButtonSize>('medium')

  /** Whether the button fills the width of its container. */
  readonly fullWidth = input(false, { transform: booleanAttribute })

  // A link has no native disabled state to announce.
  protected readonly linkDisabled = computed(() =>
    this.isLink && this.behaviour.disabled() ? 'true' : null,
  )
}
