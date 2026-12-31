import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  input,
} from '@angular/core'

/** How far the file of an attachment is. */
export type HnAttachmentState = 'done' | 'uploading' | 'error'

/** Whether the image is next to the name or above it. */
export type HnAttachmentLayout = 'horizontal' | 'vertical'

/**
 * A file that belongs to a message, with its name and what people can do with it.
 *
 * @import import { HnAttachment, HnAttachmentActions, HnAttachmentGroup, HnAttachmentMedia, HnAttachmentName, HnAttachmentText } from '@hieno/angular/attachment'
 */
@Component({
  selector: '[hnAttachment]',
  template: `
    <ng-content select="[hnAttachmentMedia]"
      ><span class="hn-attachment-icon" aria-hidden="true"></span
    ></ng-content>
    <div class="hn-attachment-content"><ng-content /></div>
    <ng-content select="[hnAttachmentActions]" />
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/attachment.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-attachment',
    '[attr.data-layout]': 'layout()',
    '[attr.data-state]': 'state()',
  },
})
export class HnAttachment {
  /** How far the file is. Say it in the text too, because this changes only the appearance. */
  readonly state = input<HnAttachmentState>('done')

  /** Whether the image is next to the name or above it. */
  readonly layout = input<HnAttachmentLayout>('horizontal')
}

/** An image or an icon in the place of the built-in icon. */
@Directive({
  selector: '[hnAttachmentMedia]',
  host: { class: 'hn-attachment-media' },
})
export class HnAttachmentMedia {}

/** The name of the file. On an `<a>` or `<button>`, people can press the whole attachment. */
@Directive({
  selector: '[hnAttachmentName]',
  host: { class: 'hn-attachment-name' },
})
export class HnAttachmentName {}

/** Less important text, such as the size of the file, or what went wrong. */
@Directive({
  selector: '[hnAttachmentText]',
  host: { class: 'hn-attachment-text' },
})
export class HnAttachmentText {}

/** Holds the buttons of an attachment, such as one that removes it. */
@Directive({
  selector: '[hnAttachmentActions]',
  host: { class: 'hn-attachment-actions' },
})
export class HnAttachmentActions {}

/** A list of attachments next to each other. */
@Directive({
  selector: 'ul[hnAttachmentGroup]',
  // Safari does not say that a list without markers is a list, unless it has the role.
  host: { class: 'hn-attachment-group', role: 'list' },
})
export class HnAttachmentGroup {}
