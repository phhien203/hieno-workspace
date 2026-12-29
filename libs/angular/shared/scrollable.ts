import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  inject,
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
    '[attr.tabindex]': 'isScrollable() ? 0 : null',
    '[attr.data-scroll-start]': 'hasMoreBefore() ? "" : null',
    '[attr.data-scroll-end]': 'hasMoreAfter() ? "" : null',
    '(scroll)': 'update()',
  },
})
export class HnScrollable {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  /** Whether the content does not fit. */
  readonly isScrollable = signal(false)
  /** Whether there is more content before the visible part, in the direction of the text. */
  protected readonly hasMoreBefore = signal(false)
  /** Whether there is more content after the visible part, in the direction of the text. */
  protected readonly hasMoreAfter = signal(false)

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

  protected update() {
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
