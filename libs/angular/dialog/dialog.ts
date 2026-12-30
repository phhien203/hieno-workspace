import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from '@angular/core'
import { HnScrollable, hnTextContext } from '@hieno/angular/shared'
import {
  BrnDialog,
  BrnDialogContent,
  BrnDialogOverlay,
} from '@spartan-ng/brain/dialog'
import { HN_DIALOG_TEXTS, type HnDialogTexts } from './dialog-texts'

/** Whether a dialog is about something dangerous, such as deleting. */
export type HnDialogVariant = 'primary' | 'danger'

let nextId = 0

/**
 * Asks for an answer on top of the page. People cannot use the page until they close it.
 *
 * @import import { HnDialog, HnDialogActions } from '@hieno/angular/dialog'
 */
@Component({
  selector: 'hn-dialog',
  imports: [BrnDialog, BrnDialogContent, BrnDialogOverlay, HnScrollable],
  template: `
    <div
      brnDialog
      [aria-describedby]="describedBy()"
      [aria-labelledby]="id"
      [autoFocus]="initialFocus() ?? '#' + id"
      [closeOnOutsidePointerEvents]="closesOutside() && dismissible()"
      [disableClose]="!dismissible()"
      [state]="open() ? 'open' : 'closed'"
      (stateChanged)="open.set($event === 'open')"
    >
      <div brnDialogOverlay class="hn-dialog-backdrop"></div>
      <div
        *brnDialogContent
        class="hn-dialog"
        [class]="panelClass()"
        [attr.data-side]="panelSide()"
        [attr.data-variant]="variant()"
        [attr.dir]="context.direction()"
        [attr.lang]="context.language()"
      >
        <ng-content select="[hnDialogHandle]" />
        <div class="hn-dialog-header">
          <h2 class="hn-dialog-heading" tabindex="-1" [id]="id">
            {{ heading() }}
          </h2>
          @if (dismissible()) {
            <button
              class="hn-dialog-close"
              type="button"
              [attr.aria-label]="allTexts().close"
              (click)="open.set(false)"
            ></button>
          }
        </div>
        <div class="hn-dialog-content" hnScrollable>
          <div class="hn-dialog-body"><ng-content /></div>
        </div>
        <ng-content select="[hnDialogActions]" />
      </div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/dialog.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The static attribute of the app would stay on this element, which describes nothing.
  host: { class: 'hn-dialog-host', '[attr.aria-describedby]': 'null' },
})
export class HnDialog {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly sharedTexts = inject(HN_DIALOG_TEXTS)
  protected readonly id = `hn-dialog-${nextId++}`
  protected readonly context = hnTextContext(() => this.host)

  /** The heading, which is also the name of the dialog. */
  readonly heading = input.required<string>()

  /** Whether the dialog is open. Use `[(open)]`, because people can close it too. */
  readonly open = model(false)

  /** Whether it is about something dangerous. */
  readonly variant = input<HnDialogVariant>('primary')

  /**
   * Whether people can close it with the button in the corner and with Escape. If not, the
   * actions have to close it.
   */
  readonly dismissible = input(true, { transform: booleanAttribute })

  /** The id of a short text in the dialog. Screen readers say it after the heading. */
  readonly describedBy = input<string | null>(null, {
    alias: 'aria-describedby',
  })

  /** A CSS selector for the element that gets focus instead of the heading, such as `input`. */
  readonly initialFocus = input<string>()

  /** @internal A sheet and a drawer are dialogs in another place. */
  readonly panelClass = input('')
  /** @internal */
  readonly panelSide = input<'start' | 'end'>()
  /** @internal */
  readonly closesOutside = input(false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnDialogTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
}

/** Holds the buttons at the end of a dialog. */
@Directive({
  selector: '[hnDialogActions]',
  host: { class: 'hn-dialog-actions' },
})
export class HnDialogActions {}
