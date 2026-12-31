import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** The meaning of a status. */
export type HnStatusLabelVariant =
  'neutral' | 'info' | 'success' | 'alert' | 'error'

/**
 * Shows the status of something in one or two words.
 *
 * Add `hnIconStart` to an element inside it to place that element before the text as a
 * decorative icon.
 *
 * @import import { HnStatusLabel } from '@hieno/angular/status-label'
 */
@Component({
  selector: '[hnStatusLabel]',
  template: `
    <span class="hn-status-label-icon" aria-hidden="true"
      ><ng-content select="[hnIconStart]"
    /></span>
    <span><ng-content /></span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/status-label.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-status-label', '[attr.data-variant]': 'variant()' },
})
export class HnStatusLabel {
  /** The meaning. It changes only the colours, so the text has to say it too. */
  readonly variant = input<HnStatusLabelVariant>('neutral')
}
