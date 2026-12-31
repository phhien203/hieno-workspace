import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** A number, or null for everything that is not one. */
function toNumber(value: unknown): number | null {
  const number = value === null || value === '' ? NaN : Number(value)
  return Number.isFinite(number) ? number : null
}

/**
 * A native progress bar, for work that takes a while and can say how much is done.
 *
 * @import import { HnProgress } from '@hieno/angular/progress'
 */
@Component({
  selector: 'progress[hnProgress]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/progress.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The native properties throw an error when the value is not a number.
  host: {
    class: 'hn-progress',
    '[attr.max]': 'max()',
    '[attr.value]': 'value()',
  },
})
export class HnProgress {
  /** How much is done. Without it, the bar moves, because nobody knows how much is left. */
  readonly value = input(null, {
    transform: (value: number | string | null | undefined) => toNumber(value),
  })

  /** The value when everything is done. */
  readonly max = input(100, {
    transform: (max: number | string) => toNumber(max) ?? 100,
  })
}
