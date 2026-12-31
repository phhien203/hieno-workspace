import {
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core'
import { HnField } from '@hieno/angular/field'
import { BrnFieldControl } from '@spartan-ng/brain/field'
import { BrnPopover } from '@spartan-ng/brain/popover'
import { HN_SELECT_TEXTS, type HnSelectTexts } from './select-texts'

/** One option of an `hn-select` or `hn-multi-select`. */
export interface HnSelectOption<T> {
  /** What the form gets. Two options cannot have the same value. */
  readonly value: T
  /** What people see, and what the filter searches. */
  readonly label: string
  readonly disabled?: boolean
}

/** Options that belong together under a label. */
export interface HnSelectGroup<T> {
  readonly label: string
  readonly options: readonly HnSelectOption<T>[]
}

/** Options without a group are in one group without a label. */
type OptionalGroup<T> = Pick<HnSelectGroup<T>, 'options'> &
  Partial<HnSelectGroup<T>>

let nextId = 0

/**
 * What `hn-select` and `hn-multi-select` have in common: everything except their value.
 *
 * Brain gets the options themselves as its values. It takes some values, such as `null`, for
 * no choice, but they can be a choice here.
 *
 * @internal
 */
@Directive({
  host: {
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '(focusout)': 'onFocusOut($event)',
  },
})
export abstract class HnSelectBase<T> {
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly control = inject(BrnFieldControl, { self: true })
  private readonly sharedTexts = inject(HN_SELECT_TEXTS)
  protected readonly field = inject(HnField, { optional: true })

  protected readonly trigger =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger')
  private readonly popup = viewChild<ElementRef<HTMLElement>>('popup')
  private readonly popover = viewChild(BrnPopover)

  /** The options, or groups of options. */
  readonly options = input.required<
    readonly HnSelectOption<T>[] | readonly HnSelectGroup<T>[]
  >()

  /** The text while nothing is chosen. */
  readonly placeholder = input('')

  /** Adds an input to the list that filters the options. */
  readonly filterable = input(false, { transform: booleanAttribute })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnSelectTexts>>({})

  /** The native `id` of the button. The label follows it. */
  readonly id = input(`hn-select-${++nextId}`)

  /** The name, when there is no `hnLabel`. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' })

  /** With a form, use the rules of the form instead. */
  readonly disabled = input(false, { transform: booleanAttribute })

  /** People can focus and read the choice. With a form, use the rules of the form instead. */
  readonly readonly = input(false, { transform: booleanAttribute })

  /** With a form, use the rules of the form instead. */
  readonly required = input(false, { transform: booleanAttribute })

  /** Emits when people leave the component. */
  readonly touch = output<void>()

  /** @internal The label of the field points to the button. */
  readonly labelableId = this.id

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly isInvalid = computed(
    () => this.control.spartanInvalid() ?? false,
  )
  protected readonly groups = computed(() => toGroups(this.options()))
  protected readonly allOptions = computed(() =>
    this.groups().flatMap((group) => group.options),
  )
  protected readonly labelId = computed(() =>
    this.ariaLabel() ? null : this.field?.labelId(),
  )

  protected readonly labelOf = (option: HnSelectOption<T>) => option.label
  protected readonly isOption = (option: unknown) => Boolean(option)

  protected count(items: readonly { visible(): boolean }[]): number {
    return items.filter((item) => item.visible()).length
  }

  /** Moves focus to the button. Forms use this for the first field with an error. */
  focus(options?: FocusOptions) {
    this.trigger().nativeElement.focus(options)
  }

  protected onFocusOut({ relatedTarget }: FocusEvent) {
    // While the list closes, focus is on its way back to the button. `onClosed` follows.
    const isClosing =
      !relatedTarget &&
      this.popup() &&
      this.popover()?.stateComputed() !== 'open'
    if (!isClosing && !this.holds(relatedTarget as Node | null)) {
      this.touch.emit()
    }
  }

  protected onClosed() {
    if (!this.host.contains(this.host.ownerDocument.activeElement)) {
      this.touch.emit()
    }
  }

  // The list is at the end of the page, not inside this component.
  private holds(node: Node | null): boolean {
    return (
      this.host.contains(node) ||
      Boolean(this.popup()?.nativeElement.contains(node))
    )
  }
}

function toGroups<T>(
  options: readonly HnSelectOption<T>[] | readonly HnSelectGroup<T>[],
): readonly OptionalGroup<T>[] {
  return isGroups(options) ? options : [{ options }]
}

function isGroups<T>(
  options: readonly HnSelectOption<T>[] | readonly HnSelectGroup<T>[],
): options is readonly HnSelectGroup<T>[] {
  return options.length > 0 && 'options' in options[0]
}
