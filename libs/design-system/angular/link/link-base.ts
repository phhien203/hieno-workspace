import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core'
import { HN_LINK_TEXTS, type HnLinkTexts } from './link-texts'

/**
 * What every kind of link has in common.
 *
 * @internal
 */
@Directive({
  host: {
    '[attr.data-external]': 'external() ? "" : null',
    '[attr.target]': 'target()',
  },
})
export abstract class HnLinkBase {
  private readonly sharedTexts = inject(HN_LINK_TEXTS)

  /** Whether the link goes to another site. People see an icon, and screen readers say it. */
  readonly external = input(false, { transform: booleanAttribute })

  /** The native `target`. With `_blank`, a text says that the link opens a new tab. */
  readonly target = input<string | null>()

  /** Built-in texts to replace in this link. The others stay the same. */
  readonly texts = input<Partial<HnLinkTexts>>({})

  private readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))
  protected readonly newTabText = computed(() =>
    this.target() === '_blank' ? this.allTexts().newTab : '',
  )
  protected readonly externalText = computed(() =>
    this.external() ? this.allTexts().external : '',
  )
}

/**
 * The texts at the end of a link that only screen readers get. The component that uses it
 * brings visually-hidden.css.
 *
 * @internal
 */
@Component({
  selector: 'hn-link-hint',
  host: { '[class.hn-visually-hidden]': 'text()' },
  template: '{{ text() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HnLinkHint {
  /** The texts. Empty ones are left out. */
  readonly texts = input.required<readonly string[]>()

  protected readonly text = computed(() =>
    this.texts()
      .filter(Boolean)
      .map((text) => ` (${text})`)
      .join(''),
  )
}
