import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  LOCALE_ID,
  type Provider,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core'
import { HnField, hnProvideTexts } from '@hieno/angular/field'
import { HnInputWithButtons } from '@hieno/angular/input'
import { HnFile, type HnRejectedFile } from './file'

/** The built-in texts of `hn-file-input`. */
export interface HnFileInputTexts {
  /** The visible button. Screen readers use the native input instead. */
  readonly choose: string
  /** The visible button when people can choose several files. */
  readonly chooseSeveral: string
  /** Above the button in a drop area. */
  readonly drop: string
  /** The name of the button that removes a file. */
  readonly remove: (name: string) => string
  /** Screen readers say this after people add files. `count` is the number in the list. */
  readonly chosen: (count: number) => string
  /** Screen readers say this after people remove a file. */
  readonly removed: (name: string) => string
  /** `accept` is the native attribute, such as `.pdf, image/*`. */
  readonly wrongType: (name: string, accept: string) => string
  /** `limit` is the largest size, such as `5 MB`. */
  readonly tooLarge: (name: string, limit: string) => string
}

const ENGLISH: HnFileInputTexts = {
  choose: 'Choose a file',
  chooseSeveral: 'Choose files',
  drop: 'Drop files here, or',
  remove: (name) => `Remove ${name}`,
  chosen: (count) => (count === 1 ? '1 file chosen' : `${count} files chosen`),
  removed: (name) => `${name} removed`,
  wrongType: (name, accept) =>
    `${name} was not added. Choose a file of the type ${accept}.`,
  tooLarge: (name, limit) =>
    `${name} was not added. The file can be at most ${limit}.`,
}

const HN_FILE_INPUT_TEXTS = new InjectionToken<() => HnFileInputTexts>(
  'HN_FILE_INPUT_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-file-input` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the language
 * can change while the app runs.
 */
export function hnProvideFileInputTexts(
  texts: Partial<HnFileInputTexts> | (() => Partial<HnFileInputTexts>),
): Provider {
  return hnProvideTexts(HN_FILE_INPUT_TEXTS, ENGLISH, texts)
}

/**
 * Lets people choose files with the `<input type="file" hnFile>` inside it, and lists the
 * files with a button to remove each. People can also drop files on it.
 *
 * @import import { HnFileInput } from '@hieno/angular/file-input'
 */
@Component({
  selector: 'hn-file-input',
  // The native input covers the area, so the browser itself handles clicks and drops.
  template: `
    <div
      class="hn-file-input-area"
      (dragenter)="isDraggedOver.set(true)"
      (dragleave)="isDraggedOver.set(false)"
      (drop)="isDraggedOver.set(false)"
    >
      <span class="hn-file-input-prompt" aria-hidden="true">
        @if (dropArea()) {
          <span>{{ allTexts().drop }}</span>
        }
        <span class="hn-file-input-button">{{
          isMultiple() ? allTexts().chooseSeveral : allTexts().choose
        }}</span>
      </span>
      <ng-content />
    </div>
    <div class="hn-file-input-messages" aria-live="polite">
      @for (message of messages(); track $index) {
        <p class="hn-field-error-message">{{ message }}</p>
      }
    </div>
    <span class="hn-file-input-status" aria-live="polite">{{ status() }}</span>
    @if (files().length > 0) {
      <ul
        class="hn-file-input-list"
        role="list"
        [attr.aria-labelledby]="field?.labelId()"
      >
        @for (file of files(); track file; let index = $index) {
          <li class="hn-file-input-file">
            <span class="hn-file-input-name">{{ file.name }}</span>&ngsp;
            <span class="hn-file-input-size">{{ size(file.size) }}</span>
            @if (!isReadonly()) {
              <button
                #remove
                class="hn-file-input-remove"
                type="button"
                [attr.aria-label]="allTexts().remove(file.name)"
                [disabled]="isDisabled()"
                (mousedown)="focusButton($event)"
                (click)="removeFile(file, index)"
              ></button>
            }
          </li>
        }
      </ul>
    }
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/file-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-file-input',
    '[attr.data-drop-area]': 'dropArea() ? "" : null',
    '[attr.data-readonly]': 'isReadonly() ? "" : null',
    '[attr.data-dragging]': 'isDraggedOver() && !isDisabled() ? "" : null',
    '(change)': 'lastChange.set("choice")',
  },
})
export class HnFileInput extends HnInputWithButtons {
  private readonly sharedTexts = inject(HN_FILE_INPUT_TEXTS)
  protected readonly field = inject(HnField, { optional: true })
  private readonly locale = inject(LOCALE_ID)
  private readonly control = contentChild.required(HnFile)
  private readonly removeButtons =
    viewChildren<ElementRef<HTMLButtonElement>>('remove')

  /** Shows a larger area, so that people see that they can drop files on it. */
  readonly dropArea = input(false, { transform: booleanAttribute })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnFileInputTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly files = computed(() => this.control().files())
  protected readonly isReadonly = computed(() => this.control().readonly())
  protected readonly messages = computed(() =>
    this.control()
      .rejected()
      .map((file) => this.explain(file)),
  )
  protected readonly status = computed(() => {
    const change = this.lastChange()
    if (change instanceof File) return this.allTexts().removed(change.name)
    const count = this.files().length
    return change === 'choice' && count > 0 ? this.allTexts().chosen(count) : ''
  })

  protected readonly isDraggedOver = signal(false)
  // Not set at first, because nobody needs to hear about files that were already there.
  protected readonly lastChange = signal<'choice' | File | undefined>(undefined)

  protected isMultiple(): boolean {
    return this.control().element.multiple
  }

  protected removeFile(file: File, index: number) {
    // The button goes away, so focus has to move before that. Otherwise it would look as if
    // people left the field.
    const buttons = this.removeButtons()
    const next = buttons[index + 1] ?? buttons[index - 1]
    const target = next?.nativeElement ?? this.nativeInput()
    target.focus()

    this.lastChange.set(file)
    this.control().remove(file)
  }

  protected size(bytes: number): string {
    const step = bytes < 1024 ? 0 : bytes < 1024 ** 2 ? 1 : 2
    return new Intl.NumberFormat(this.locale, {
      style: 'unit',
      unit: ['byte', 'kilobyte', 'megabyte'][step],
      maximumFractionDigits: 1,
    }).format(bytes / 1024 ** step)
  }

  private explain({ name, reason }: HnRejectedFile): string {
    if (reason === 'size') {
      return this.allTexts().tooLarge(
        name,
        this.size(this.control().maxSize() ?? 0),
      )
    }
    const accept = this.control().element.accept.replace(/\s*,\s*/g, ', ')
    return this.allTexts().wrongType(name, accept)
  }
}
