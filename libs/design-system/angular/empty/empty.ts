import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/**
 * Explains why there is nothing to see, and what people can do about it.
 *
 * @import import { HnEmpty, HnEmptyActions, HnEmptyHeading, HnEmptyIcon } from '@hieno/angular/empty'
 */
@Component({
  selector: '[hnEmpty]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/empty.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-empty', '[attr.data-border]': 'border() ? "" : null' },
})
export class HnEmpty {
  /** Whether a line shows the area that the content will fill. */
  readonly border = input(false, { transform: booleanAttribute })
}

/** A decorative icon above the heading of an `hnEmpty`. */
@Directive({
  selector: '[hnEmptyIcon]',
  host: { class: 'hn-empty-icon', 'aria-hidden': 'true' },
})
export class HnEmptyIcon {}

/** The heading of an `hnEmpty`. Choose the level that fits the page, such as `<h2>`. */
@Directive({
  selector: '[hnEmptyHeading]',
  host: { class: 'hn-empty-heading' },
})
export class HnEmptyHeading {}

/** Holds the buttons or links at the end of an `hnEmpty`. */
@Directive({
  selector: '[hnEmptyActions]',
  host: { class: 'hn-empty-actions' },
})
export class HnEmptyActions {}
