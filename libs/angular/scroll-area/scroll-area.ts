import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core'
import { HnScrollable } from '@hieno/angular/shared'

/**
 * An area with a limited height that scrolls when its content does not fit. People can then
 * reach and scroll it with the keyboard.
 *
 * @import import { HnScrollArea } from '@hieno/angular/scroll-area'
 */
@Component({
  selector: 'hn-scroll-area',
  // One element holds the content, so that a change of its size is noticed.
  template: '<div class="hn-scroll-area-content"><ng-content /></div>',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/scroll-area.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [HnScrollable],
  host: {
    class: 'hn-scroll-area',
    '[attr.role]': 'area.isScrollable() ? "region" : null',
    '[attr.aria-label]': 'area.isScrollable() ? label() : null',
  },
})
export class HnScrollArea {
  protected readonly area = inject(HnScrollable)

  /** What the area contains, such as "Terms". Screen readers say it while the area scrolls. */
  readonly label = input.required<string>({ alias: 'aria-label' })
}
