import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  type Provider,
  Renderer2,
  ViewEncapsulation,
  afterEveryRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { HnField, HnPopup, hnProvideTexts } from '@hieno/angular/field'
import { HnInputWithButtons } from '@hieno/angular/input'
import { BrnPopover, BrnPopoverContent } from '@spartan-ng/brain/popover'

/** The built-in texts of `hn-search-input`. */
export interface HnSearchInputTexts {
  /** The name of the button that searches. */
  readonly search: string
  /** The name of the button that removes the text. */
  readonly clear: string
  /** Screen readers say this when the suggestions change. */
  readonly suggestions: (count: number) => string
}

const ENGLISH: HnSearchInputTexts = {
  search: 'Search',
  clear: 'Clear',
  suggestions: (count) =>
    count === 1 ? '1 suggestion' : `${count} suggestions`,
}

const HN_SEARCH_INPUT_TEXTS = new InjectionToken<() => HnSearchInputTexts>(
  'HN_SEARCH_INPUT_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-search-input` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the language
 * can change while the app runs.
 */
export function hnProvideSearchInputTexts(
  texts: Partial<HnSearchInputTexts> | (() => Partial<HnSearchInputTexts>),
): Provider {
  return hnProvideTexts(HN_SEARCH_INPUT_TEXTS, ENGLISH, texts)
}

let nextId = 0

/**
 * Adds buttons that search and clear to the `<input hnInput type="search">` inside it, and
 * can suggest texts while people type.
 *
 * @import import { HnSearchInput } from '@hieno/angular/search-input'
 */
@Component({
  selector: 'hn-search-input',
  imports: [BrnPopover, BrnPopoverContent, HnPopup],
  // The list is only for the pointer. Focus stays in the input, which points to the active
  // suggestion.
  template: `
    <ng-content />
    @if (hasText() && !isDisabled()) {
      <button
        class="hn-input-button hn-search-input-clear"
        type="button"
        data-icon="x"
        data-position="end"
        [attr.aria-label]="allTexts().clear"
        (mousedown)="focusButton($event)"
        (click)="clear()"
      ></button>
    }
    <button
      class="hn-input-button"
      type="button"
      data-icon="search"
      data-position="end"
      [attr.aria-label]="allTexts().search"
      [disabled]="isDisabled()"
      (mousedown)="focusButton($event)"
      (click)="search()"
    ></button>
    <span class="hn-search-input-status" aria-live="polite">{{
      isOpen() ? allTexts().suggestions(options().length) : ''
    }}</span>
    <div
      brnPopover
      align="start"
      [autoFocus]="false"
      [restoreFocus]="false"
      [role]="null"
    >
      <div
        #popup
        *brnPopoverContent
        [hnPopupFor]="host"
        [style.--hn-popup-min-width.px]="width()"
      >
        <div
          class="hn-option-list"
          role="listbox"
          [attr.aria-label]="
            field ? null : allTexts().suggestions(options().length)
          "
          [attr.aria-labelledby]="field?.labelId()"
          [id]="listId"
        >
          @for (option of options(); track option; let index = $index) {
            <div
              class="hn-option hn-suggestion"
              role="option"
              [attr.aria-selected]="index === active()"
              [attr.data-highlighted]="index === active() ? '' : null"
              [id]="optionId(index)"
              (click)="choose(option)"
              (mouseenter)="active.set(index)"
            >
              {{ option }}
            </div>
          }
        </div>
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
      @import '@hieno/styles/search-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-search-input',
    '(input)': 'isWanted.set(true)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class HnSearchInput extends HnInputWithButtons {
  private readonly sharedTexts = inject(HN_SEARCH_INPUT_TEXTS)
  protected readonly field = inject(HnField, { optional: true })
  private readonly popover = viewChild.required(BrnPopover)
  private readonly popup = viewChild<ElementRef<HTMLElement>>('popup')

  /**
   * Texts that people can choose instead of typing them. Change them when the value of the
   * input changes. Without this, the input is an ordinary search box.
   */
  readonly suggestions = input<readonly string[]>()

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnSearchInputTexts>>({})

  /**
   * Emits the text when people press the button or Enter, or choose a suggestion. In a
   * native form, Enter submits the form too.
   */
  readonly searched = output<string>()

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  // Apps can make a new list for each change detection. The same texts are the same list.
  protected readonly options = computed(() => this.suggestions() ?? [], {
    equal: (a, b) =>
      a.length === b.length && a.every((text, index) => text === b[index]),
  })
  protected readonly hasText = signal(false)
  protected readonly width = signal(0)

  // Whether people want suggestions: after they type, until they choose, close or leave.
  protected readonly isWanted = signal(false)
  protected readonly isOpen = computed(
    () => this.isWanted() && this.hasText() && this.options().length > 0,
  )
  /** The index of the active suggestion, or -1 for the text itself. */
  protected readonly active = linkedSignal({
    source: this.options,
    computation: () => -1,
  })

  protected readonly listId = `hn-search-input-list-${++nextId}`

  constructor() {
    super()
    const renderer = inject(Renderer2)

    // The form can change the text at any time, and does not tell anyone.
    afterEveryRender({
      read: () => this.hasText.set(this.nativeInput().value !== ''),
    })

    effect(() => {
      const isActive = this.isOpen() && this.active() >= 0
      const attributes = this.suggestions() && {
        role: 'combobox',
        autocomplete: 'off',
        'aria-autocomplete': 'list',
        'aria-expanded': String(this.isOpen()),
        'aria-controls': this.isOpen() ? this.listId : null,
        'aria-activedescendant': isActive ? this.optionId(this.active()) : null,
      }
      for (const [name, value] of Object.entries(attributes ?? {})) {
        if (value === null) renderer.removeAttribute(this.nativeInput(), name)
        else renderer.setAttribute(this.nativeInput(), name, value)
      }
    })

    effect(() => {
      const popover = this.popover()
      if (!this.isOpen()) {
        popover.close()
        return
      }
      this.width.set(this.nativeInput().offsetWidth)
      popover.setOrigin(this.nativeInput())
      popover.open()
    })
  }

  protected optionId(index: number): string {
    return `${this.listId}-${index}`
  }

  protected search() {
    this.isWanted.set(false)
    this.searched.emit(this.nativeInput().value)
  }

  protected clear() {
    this.write('')
    this.nativeInput().focus()
  }

  protected choose(suggestion: string) {
    this.write(suggestion)
    this.search()
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.target !== this.nativeInput() || event.isComposing) return

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        if (this.options().length === 0 || !this.hasText()) return
        event.preventDefault()
        if (this.isOpen()) this.move(event.key === 'ArrowDown' ? 1 : -1)
        else this.isWanted.set(true)
        return
      }
      case 'Enter': {
        const suggestion = this.isOpen()
          ? this.options()[this.active()]
          : undefined
        if (suggestion === undefined) {
          this.search()
          return
        }
        event.preventDefault()
        this.choose(suggestion)
        return
      }
      case 'Tab':
        this.isWanted.set(false)
        return
      case 'Escape':
        // Browsers clear a search box with Escape. The first press only closes the list.
        if (!this.isOpen()) return
        event.preventDefault()
        this.isWanted.set(false)
    }
  }

  protected override onLeave() {
    this.isWanted.set(false)
  }

  // The text itself is a stop between the last suggestion and the first.
  private move(step: 1 | -1) {
    const stops = this.options().length + 1
    this.active.update((index) => ((index + 1 + step + stops) % stops) - 1)
    this.popup()
      ?.nativeElement.querySelector(`#${this.optionId(this.active())}`)
      ?.scrollIntoView({ block: 'nearest' })
  }

  private write(text: string) {
    const input = this.nativeInput()
    input.value = text
    input.dispatchEvent(new Event('input', { bubbles: true }))
    this.isWanted.set(false)
  }
}
