import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/** The size of a heading. */
export type HnHeadingSize = 'xl' | 'l' | 'm' | 's' | 'xs'

/** The size of a text. */
export type HnTextSize = 'small' | 'medium' | 'large'

/**
 * A heading. The element gives the level, and the size follows it.
 *
 * @import import { HnHeading } from '@hieno/angular/typography'
 */
@Component({
  selector: '[hnHeading]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/typography.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-heading', '[attr.data-size]': 'size()' },
})
export class HnHeading {
  /** The size. Without it, `<h1>` is `xl`, `<h2>` is `l`, and so on until `<h5>`. */
  readonly size = input<HnHeadingSize>()
}

/**
 * A text outside a component.
 *
 * @import import { HnText } from '@hieno/angular/typography'
 */
@Component({
  selector: '[hnText]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/typography.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-text',
    '[attr.data-size]': 'size()',
    '[attr.data-muted]': 'muted() ? "" : null',
  },
})
export class HnText {
  /** The size. Use `large` for an introduction, and `small` for a caption. */
  readonly size = input<HnTextSize>('medium')

  /** Whether the text is less important than the text around it. */
  readonly muted = input(false, { transform: booleanAttribute })
}

/**
 * Holds a longer text, such as an article, and gives the native elements inside it their
 * appearance. Elements with a class keep their own.
 *
 * @import import { HnProse } from '@hieno/angular/typography'
 */
@Component({
  selector: '[hnProse]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/typography.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-prose' },
})
export class HnProse {}
