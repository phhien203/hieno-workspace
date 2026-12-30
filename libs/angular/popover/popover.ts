import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core'
import { HN_DIALOG_TEXTS, type HnDialogTexts } from '@hieno/angular/dialog'
import { hnTextContext } from '@hieno/angular/shared'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'

let nextId = 0

/**
 * A panel next to the button that opens it, for something small that people do without
 * leaving the page. The button has `[hnPopoverFor]`.
 *
 * @import import { HnPopover, HnPopoverFor } from '@hieno/angular/popover'
 */
@Component({
  selector: 'hn-popover',
  imports: [BrnPopover, BrnPopoverContent],
  // The popover is at the end of the page. Its two ends notice that people tab out of it,
  // and bring them back to the button.
  template: `
    <div
      brnPopover
      align="start"
      sideOffset="8"
      [attachTo]="origin()"
      [autoFocus]="false"
      [role]="null"
      [state]="open() ? 'open' : 'closed'"
      (stateChanged)="open.set($event === 'open')"
    >
      <div
        *brnPopoverContent
        class="hn-dialog hn-popover"
        role="dialog"
        [attr.aria-labelledby]="id + '-heading'"
        [attr.dir]="context.direction()"
        [attr.lang]="context.language()"
        [id]="id"
      >
        <span class="hn-popover-end" tabindex="0" (focus)="leave()"></span>
        <div class="hn-dialog-header">
          <h2
            #title
            class="hn-dialog-heading"
            tabindex="-1"
            [id]="id + '-heading'"
          >
            {{ heading() }}
          </h2>
          <button
            class="hn-dialog-close"
            type="button"
            [attr.aria-label]="allTexts().close"
            (click)="open.set(false)"
          ></button>
        </div>
        <div class="hn-dialog-content">
          <div class="hn-dialog-body"><ng-content /></div>
        </div>
        <span class="hn-popover-end" tabindex="0" (focus)="leave()"></span>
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
    `
      @import '@hieno/styles/popover.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-dialog-host' },
})
export class HnPopover {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly sharedTexts = inject(HN_DIALOG_TEXTS)

  /** @internal */
  readonly id = `hn-popover-${nextId++}`
  /** @internal The button that opens it. */
  readonly origin = signal<HTMLElement | null>(null)
  protected readonly context = hnTextContext(() => this.origin() ?? this.host)

  /** The heading, which is also the name of the popover. */
  readonly heading = input.required<string>()

  /** Whether the popover is open. Use `[(open)]`, because people can close it too. */
  readonly open = model(false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnDialogTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  private readonly title = viewChild<ElementRef<HTMLElement>>('title')

  constructor() {
    // The popover does not have its place yet, so the page would scroll to its end.
    afterRenderEffect(() =>
      this.title()?.nativeElement.focus({ preventScroll: true }),
    )
  }

  protected leave() {
    this.origin()?.focus()
    this.open.set(false)
  }
}

/** The button that opens and closes an `hn-popover`. */
@Directive({
  selector: 'button[hnPopoverFor]',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-controls]': 'popover().open() ? popover().id : null',
    '[attr.aria-expanded]': 'popover().open()',
    '(click)': 'popover().open.set(!popover().open())',
  },
})
export class HnPopoverFor {
  /** The popover, from a template variable such as `#filters`. */
  readonly popover = input.required<HnPopover>({ alias: 'hnPopoverFor' })

  constructor() {
    const button = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    effect(() => this.popover().origin.set(button))
  }
}
