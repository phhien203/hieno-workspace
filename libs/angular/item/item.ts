import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/**
 * One thing in a list, such as a loan or a file, in a row with an image and buttons. On an
 * `<a>`, all of it is a link.
 *
 * @import import { HnItem, HnItemActions, HnItemGroup, HnItemHeading, HnItemMedia, HnItemText } from '@hieno/angular/item'
 */
@Component({
  selector: '[hnItem]',
  template: `
    <ng-content select="[hnItemMedia]" />
    <div class="hn-item-content"><ng-content /></div>
    <ng-content select="[hnItemActions]" />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/item.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-item', '[attr.data-border]': 'border() ? "" : null' },
})
export class HnItem {
  /** Whether the item has a visible edge. In an `hnItemGroup`, lines separate the items. */
  readonly border = input(false, { transform: booleanAttribute })
}

/** A list of items, with a line between them. */
@Directive({
  selector: 'ul[hnItemGroup], ol[hnItemGroup]',
  // Safari does not say that a list without markers is a list, unless it has the role.
  host: { class: 'hn-item-group', role: 'list' },
})
export class HnItemGroup {}

/** An icon, avatar or image at the start of an item. */
@Directive({ selector: '[hnItemMedia]', host: { class: 'hn-item-media' } })
export class HnItemMedia {}

/** The name of an item, on a heading or another element. */
@Directive({ selector: '[hnItemHeading]', host: { class: 'hn-item-heading' } })
export class HnItemHeading {}

/** Less important text of an item. */
@Directive({ selector: '[hnItemText]', host: { class: 'hn-item-text' } })
export class HnItemText {}

/** Holds the buttons or links at the end of an item. */
@Directive({ selector: '[hnItemActions]', host: { class: 'hn-item-actions' } })
export class HnItemActions {}
