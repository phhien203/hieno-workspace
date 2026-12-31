import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  contentChild,
  input,
} from '@angular/core'

/** The side of a conversation. People see their own messages at the end. */
export type HnMessageSide = 'start' | 'end'

let nextId = 0

/** Who wrote a message, and when. It names the message for screen readers. */
@Directive({
  selector: '[hnMessageHeader]',
  host: {
    class: 'hn-message-header',
    '[id]': 'id()',
    '[class.hn-visually-hidden]': 'visuallyHidden()',
  },
})
export class HnMessageHeader {
  /** The native `id`. The message is named after it. */
  readonly id = input(`hn-message-header-${nextId++}`)

  /** Whether only screen readers get it, because people see in another way who wrote this. */
  readonly visuallyHidden = input(false, { transform: booleanAttribute })
}

/**
 * One message in a conversation: who wrote it, what they wrote, and what people can do with it.
 *
 * @import import { HnMessage, HnMessageAvatar, HnMessageFooter, HnMessageGroup, HnMessageHeader } from '@hieno/angular/message'
 */
@Component({
  selector: 'hn-message',
  template: `
    <ng-content select="[hnMessageAvatar]" />
    <div class="hn-message-content">
      <ng-content select="[hnMessageHeader]" />
      <ng-content />
      <ng-content select="[hnMessageFooter]" />
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/visually-hidden.css';
    `,
    `
      @import '@hieno/styles/message.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-message',
    role: 'article',
    '[attr.aria-labelledby]': 'header()?.id()',
    '[attr.data-side]': 'side()',
  },
})
export class HnMessage {
  protected readonly header = contentChild(HnMessageHeader)

  /** The side that the message is on. */
  readonly side = input<HnMessageSide>('start')
}

/** The avatar of the person. Screen readers skip it, because the header has the name. */
@Directive({
  selector: '[hnMessageAvatar]',
  host: { class: 'hn-message-avatar', 'aria-hidden': 'true' },
})
export class HnMessageAvatar {}

/** What is below a message, such as "Read" or buttons. */
@Directive({
  selector: '[hnMessageFooter]',
  host: { class: 'hn-message-footer' },
})
export class HnMessageFooter {}

/**
 * Messages of one person after each other, with less space between them. Messages without an
 * avatar keep the space for it.
 */
@Directive({
  selector: '[hnMessageGroup]',
  host: { class: 'hn-message-group' },
})
export class HnMessageGroup {}
