import { Directionality } from '@angular/cdk/bidi'
import {
  DestroyRef,
  ElementRef,
  type Provider,
  type Signal,
  inject,
} from '@angular/core'

/**
 * The element that opens a menu. The menu is at the end of the page, and takes its name and
 * language from it.
 *
 * @internal
 */
export abstract class HnMenuOrigin {
  abstract readonly element: HTMLElement
  /** The name of the menu, unless the app gives it one. */
  abstract menuName(): string | null
}

// The CDK takes the direction from the page. This takes it from the text around an element,
// when it is needed.
class SurroundingDirection extends Directionality {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  override get value() {
    // The server has no layout.
    return typeof getComputedStyle === 'function' &&
      getComputedStyle(this.host).direction === 'rtl'
      ? 'rtl'
      : 'ltr'
  }
}

/** @internal */
export const HN_SURROUNDING_DIRECTION: Provider = {
  provide: Directionality,
  useFactory: () => new SurroundingDirection(),
}

/**
 * Screen readers find disabled items of a menu, so the browser does not disable them. This
 * stops a press before the app notices it.
 *
 * @internal
 */
export function hnKeepDisabled(isDisabled: Signal<boolean>) {
  const item = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  const stop = (event: Event) => {
    if (!isDisabled()) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  item.addEventListener('click', stop, { capture: true })
  inject(DestroyRef).onDestroy(() =>
    item.removeEventListener('click', stop, { capture: true }),
  )
}
