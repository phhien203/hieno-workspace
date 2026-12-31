import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** The background of a section. */
export type HnSectionVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

/**
 * A part of a page with its own background. The background fills the width, and the content
 * has the width of a container.
 *
 * @import import { HnSection } from '@hieno/angular/section'
 */
@Component({
  selector: '[hnSection]',
  template: '<div class="hn-section-content hn-container"><ng-content /></div>',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/surface.css';
    `,
    `
      @import '@hieno/styles/container.css';
    `,
    `
      @import '@hieno/styles/section.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-section hn-surface',
    '[attr.data-variant]': 'variant()',
  },
})
export class HnSection {
  /** The background. The text, links and buttons inside follow it. */
  readonly variant = input<HnSectionVariant>('plain')
}
