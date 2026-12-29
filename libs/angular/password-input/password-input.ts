import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  type Provider,
  Renderer2,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
} from '@angular/core'
import { HnInputWithButtons } from '@hieno/angular/input'

/** The built-in texts of `hn-password-input`, which name its button. */
export interface HnPasswordInputTexts {
  readonly show: string
  readonly hide: string
}

const ENGLISH: HnPasswordInputTexts = {
  show: 'Show password',
  hide: 'Hide password',
}

const HN_PASSWORD_INPUT_TEXTS = new InjectionToken<() => HnPasswordInputTexts>(
  'HN_PASSWORD_INPUT_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-password-input` in an app, route or component.
 * Texts that are left out stay in English. Pass a function that reads a signal when the
 * language can change while the app runs.
 */
export function hnProvidePasswordInputTexts(
  texts: Partial<HnPasswordInputTexts> | (() => Partial<HnPasswordInputTexts>),
): Provider {
  const read = typeof texts === 'function' ? texts : () => texts
  return {
    provide: HN_PASSWORD_INPUT_TEXTS,
    useValue: () => ({ ...ENGLISH, ...read() }),
  }
}

/**
 * Adds a button that shows and hides the password to the
 * `<input hnInput type="password">` inside it.
 *
 * @import import { HnPasswordInput } from '@hieno/angular/password-input'
 */
@Component({
  selector: 'hn-password-input',
  template: `
    <ng-content />
    <button
      class="hn-input-button"
      type="button"
      data-position="end"
      [attr.data-icon]="revealed() ? 'eye-off' : 'eye'"
      [attr.aria-label]="revealed() ? allTexts().hide : allTexts().show"
      [disabled]="isDisabled()"
      (click)="revealed.set(!revealed())"
    ></button>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input-button.css';
    `,
    `
      @import '@hieno/styles/password-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'hn-password-input' },
})
export class HnPasswordInput extends HnInputWithButtons {
  private readonly sharedTexts = inject(HN_PASSWORD_INPUT_TEXTS)

  /** Whether the password is visible. It is hidden again when people leave the field. */
  readonly revealed = model(false)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnPasswordInputTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  constructor() {
    super()
    const renderer = inject(Renderer2)
    effect(() => {
      const type = this.revealed() ? 'text' : 'password'
      renderer.setAttribute(this.nativeInput(), 'type', type)
    })
  }

  protected override onLeave() {
    this.revealed.set(false)
  }
}
