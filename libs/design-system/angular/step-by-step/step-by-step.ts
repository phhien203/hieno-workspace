import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core'

/**
 * Explains a process, one step after the other. On an `<ol>` the steps have numbers, on a
 * `<ul>` they do not. Every `<li>` is a step.
 *
 * @import import { HnStepByStep, HnStepByStepHeading } from '@hieno/angular/step-by-step'
 */
@Component({
  selector: 'ol[hnStepByStep], ul[hnStepByStep]',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/step-by-step.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Safari does not treat a list without marks as a list.
  host: { class: 'hn-step-by-step', role: 'list' },
})
export class HnStepByStep {}

/** The heading of a step. Choose the level that fits the page, such as `<h3>`. */
@Directive({
  selector: '[hnStepByStepHeading]',
  host: { class: 'hn-step-by-step-heading' },
})
export class HnStepByStepHeading {}
