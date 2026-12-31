import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core'
import { HnToggleSource } from '@hieno/angular/toggle'

/**
 * Toggles that belong together, and remember which of them are pressed. Give it an
 * `aria-label` that says what they are for.
 *
 * @import import { HnToggleGroup, HnToggleGroupItem } from '@hieno/angular/toggle-group'
 */
@Component({
  selector: '[hnToggleGroup]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/toggle-group.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-toggle-group', role: 'group' },
})
export class HnToggleGroup {
  /** The values of the toggles that are pressed. Use `[(value)]` to follow them. */
  readonly value = model<readonly string[]>([])

  /** Whether several toggles can be pressed. Otherwise, a press releases the others. */
  readonly multiple = input(false, { transform: booleanAttribute })

  /** Whether people cannot release the last toggle that is pressed. */
  readonly required = input(false, { transform: booleanAttribute })

  /** Whether people cannot press any of them. */
  readonly disabled = input(false, { transform: booleanAttribute })

  /** @internal */
  press(item: string) {
    const value = this.value()
    if (!value.includes(item)) {
      this.value.set(this.multiple() ? [...value, item] : [item])
    } else if (value.length > 1 || !this.required()) {
      this.value.set(value.filter((other) => other !== item))
    }
  }
}

/** An `hnToggle` in a group. */
@Directive({
  selector: 'button[hnToggle][hnToggleGroupItem]',
  providers: [
    {
      provide: HnToggleSource,
      useExisting: forwardRef(() => HnToggleGroupItem),
    },
  ],
})
export class HnToggleGroupItem implements HnToggleSource {
  private readonly group = inject(HnToggleGroup)

  /** What the `value` of the group holds while this toggle is pressed. */
  readonly item = input.required<string>({ alias: 'hnToggleGroupItem' })

  /** @internal */
  readonly isPressed = computed(() => this.group.value().includes(this.item()))
  /** @internal */
  readonly isDisabled = this.group.disabled

  /** @internal */
  press() {
    this.group.press(this.item())
  }
}
