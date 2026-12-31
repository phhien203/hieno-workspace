import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterEveryRender,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core'
import { HN_COMMAND_TEXTS, type HnCommandTexts } from './command-texts'

let nextId = 0

/** Without case and accents, so that people find a word without its special letters. */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * A list of commands with a search box, for people who know what they want to do. Often it is
 * in a dialog.
 *
 * @import import { HnCommand, HnCommandGroup, HnCommandItem } from '@hieno/angular/command'
 */
@Component({
  selector: 'hn-command',
  // The list is only for the pointer. Focus stays in the input, which points to the active
  // command.
  template: `
    <input
      class="hn-input hn-command-input"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      autocomplete="off"
      spellcheck="false"
      [attr.aria-activedescendant]="active()?.id"
      [attr.aria-controls]="listId"
      [attr.aria-label]="label()"
      [attr.placeholder]="placeholder()"
      [value]="search()"
      (input)="onInput($event)"
      (keydown)="onKeyDown($event)"
    />
    <p class="hn-command-results" role="status">
      {{ search().trim() ? allTexts().results(matches().length) : '' }}
    </p>
    <div
      #list
      class="hn-option-list"
      role="listbox"
      [attr.aria-label]="label()"
      [id]="listId"
      (mousedown)="$event.preventDefault()"
    >
      <ng-content />
    </div>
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
      @import '@hieno/styles/command.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-command' },
})
export class HnCommand {
  private readonly sharedTexts = inject(HN_COMMAND_TEXTS)
  private readonly injector = inject(Injector)
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list')
  protected readonly listId = `hn-command-${nextId++}`

  /** The name of the search box and the list, such as "Commands". */
  readonly label = input.required<string>()

  /** An example of what people can type. */
  readonly placeholder = input<string>()

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnCommandTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly search = signal('')
  private readonly items = contentChildren(
    forwardRef(() => HnCommandItem),
    { descendants: true },
  )
  /** @internal */
  readonly matches = computed(() => {
    const words = simplify(this.search()).split(/\s+/).filter(Boolean)
    return this.items().filter((item) => {
      const text = simplify(`${item.text()} ${item.keywords()}`)
      return words.every((word) => text.includes(word))
    })
  })
  private readonly choices = computed(() =>
    this.matches().filter((item) => !item.disabled()),
  )
  /** @internal The command that Enter chooses. */
  readonly active = linkedSignal<
    readonly HnCommandItem[],
    HnCommandItem | undefined
  >({ source: this.choices, computation: (choices) => choices[0] })

  /** @internal */
  choose(item: HnCommandItem) {
    this.searchFor('')
    item.chosen.emit()
  }

  protected onInput({ target }: Event) {
    this.searchFor((target as HTMLInputElement).value)
  }

  /** Another search makes the first command active, so the list goes back to it. */
  private searchFor(text: string) {
    this.search.set(text)
    afterNextRender(
      {
        write: () => {
          this.list().nativeElement.scrollTop = 0
          this.active()?.reveal()
        },
      },
      { injector: this.injector },
    )
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.isComposing) return

    // Without a match, Enter would send a form around it.
    if (event.key === 'Enter') event.preventDefault()
    const active = this.active()
    if (!active) return

    if (event.key === 'Enter') {
      this.choose(active)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const choices = this.choices()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const index = choices.indexOf(active) + step + choices.length
      const next = choices[index % choices.length]
      this.active.set(next)
      next?.reveal()
    }
  }
}

/** Something that people can do. */
@Component({
  selector: 'hn-command-item',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // It looks like a suggestion, which is never a chosen option.
    class: 'hn-option hn-suggestion hn-command-item',
    role: 'option',
    '[attr.aria-disabled]': 'disabled() ? "true" : null',
    '[attr.aria-selected]': 'isActive()',
    '[attr.data-hidden]': 'isMatch() ? null : ""',
    '[attr.data-highlighted]': 'isActive() ? "" : null',
    '[id]': 'id',
    '(click)': 'onClick()',
    '(mousemove)': 'onMouseMove()',
  },
})
export class HnCommandItem {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  private readonly command = inject(HnCommand)

  /** @internal */
  readonly id = `hn-command-item-${nextId++}`

  /** Other words that find it, such as "profile" for "Settings". */
  readonly keywords = input('')

  /** Whether people cannot choose it. */
  readonly disabled = input(false, { transform: booleanAttribute })

  /** Emits when people choose it. */
  readonly chosen = output<void>()

  protected readonly isActive = computed(() => this.command.active() === this)
  protected readonly isMatch = computed(() =>
    this.command.matches().includes(this),
  )

  /** @internal What people read. The app can change it at any time, and does not tell anyone. */
  readonly text = signal('')

  constructor() {
    afterEveryRender({ read: () => this.text.set(this.host.textContent) })
  }

  /** @internal */
  reveal() {
    this.host.scrollIntoView({ block: 'nearest' })
  }

  protected onClick() {
    if (!this.disabled()) this.command.choose(this)
  }

  // Not when the list scrolls under a pointer that does not move.
  protected onMouseMove() {
    if (!this.disabled()) this.command.active.set(this)
  }
}

/** Commands that belong together under a label. It is hidden when none of them matches. */
@Component({
  selector: 'hn-command-group',
  template: `<div class="hn-option-group-label" [id]="id">{{ label() }}</div>
    <ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-option-group hn-command-group',
    role: 'group',
    '[attr.aria-labelledby]': 'id',
    '[attr.data-hidden]': 'hasMatch() ? null : ""',
  },
})
export class HnCommandGroup {
  private readonly command = inject(HnCommand)
  private readonly items = contentChildren(HnCommandItem, {
    descendants: true,
  })
  protected readonly id = `hn-command-group-${nextId++}`

  /** What the commands have in common. */
  readonly label = input.required<string>()

  protected readonly hasMatch = computed(() =>
    this.items().some((item) => this.command.matches().includes(item)),
  )
}
