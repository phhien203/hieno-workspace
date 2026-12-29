import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  forwardRef,
  model,
  signal,
  viewChildren,
} from '@angular/core'
import type { FormValueControl } from '@angular/forms/signals'
import { HnPopup, HnTouchedOrSubmitted } from '@hieno/angular/field'
import {
  BrnComboboxAnchor,
  BrnComboboxContent,
  BrnComboboxGroup,
  BrnComboboxInput,
  BrnComboboxItem,
  BrnComboboxLabel,
  BrnComboboxList,
  BrnComboboxMultiple,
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
  BrnSelectGroup,
  BrnSelectItem,
  BrnSelectLabel,
  BrnSelectList,
  BrnSelectMultiple,
  BrnSelectTrigger,
} from '@spartan-ng/brain/select'
import { HnSelectBase, type HnSelectOption } from './select-base'

/**
 * Lets people choose several options from a list, and shows each choice as a tag that
 * removes it. Place it in an `hn-field`.
 *
 * @import import { HnMultiSelect } from '@hieno/angular/select'
 */
@Component({
  selector: 'hn-multi-select',
  // The selectors of Brain for one and for several choices match the same element.
  imports: [
    BrnComboboxAnchor,
    BrnComboboxContent,
    BrnComboboxGroup,
    BrnComboboxInput,
    BrnComboboxItem,
    BrnComboboxLabel,
    BrnComboboxList,
    BrnComboboxMultiple,
    BrnComboboxPopoverTrigger,
    BrnComboboxTrigger,
    BrnFieldControlDescribedBy,
    BrnPopover,
    BrnPopoverContent,
    HnPopup,
    BrnSelectGroup,
    BrnSelectItem,
    BrnSelectLabel,
    BrnSelectList,
    BrnSelectMultiple,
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
        #list="brnComboboxMultiple"
        brnCombobox
        brnPopover
        align="start"
        autoHighlight
        [closeOnSelect]="false"
        [disabled]="disabled()"
        [itemToString]="labelOf"
        [isValuePresent]="isOption"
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
            aria-multiselectable="true"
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
        #list="brnSelectMultiple"
        brnSelectMultiple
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
            aria-multiselectable="true"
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
    @if (chosen().length > 0) {
      <div class="hn-select-tags">
        <ul class="hn-select-tag-list" role="list">
          @for (option of chosen(); track option.value; let index = $index) {
            <li>
              @if (readonly()) {
                <span class="hn-select-tag">{{ option.label }}</span>
              } @else {
                <button
                  #tag
                  class="hn-select-tag"
                  type="button"
                  [attr.aria-label]="allTexts().remove(option.label)"
                  [disabled]="disabled()"
                  (click)="remove(option, index)"
                >
                  {{ option.label }}
                </button>
              }
            </li>
          }
        </ul>
        @if (chosen().length > 1 && !readonly()) {
          <button
            class="hn-select-clear"
            type="button"
            [disabled]="disabled()"
            (click)="removeAll()"
          >
            {{ allTexts().removeAll }}
          </button>
        }
      </div>
    }
    <span class="hn-select-status" aria-live="polite">{{ status() }}</span>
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
    { provide: BrnLabelable, useExisting: forwardRef(() => HnMultiSelect) },
    { provide: ErrorStateMatcher, useExisting: HnTouchedOrSubmitted },
  ],
  hostDirectives: [BrnFieldControl],
  host: { class: 'hn-select' },
})
export class HnMultiSelect<T>
  extends HnSelectBase<T>
  implements FormValueControl<T[]>
{
  private readonly tags = viewChildren<ElementRef<HTMLButtonElement>>('tag')

  /** The values of the chosen options, in the order of the options. */
  readonly value = model<T[]>([])

  // Reactive Forms gives null after a reset.
  private readonly values = computed<readonly T[]>(() => this.value() ?? [])
  // Options can load later, or depend on another field.
  private readonly valuesWithoutOption = computed(() =>
    this.values().filter(
      (value) =>
        !this.allOptions().some((option) => Object.is(option.value, value)),
    ),
  )
  protected readonly chosen = computed(() =>
    this.allOptions().filter((option) => this.values().includes(option.value)),
  )
  protected readonly text = computed(() =>
    this.chosen()
      .map((option) => option.label)
      .join(', '),
  )
  protected readonly status = signal('')

  protected choose(options: HnSelectOption<T>[] | null | undefined) {
    this.status.set('')
    this.value.set([
      ...this.valuesWithoutOption(),
      ...this.allOptions()
        .filter((option) => options?.includes(option))
        .map((option) => option.value),
    ])
  }

  protected remove(option: HnSelectOption<T>, index: number) {
    // The button goes away, so focus has to move before that. Otherwise it would look as if
    // people left the field.
    const tags = this.tags()
    const next = tags[index + 1] ?? tags[index - 1] ?? this.trigger()
    next.nativeElement.focus()

    this.value.set(
      this.values().filter((value) => !Object.is(value, option.value)),
    )
    this.status.set(this.allTexts().removed(option.label))
  }

  protected removeAll() {
    this.focus()
    this.value.set(this.valuesWithoutOption())
    this.status.set(this.allTexts().removedAll)
  }
}
