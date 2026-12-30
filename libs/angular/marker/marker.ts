import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  input,
} from '@angular/core'

/**
 * A short text between the messages of a conversation, such as a date or "Ada joined".
 *
 * @import import { HnMarker, HnMarkerIcon } from '@hieno/angular/marker'
 */
@Component({
  selector: '[hnMarker]',
  template: `
    <ng-content select="[hnMarkerIcon]" />
    <span class="hn-marker-text"><ng-content /></span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/marker.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-marker', '[attr.data-line]': 'line() ? "" : null' },
})
export class HnMarker {
  /** Whether lines at both sides separate what is above from what is below. */
  readonly line = input(false, { transform: booleanAttribute })
}

/** A decorative icon before the text of a marker. */
@Directive({
  selector: '[hnMarkerIcon]',
  host: { class: 'hn-marker-icon', 'aria-hidden': 'true' },
})
export class HnMarkerIcon {}
