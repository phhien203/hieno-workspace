import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
} from '@angular/core'
import {
  HN_LOADING_SPINNER_TEXTS,
  type HnLoadingSpinnerTexts,
} from './loading-spinner-texts'
import { HnLoadingStatus } from './loading-status'

/** The size of a loading spinner. */
export type HnLoadingSpinnerSize = 'medium' | 'small'

/**
 * Shows that something is loading, for as long as it is on the page.
 *
 * @import import { HnLoadingSpinner } from '@hieno/angular/loading-spinner'
 */
@Component({
  selector: 'hn-loading-spinner',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/loading-spinner.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-loading-spinner',
    'aria-hidden': 'true',
    '[attr.data-size]': 'size()',
  },
})
export class HnLoadingSpinner {
  private readonly sharedTexts = inject(HN_LOADING_SPINNER_TEXTS)

  /** The size. */
  readonly size = input<HnLoadingSpinnerSize>('medium')

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnLoadingSpinnerTexts>>({})

  private readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  constructor() {
    const status = inject(HnLoadingStatus)
    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      status.start(this.allTexts().loading)
      destroyRef.onDestroy(() => status.stop(this.allTexts().finished))
    })
  }
}
