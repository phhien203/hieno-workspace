import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * A native checkbox that works and looks like a switch. Place it in an `hn-field`, after
 * its label.
 *
 * @import import { HnSwitch } from '@hieno/angular/switch'
 */
@Component({
  selector: 'input[type=checkbox][hnSwitch]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/switch.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: {
    class: 'hn-switch',
    role: 'switch',
    '[attr.data-inline]': 'inline() ? "" : null',
  },
})
export class HnSwitch {
  /** Whether the switch is on the same line as its label, at the end of the field. */
  readonly inline = input(false, { transform: booleanAttribute })
}
