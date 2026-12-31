import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  type Provider,
  ViewEncapsulation,
  computed,
  inject,
  input,
  signal,
} from '@angular/core'
import { HnField, hnProvideTexts } from '@hieno/angular/field'
import { HnInputWithButtons } from '@hieno/angular/input'

/** The built-in texts of `hn-number-input`, which name its buttons. */
export interface HnNumberInputTexts {
  readonly decrease: string
  readonly increase: string
}

const ENGLISH: HnNumberInputTexts = {
  decrease: 'Decrease',
  increase: 'Increase',
}

const HN_NUMBER_INPUT_TEXTS = new InjectionToken<() => HnNumberInputTexts>(
  'HN_NUMBER_INPUT_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-number-input` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the
 * language can change while the app runs.
 */
export function hnProvideNumberInputTexts(
  texts: Partial<HnNumberInputTexts> | (() => Partial<HnNumberInputTexts>),
): Provider {
  return hnProvideTexts(HN_NUMBER_INPUT_TEXTS, ENGLISH, texts)
}

/**
 * Adds buttons that decrease and increase the value to the `<input hnInput type="number">`
 * inside it.
 *
 * @import import { HnNumberInput } from '@hieno/angular/number-input'
 */
@Component({
  selector: 'hn-number-input',
  // The input comes first, so that people reach it before its buttons.
  template: `
    <ng-content />
    <button
      class="hn-input-button"
      type="button"
      data-icon="minus"
      data-position="start"
      [attr.aria-label]="allTexts().decrease"
      [disabled]="isDisabled()"
      (mousedown)="focusButton($event)"
      (click)="step('down')"
    ></button>
    <button
      class="hn-input-button"
      type="button"
      data-icon="plus"
      data-position="end"
      [attr.aria-label]="allTexts().increase"
      [disabled]="isDisabled()"
      (mousedown)="focusButton($event)"
      (click)="step('up')"
    ></button>
    <span class="hn-number-input-status" aria-live="polite">{{
      announcement()
    }}</span>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/input-button.css';
    `,
    `
      @import '@hieno/styles/number-input.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-number-input',
    role: 'group',
    '[attr.aria-labelledby]': 'field?.labelId()',
    '(input)': 'announcement.set("")',
  },
})
export class HnNumberInput extends HnInputWithButtons {
  private readonly sharedTexts = inject(HN_NUMBER_INPUT_TEXTS)
  protected readonly field = inject(HnField, { optional: true })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnNumberInputTexts>>({})

  protected readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  // Focus stays on the button, so screen readers do not read the new value themselves.
  protected readonly announcement = signal('')

  protected step(direction: 'up' | 'down') {
    const input = this.nativeInput()
    const previous = input.value
    if (direction === 'up') input.stepUp()
    else input.stepDown()

    if (input.value !== previous) {
      // The browser sends these only for its own buttons.
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }
    this.announcement.set(input.value)
  }
}
