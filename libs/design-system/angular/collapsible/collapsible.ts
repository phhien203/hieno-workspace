import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
  model,
} from '@angular/core'

let nextId = 0

/**
 * Content that people show and hide with a button of the app. The button has
 * `[hnCollapsibleFor]`, and can be anywhere.
 *
 * @import import { HnCollapsible, HnCollapsibleFor } from '@hieno/angular/collapsible'
 */
@Component({
  selector: '[hnCollapsible]',
  exportAs: 'hnCollapsible',
  template: '<ng-content />',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/collapsible.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-collapsible',
    '[id]': 'id()',
    '[attr.hidden]': 'open() ? null : "until-found"',
    '(beforematch)': 'open.set(true)',
  },
})
export class HnCollapsible {
  /** The id of the content. Without it, the content gets one of its own. */
  readonly id = input(`hn-collapsible-${nextId++}`)

  /** Whether people see the content. Use `[(open)]` to follow it. */
  readonly open = model(false)
}

/** The button that shows and hides an `hnCollapsible`. */
@Directive({
  selector: 'button[hnCollapsibleFor]',
  host: {
    '[attr.aria-controls]': 'content().id()',
    '[attr.aria-expanded]': 'content().open()',
    '(click)': 'content().open.set(!content().open())',
  },
})
export class HnCollapsibleFor {
  /** The content, from a template variable such as `#more="hnCollapsible"`. */
  readonly content = input.required<HnCollapsible>({
    alias: 'hnCollapsibleFor',
  })
}
