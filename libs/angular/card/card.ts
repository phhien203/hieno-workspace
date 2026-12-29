import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/** The background of a card. */
export type HnCardVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

/**
 * Holds content about one subject, on the element of your choice.
 *
 * @import import { HnCard, HnCardActions, HnCardHeading } from '@hieno/angular/card'
 */
@Component({
  selector: '[hnCard]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/surface.css';
    `,
    `
      @import '@hieno/styles/card.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-card hn-surface',
    '[attr.data-variant]': 'variant()',
    '[attr.data-border]': 'border() ? "" : null',
    '[attr.data-raised]': 'raised() ? "" : null',
  },
})
export class HnCard {
  /** The background. The text, links and buttons inside follow it. */
  readonly variant = input<HnCardVariant>('plain')

  /** Whether the card has a visible edge. */
  readonly border = input(false, { transform: booleanAttribute })

  /** Whether the card has a shadow. */
  readonly raised = input(false, { transform: booleanAttribute })
}

/** The heading of a card. Choose the level that fits the page, such as `<h3>`. */
@Directive({ selector: '[hnCardHeading]', host: { class: 'hn-card-heading' } })
export class HnCardHeading {}

/** Holds the buttons or links at the end of a card. */
@Directive({ selector: '[hnCardActions]', host: { class: 'hn-card-actions' } })
export class HnCardActions {}
