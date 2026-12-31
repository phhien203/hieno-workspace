import {
  ChangeDetectionStrategy,
  Component,
  type Signal,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core'

/**
 * Decides whether a toggle is pressed, instead of the toggle itself. A group does this.
 *
 * @internal
 */
export abstract class HnToggleSource {
  abstract readonly isPressed: Signal<boolean>
  abstract readonly isDisabled: Signal<boolean>
  abstract press(): void
}

/**
 * A button that stays pressed until people press it again. Add `hnIconStart` to an element
 * inside it to show that element as a decorative icon.
 *
 * @import import { HnToggle } from '@hieno/angular/toggle'
 */
@Component({
  selector: 'button[hnToggle]',
  template: `
    <span class="hn-toggle-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]" /></span
    ><ng-content />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/toggle.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-toggle',
    '[attr.aria-pressed]': 'isPressed()',
    '[disabled]': 'isDisabled()',
    '(click)': 'press()',
  },
})
export class HnToggle {
  private readonly source = inject(HnToggleSource, {
    optional: true,
    self: true,
  })

  /** Whether it is pressed. Use `[(pressed)]` to follow it. In a group, use its `value`. */
  readonly pressed = model(false)

  /** Whether people cannot press it. */
  readonly disabled = input(false, { transform: booleanAttribute })

  protected readonly isPressed = computed(
    () => this.source?.isPressed() ?? this.pressed(),
  )
  protected readonly isDisabled = computed(
    () => this.disabled() || (this.source?.isDisabled() ?? false),
  )

  protected press() {
    if (this.source) this.source.press()
    else this.pressed.set(!this.pressed())
  }
}
