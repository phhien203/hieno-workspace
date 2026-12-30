import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'
import { HnLinkBase, HnLinkHint } from '@hieno/angular/link'

/** The size of the heading and the space of a linkbox. */
export type HnLinkboxSize = 'small' | 'medium' | 'large'

/**
 * A box that people can press as a whole to follow the one link inside it.
 *
 * @import import { HnLinkbox, HnLinkboxHeading, HnLinkboxLink } from '@hieno/angular/linkbox'
 */
@Component({
  selector: '[hnLinkbox]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/linkbox.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-linkbox',
    '[attr.data-size]': 'size()',
    '[attr.data-border]': 'border() ? "" : null',
    '[attr.data-transparent]': 'transparent() ? "" : null',
  },
})
export class HnLinkbox {
  /** The size of the heading and the space around the content. */
  readonly size = input<HnLinkboxSize>('medium')

  /** Whether the box has a visible edge. */
  readonly border = input(false, { transform: booleanAttribute })

  /** Whether the box has no background, and no space at the sides. */
  readonly transparent = input(false, { transform: booleanAttribute })
}

/** The heading of a linkbox. Choose the level that fits the page, such as `<h3>`. */
@Directive({
  selector: '[hnLinkboxHeading]',
  host: { class: 'hn-linkbox-heading' },
})
export class HnLinkboxHeading {}

/** The link of a linkbox, inside its heading. It covers the whole box. */
@Component({
  selector: 'a[hnLinkboxLink]',
  imports: [HnLinkHint],
  template: `<ng-content /><hn-link-hint
      [texts]="[newTabText(), externalText()]"
    />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-linkbox-link' },
})
export class HnLinkboxLink extends HnLinkBase {}
