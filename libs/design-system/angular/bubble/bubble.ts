import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
  model,
} from '@angular/core'

/** The background of a bubble. */
export type HnBubbleVariant = 'plain' | 'primary' | 'secondary' | 'tertiary'

/**
 * The background of a short message, as wide as its content.
 *
 * @import import { HnBubble, HnBubbleReaction, HnBubbleReactions } from '@hieno/angular/bubble'
 */
@Component({
  selector: '[hnBubble]',
  template: `
    <ng-content />
    <ng-content select="[hnBubbleReactions]" />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/surface.css';
    `,
    `
      @import '@hieno/styles/bubble.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-bubble hn-surface',
    '[attr.data-variant]': 'variant()',
  },
})
export class HnBubble {
  /** The background. The text, links and buttons inside follow it. */
  readonly variant = input<HnBubbleVariant>('tertiary')
}

/**
 * The reactions to a message, at the lower edge of its bubble. Give it an `aria-label`, such as
 * "Reactions".
 */
@Directive({
  selector: '[hnBubbleReactions]',
  host: {
    // It has a surface of its own, on which the colours of the page are back.
    class: 'hn-bubble-reactions hn-surface',
    'data-variant': 'plain',
    role: 'group',
  },
})
export class HnBubbleReactions {}

/** One reaction, which people press to add their own and press again to take it back. */
@Directive({
  selector: 'button[hnBubbleReaction]',
  host: {
    class: 'hn-bubble-reaction',
    type: 'button',
    '[attr.aria-pressed]': 'pressed()',
    '(click)': 'pressed.set(!pressed())',
  },
})
export class HnBubbleReaction {
  /** Whether people reacted in this way. Use `[(pressed)]` to follow it. */
  readonly pressed = model(false)
}
