import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterEveryRender,
  inject,
} from '@angular/core'
import { HnFieldControl } from '@hieno/angular/field'

/**
 * A native slider with the Hieno appearance, for a value that does not have to be exact.
 * Place it in an `hn-field`.
 *
 * @import import { HnSlider } from '@hieno/angular/slider'
 */
@Component({
  selector: 'input[type="range"][hnSlider]',
  template: '',
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/slider.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: HnFieldControl, inputs: ['aria-required'] }],
  host: { class: 'hn-slider', '(input)': 'showPosition()' },
})
export class HnSlider {
  private readonly slider =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement

  constructor() {
    // The form can change the value at any time, and does not tell anyone.
    afterEveryRender({ write: () => this.showPosition() })
  }

  // Only Firefox has a part of its own for the line before the thumb.
  protected showPosition() {
    const { max, min, style, valueAsNumber } = this.slider
    const start = Number(min || 0)
    const length = Number(max || 100) - start
    const position = length > 0 ? (valueAsNumber - start) / length : 0
    style.setProperty('--hn-slider-position', String(position))
  }
}
