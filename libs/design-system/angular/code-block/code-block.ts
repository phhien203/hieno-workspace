import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnScrollable } from '@hieno/angular/shared'
import { HN_CODE_BLOCK_TEXTS, type HnCodeBlockTexts } from './code-block-texts'

/** How long people see that the code was copied, in milliseconds. */
const COPIED_DURATION = 4000

/**
 * How long the text is away before it comes back, in milliseconds. Screen readers say only
 * what changes, so they would skip the same text.
 */
const REPEAT_DELAY = 200

/**
 * Several lines of code, with a button that copies them. Content inside it replaces the code
 * that people see, for example with highlighted code.
 *
 * @import import { HnCodeBlock } from '@hieno/angular/code-block'
 */
@Component({
  selector: 'hn-code-block',
  imports: [HnButton, HnScrollable],
  template: `
    <div class="hn-code-block-header">
      <span class="hn-code-block-label">{{ label() }}</span>
      <span class="hn-code-block-status" role="status">{{ status() }}</span>
      <button
        hnButton
        type="button"
        size="small"
        variant="supplementary"
        [attr.aria-label]="allTexts().copyName(label(), allTexts().copy)"
        (click)="copy()"
      >
        <span hnIconStart class="hn-code-block-copy-icon"></span>
        {{ allTexts().copy }}
      </button>
    </div>
    <pre
      #area="hnScrollable"
      hnScrollable
      class="hn-code-block-scroll"
      dir="ltr"
      translate="no"
      [attr.role]="area.isScrollable() ? 'region' : null"
      [attr.aria-label]="area.isScrollable() ? label() : null"
    ><code class="hn-code-block-code"><ng-content>{{ code() }}</ng-content></code></pre>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/code-block.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-code-block', '[attr.data-wrap]': 'wrap() ? "" : null' },
})
export class HnCodeBlock {
  private readonly document = inject(DOCUMENT)
  private readonly sharedTexts = inject(HN_CODE_BLOCK_TEXTS)
  private timer?: ReturnType<typeof setTimeout>

  /** What the code is, such as the name of a file. People see it above the code. */
  readonly label = input.required<string>()

  /** The code, which the button copies. */
  readonly code = input.required<string>()

  /** Whether long lines wrap. Otherwise people scroll to read them. */
  readonly wrap = input(false, { transform: booleanAttribute })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnCodeBlockTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  private readonly result = signal<'copied' | 'failed' | undefined>(undefined)
  protected readonly status = computed(() => {
    const result = this.result()
    return result ? this.allTexts()[result] : ''
  })

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer))
  }

  protected async copy() {
    const result = await this.write()
    clearTimeout(this.timer)
    if (this.result()) {
      this.result.set(undefined)
      this.timer = setTimeout(() => this.show(result), REPEAT_DELAY)
    } else {
      this.show(result)
    }
  }

  private async write() {
    try {
      // Without HTTPS, there is no clipboard, and this fails too.
      await this.document.defaultView?.navigator.clipboard.writeText(
        this.code(),
      )
      return 'copied'
    } catch {
      return 'failed'
    }
  }

  private show(result: 'copied' | 'failed') {
    this.result.set(result)
    if (result === 'copied') {
      this.timer = setTimeout(() => this.result.set(undefined), COPIED_DURATION)
    }
  }
}
