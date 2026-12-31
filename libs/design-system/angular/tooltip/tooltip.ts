import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core'
import { hnTextContext } from '@hieno/angular/shared'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'
import { HN_TOOLTIP_TEXTS } from './tooltip-texts'

/**
 * A button with a question mark that shows a short explanation. The content is text only.
 *
 * @import import { HnTooltip } from '@hieno/angular/tooltip'
 */
@Component({
  selector: 'hn-tooltip',
  imports: [BrnPopover, BrnPopoverContent],
  // The popup is at the end of the page, where screen readers would not find it. The live
  // region next to the button has the same text for them.
  // A <div> next to the button would end a <p> around the tooltip in the HTML of a server.
  template: `
    <button
      #button
      class="hn-tooltip-button"
      type="button"
      [attr.aria-expanded]="popover.stateComputed() === 'open'"
      [attr.aria-label]="label() ?? sharedTexts().open"
      (mousedown)="focusButton($event)"
      (click)="toggle()"
      (blur)="popover.close()"
    ></button>
    <span class="hn-tooltip-status" role="status">{{ said() }}</span>
    <span
      #popover="brnPopover"
      brnPopover
      align="center"
      sideOffset="8"
      [autoFocus]="false"
      [role]="null"
    >
      <div
        #popup
        *brnPopoverContent
        class="hn-tooltip-popup"
        aria-hidden="true"
        [attr.dir]="context.direction()"
        [attr.lang]="context.language()"
        (mousedown)="$event.preventDefault()"
      >
        <ng-content />
      </div>
    </span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/tooltip.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-tooltip' },
})
export class HnTooltip {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly sharedTexts = inject(HN_TOOLTIP_TEXTS)
  private readonly button =
    viewChild.required<ElementRef<HTMLButtonElement>>('button')
  private readonly popover = viewChild.required(BrnPopover)
  private readonly popup = viewChild<ElementRef<HTMLElement>>('popup')

  /** The name of the button, such as "About the reference number". */
  readonly label = input<string>()

  protected readonly context = hnTextContext(() => this.host)
  private readonly text = signal('')
  protected readonly said = computed(() => (this.popup() ? this.text() : ''))

  constructor() {
    afterRenderEffect(() => {
      this.text.set(this.popup()?.nativeElement.textContent?.trim() ?? '')
    })
  }

  protected toggle() {
    const popover = this.popover()
    popover.setOrigin(this.button().nativeElement)
    popover.toggle()
  }

  // Safari does not move focus to a button that people press, and then it cannot lose it.
  protected focusButton(event: MouseEvent) {
    event.preventDefault()
    this.button().nativeElement.focus()
  }
}
