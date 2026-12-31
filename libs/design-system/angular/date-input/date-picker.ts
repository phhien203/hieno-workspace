import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  contentChild,
  inject,
  input,
  viewChild,
} from '@angular/core'
import { HnPopup } from '@hieno/angular/field'
import { HnInputWithButtons } from '@hieno/angular/input'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'
import { HnCalendar } from './calendar'
import { HnDateInput } from './date-input'
import {
  HN_DATE_PICKER_TEXTS,
  type HnDatePickerTexts,
} from './date-picker-texts'
import { injectDateSettings } from './date-settings'

/**
 * Adds a button that opens a calendar to the `<input hnDateInput>` inside it.
 *
 * @import import { HnDatePicker } from '@hieno/angular/date-input'
 */
@Component({
  selector: 'hn-date-picker',
  imports: [BrnPopover, BrnPopoverContent, HnCalendar, HnPopup],
  template: `
    <ng-content />
    <button
      #button
      class="hn-input-button"
      type="button"
      aria-haspopup="dialog"
      data-icon="calendar"
      data-position="end"
      [attr.aria-expanded]="popover.stateComputed() === 'open'"
      [attr.aria-label]="allTexts().open"
      [disabled]="isDisabled()"
      (mousedown)="focusButton($event)"
      (click)="toggle()"
    ></button>
    <div
      #popover="brnPopover"
      brnPopover
      align="end"
      [autoFocus]="false"
      [role]="null"
    >
      <div
        #popup
        *brnPopoverContent
        [hnPopupFor]="host"
        (focusout)="onFocusOut($event)"
      >
        <hn-calendar
          [isDateDisabled]="isDateDisabled()"
          [max]="max()"
          [min]="min()"
          [settings]="settings()"
          [texts]="allTexts()"
          [value]="dateInput().value()"
          (chosen)="choose($event)"
          (closed)="close()"
        />
      </div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input-button.css';
    `,
    `
      @import '@hieno/styles/option-list.css';
    `,
    `
      @import '@hieno/styles/date-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-date-picker' },
})
export class HnDatePicker extends HnInputWithButtons {
  private readonly sharedTexts = inject(HN_DATE_PICKER_TEXTS)
  protected readonly settings = injectDateSettings()
  protected readonly dateInput = contentChild.required(HnDateInput)
  private readonly button =
    viewChild.required<ElementRef<HTMLButtonElement>>('button')
  private readonly popover = viewChild.required(BrnPopover)
  private readonly popup = viewChild<ElementRef<HTMLElement>>('popup')

  /**
   * The first date that people can choose in the calendar, such as `2026-12-31`. They can
   * still type an earlier one, so the form needs a rule too.
   */
  readonly min = input('')

  /** The last date that people can choose in the calendar. The form needs a rule too. */
  readonly max = input('')

  /** Whether people cannot choose a date in the calendar. The form needs a rule too. */
  readonly isDateDisabled = input<(date: string) => boolean>(() => false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnDatePickerTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  protected toggle() {
    const popover = this.popover()
    popover.setOrigin(this.host)
    popover.toggle()
  }

  protected choose(date: string) {
    this.dateInput().choose(date)
    this.close()
  }

  protected close() {
    // First, so that it does not look as if people left the field.
    this.button().nativeElement.focus()
    this.popover().close()
  }

  // The calendar is at the end of the page, not inside this component.
  protected override holds(node: Node | null): boolean {
    return (
      super.holds(node) || Boolean(this.popup()?.nativeElement.contains(node))
    )
  }
}
