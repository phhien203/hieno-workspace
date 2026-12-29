import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  forwardRef,
  model,
} from '@angular/core'
import type { FormValueControl } from '@angular/forms/signals'
import { HnPopup, HnTouchedOrSubmitted } from '@hieno/angular/field'
import {
  BrnCombobox,
  BrnComboboxAnchor,
  BrnComboboxContent,
  BrnComboboxGroup,
  BrnComboboxInput,
  BrnComboboxItem,
  BrnComboboxLabel,
  BrnComboboxList,
  BrnComboboxPopoverTrigger,
  BrnComboboxTrigger,
} from '@spartan-ng/brain/combobox'
import {
  BrnFieldControl,
  BrnFieldControlDescribedBy,
  BrnLabelable,
} from '@spartan-ng/brain/field'
import { ErrorStateMatcher } from '@spartan-ng/brain/forms'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'
import {
  BrnSelect,
  BrnSelectGroup,
  BrnSelectItem,
  BrnSelectLabel,
  BrnSelectList,
  BrnSelectTrigger,
} from '@spartan-ng/brain/select'
import { HnSelectBase, type HnSelectOption } from './select-base'

/**
 * Lets people choose one option from a list. Place it in an `hn-field`.
 *
 * @import import { HnSelect } from '@hieno/angular/select'
 */
