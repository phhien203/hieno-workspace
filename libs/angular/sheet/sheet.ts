import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
} from '@angular/core'
import { HnDialog, type HnDialogTexts } from '@hieno/angular/dialog'

/** The side of the window, in the direction of the text. */
export type HnSheetSide = 'start' | 'end'

/**
 * A dialog that is as high as the window, at one of its sides. People cannot use the page
 * until they close it. Put its buttons in an element with `hnDialogActions`.
 *
 * @import import { HnSheet } from '@hieno/angular/sheet'
 */
@Component({
  selector: 'hn-sheet',
  imports: [HnDialog],
  template: `
    <hn-dialog
      panelClass="hn-sheet"
      [aria-describedby]="describedBy()"
      [dismissible]="dismissible()"
      [heading]="heading()"
      [panelSide]="side()"
      [texts]="texts()"
      [(open)]="open"
    >
      <ng-content />
      <ng-content select="[hnDialogActions]" ngProjectAs="[hnDialogActions]" />
    </hn-dialog>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/sheet.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The static attribute of the app would stay on this element, which describes nothing.
  host: { class: 'hn-sheet-host', '[attr.aria-describedby]': 'null' },
})
export class HnSheet {
  /** The heading, which is also the name of the sheet. */
  readonly heading = input.required<string>()

  /** Whether the sheet is open. Use `[(open)]`, because people can close it too. */
  readonly open = model(false)

  /** The side of the window, in the direction of the text. */
  readonly side = input<HnSheetSide>('end')

  /**
   * Whether people can close it with the button in the corner and with Escape. If not, the
   * actions have to close it.
   */
  readonly dismissible = input(true, { transform: booleanAttribute })

  /** The id of a short text in the sheet. Screen readers say it after the heading. */
  readonly describedBy = input<string | null>(null, {
    alias: 'aria-describedby',
  })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnDialogTexts>>({})
}
