import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core'

/**
 * An area that scrolls when its content does not fit. People can then reach it with the
 * keyboard, because not every browser lets them scroll it otherwise. The area needs one
 * child that holds all of its content.
 *
 * @internal
 */
@Directive({
  selector: '[hnScrollable]',
  exportAs: 'hnScrollable',
  host: {
    '[attr.tabindex]': 'takesFocus() && isScrollable() ? 0 : null',
    '[attr.data-scroll-start]': 'hasMoreBefore() ? "" : null',
    '[attr.data-scroll-end]': 'hasMoreAfter() ? "" : null',
    '(scroll)': 'update()',
  },
})
export class HnScrollable {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /** Whether people reach the area with the keyboard. Controls inside it can do that too. */
  readonly takesFocus = input(true, { alias: 'hnScrollableTakesFocus' })

  /** Whether the content does not fit. */
  readonly isScrollable = signal(false)
  /** Whether there is more content before the visible part, in the direction of the text. */
  readonly hasMoreBefore = signal(false)
  /** Whether there is more content after the visible part, in the direction of the text. */
  readonly hasMoreAfter = signal(false)

  constructor() {
    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.update())
      observer.observe(this.host)
      const content = this.host.firstElementChild
      if (content) observer.observe(content)
      destroyRef.onDestroy(() => observer.disconnect())
    })
  }

  /** Scrolls by most of the visible part, in the direction of the text. */
  scrollPage(direction: 1 | -1) {
    const { host } = this
    const sign = getComputedStyle(host).direction === 'rtl' ? -1 : 1
    host.scrollLeft += sign * direction * host.clientWidth * 0.75
  }

  /** Scrolls an element in the area to its centre, and leaves the page where it is. */
  reveal(element: HTMLElement) {
    const area = this.host.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    this.host.scrollLeft +=
      box.left + box.width / 2 - (area.left + area.width / 2)
  }

  /** Measures again. Needed when the content overflows, because its own size stays the same. */
  update() {
    const { host } = this
    const hidden = host.scrollWidth - host.clientWidth
    // Negative from right to left, and not always a whole number.
    const scrolled = Math.abs(host.scrollLeft)
    this.isScrollable.set(
      hidden > 1 || host.scrollHeight - host.clientHeight > 1,
    )
    this.hasMoreBefore.set(hidden > 1 && scrolled > 1)
    this.hasMoreAfter.set(hidden > 1 && scrolled < hidden - 1)
  }
}
