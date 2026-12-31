import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * Gives the `<select hnNativeSelectControl>` inside it the Hieno appearance. The browser shows
 * the options. Place it in an `hn-field`.
 *
 * @import import { HnNativeSelect, HnNativeSelectControl } from '@hieno/angular/native-select'
 */
@Component({
  selector: 'hn-native-select',
  // A <select> cannot have an icon of its own, so this element draws it.
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
    `
      @import '@hieno/styles/native-select.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-native-select' },
})
export class HnNativeSelect {}

/** The native `<select>` in an `hn-native-select`, for one choice. */
@Directive({
  selector: 'select[hnNativeSelectControl]',
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: { class: 'hn-input' },
})
export class HnNativeSelectControl {}
