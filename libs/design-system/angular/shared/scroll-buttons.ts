import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'
import type { HnScrollable } from './scrollable'

/**
 * The buttons at the edges of a row that does not fit. They are only for a pointer: the
 * keyboard and screen readers go through the controls in the row.
 *
 * @internal
 */
@Component({
  selector: 'hn-scroll-buttons',
  template: `
    @if (area().hasMoreBefore()) {
      <button
        class="hn-scroll-button"
        type="button"
        aria-hidden="true"
        data-side="start"
        tabindex="-1"
        (click)="area().scrollPage(-1)"
      ></button>
    }
    @if (area().hasMoreAfter()) {
      <button
        class="hn-scroll-button"
        type="button"
        aria-hidden="true"
        data-side="end"
        tabindex="-1"
        (click)="area().scrollPage(1)"
      ></button>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/scroll-button.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HnScrollButtons {
  /** The row. */
  readonly area = input.required<HnScrollable>()
}