@Component({
  selector: 'hn-select',
  // The selectors of Brain for one and for several choices match the same element.
  imports: [
    BrnCombobox,
    BrnComboboxAnchor,
    BrnComboboxContent,
    BrnComboboxGroup,
    BrnComboboxInput,
    BrnComboboxItem,
    BrnComboboxLabel,
    BrnComboboxList,
    BrnComboboxPopoverTrigger,
    BrnComboboxTrigger,
    BrnFieldControlDescribedBy,
    BrnPopover,
    BrnPopoverContent,
    HnPopup,
    BrnSelect,
    BrnSelectGroup,
    BrnSelectItem,
    BrnSelectLabel,
    BrnSelectList,
    BrnSelectTrigger,
  ],
  template: `
    @if (readonly()) {
      <button
        #trigger
        class="hn-select-trigger"
        type="button"
        role="combobox"
        aria-expanded="false"
        aria-haspopup="listbox"
        aria-readonly="true"
        brnFieldControlDescribedBy
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-required]="required() ? 'true' : null"
        [disabled]="disabled()"
        [id]="id()"
      >
        <span
          class="hn-select-value"
          [attr.data-placeholder]="text() ? null : ''"
          >{{ text() || placeholder() }}</span
        >
      </button>
    } @else if (filterable()) {
      <div
        #list="brnCombobox"
        brnCombobox
        brnPopover
        align="start"
        autoHighlight
        [disabled]="disabled()"
        [itemToString]="labelOf"
        [isSingleValuePresent]="isOption"
        [role]="null"
        [value]="chosen()"
        (closed)="onClosed()"
        (valueChange)="choose($event)"
      >
        <button
          #trigger
          class="hn-select-trigger"
          brnComboboxAnchor
          brnComboboxPopoverTrigger
          brnComboboxTrigger
          brnFieldControlDescribedBy
          [attr.aria-label]="ariaLabel()"
          [attr.aria-required]="required() ? 'true' : null"
          [forceInvalid]="isInvalid()"
          [id]="id()"
        >
          <span
            class="hn-select-value"
            [attr.data-placeholder]="text() ? null : ''"
            >{{ text() || placeholder() }}</span
          >
        </button>
        <div
          #popup
          *brnPopoverContent
          [hnPopupFor]="host"
          brnComboboxContent
          role="dialog"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-labelledby]="labelId()"
          [style.--hn-popup-min-width.px]="list.searchInputWrapperWidth()"
          (focusout)="onFocusOut($event)"
        >
          <input
            class="hn-input hn-select-filter"
            brnComboboxInput
            [attr.aria-label]="allTexts().filter"
          />
          <p
            class="hn-select-results"
            role="status"
            [attr.data-empty]="list.visibleItems() ? null : ''"
          >
            {{ list.search() ? allTexts().results(count(list.items())) : '' }}
          </p>
          <div
            class="hn-option-list"
            brnComboboxList
            [aria-label]="ariaLabel()"
            [attr.aria-labelledby]="labelId()"
          >
            @for (group of groups(); track $index) {
              @if (group.label) {
                <div class="hn-option-group" brnComboboxGroup>
                  <div class="hn-option-group-label" brnComboboxLabel>
                    {{ group.label }}
                  </div>
                  @for (option of group.options; track option.value) {
                    <div
                      class="hn-option"
                      brnComboboxItem
                      [disabled]="option.disabled ?? false"
                      [value]="option"
                    >
                      {{ option.label }}
                    </div>
                  }
                </div>
              } @else {
                @for (option of group.options; track option.value) {
                  <div
                    class="hn-option"
                    brnComboboxItem
                    [disabled]="option.disabled ?? false"
                    [value]="option"
                  >
                    {{ option.label }}
                  </div>
                }
              }
            }
          </div>
        </div>
      </div>
    } @else {
      <div
        #list="brnSelect"
        brnSelect
        brnPopover
        align="start"
        [autoFocus]="false"
        [disabled]="disabled()"
        [itemToString]="labelOf"
        [role]="null"
        [value]="chosen()"
        (closed)="onClosed()"
        (valueChange)="choose($event)"
      >
        <button
          #trigger
          class="hn-select-trigger"
          brnFieldControlDescribedBy
          brnSelectTrigger
          [attr.aria-label]="ariaLabel()"
          [attr.aria-required]="required() ? 'true' : null"
          [forceInvalid]="isInvalid()"
          [id]="id()"
        >
          <span
            class="hn-select-value"
            [attr.data-placeholder]="text() ? null : ''"
            >{{ text() || placeholder() }}</span
          >
        </button>
        <div
          #popup
          *brnPopoverContent
          [hnPopupFor]="host"
          [style.--hn-popup-min-width.px]="list.triggerWidth()"
        >
          <div
            class="hn-option-list"
            brnSelectList
            [attr.aria-label]="ariaLabel()"
            [attr.aria-labelledby]="labelId()"
          >
            @for (group of groups(); track $index) {
              @if (group.label) {
                <div class="hn-option-group" brnSelectGroup>
                  <div class="hn-option-group-label" brnSelectLabel>
                    {{ group.label }}
                  </div>
                  @for (option of group.options; track option.value) {
                    <div
                      class="hn-option"
                      brnSelectItem
                      [disabled]="option.disabled ?? false"
                      [value]="option"
                    >
                      {{ option.label }}
                    </div>
                  }
                </div>
              } @else {
                @for (option of group.options; track option.value) {
                  <div
                    class="hn-option"
                    brnSelectItem
                    [disabled]="option.disabled ?? false"
                    [value]="option"
                  >
                    {{ option.label }}
                  </div>
                }
              }
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input.css';
    `,
    `
      @import '@hieno/styles/option-list.css';
    `,
    `
      @import '@hieno/styles/select.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: BrnLabelable, useExisting: forwardRef(() => HnSelect) },
    { provide: ErrorStateMatcher, useExisting: HnTouchedOrSubmitted },
  ],
  hostDirectives: [BrnFieldControl],
  host: { class: 'hn-select' },
})
export class HnSelect<T>
  extends HnSelectBase<T>
  implements FormValueControl<T>
{
  /** The value of the chosen option. It can be `null` when nothing is chosen. */
  readonly value = model(null as T)

  protected readonly chosen = computed(
    () =>
      this.allOptions().find((option) =>
        Object.is(option.value, this.value()),
      ) ?? null,
  )
  protected readonly text = computed(() => this.chosen()?.label ?? '')

  protected choose(option: HnSelectOption<T> | null | undefined) {
    if (option) this.value.set(option.value)
  }
}
