import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core'
import { HnButton } from '@hieno/angular/button'
import { HnScrollable } from '@hieno/angular/shared'
import { HN_CAROUSEL_TEXTS, type HnCarouselTexts } from './carousel-texts'

/**
 * Shows slides in a row that people scroll, swipe or go through with two buttons. It never moves
 * by itself.
 *
 * @import import { HnCarousel, HnCarouselSlide } from '@hieno/angular/carousel'
 */
@Component({
  selector: 'hn-carousel',
  imports: [HnButton, HnScrollable],
  template: `
    <div class="hn-carousel-controls">
      <button
        hnButton
        type="button"
        size="small"
        variant="secondary"
        [attr.aria-disabled]="first() === 0 ? true : null"
        [attr.aria-label]="allTexts().previous"
        (click)="previous()"
      >
        <span
          hnIconStart
          class="hn-carousel-icon"
          data-direction="previous"
        ></span>
      </button>
      <button
        hnButton
        type="button"
        size="small"
        variant="secondary"
        [attr.aria-disabled]="last() >= slides().length - 1 ? true : null"
        [attr.aria-label]="allTexts().next"
        (click)="next()"
      >
        <span hnIconStart class="hn-carousel-icon" data-direction="next"></span>
      </button>
      <p class="hn-carousel-position" role="status">
        {{ allTexts().position(first() + 1, last() + 1, slides().length) }}
      </p>
    </div>
    <div
      #area
      #scrollable="hnScrollable"
      hnScrollable
      class="hn-carousel-scroll"
      [attr.role]="scrollable.isScrollable() ? 'group' : null"
      [attr.aria-label]="scrollable.isScrollable() ? label() : null"
      (scroll)="update()"
    >
      <div class="hn-carousel-slides"><ng-content /></div>
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/carousel.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-carousel',
    role: 'region',
    '[attr.aria-label]': 'label()',
    '[attr.aria-roledescription]': 'allTexts().carousel',
  },
})
export class HnCarousel {
  private readonly sharedTexts = inject(HN_CAROUSEL_TEXTS)
  private readonly area = viewChild.required<ElementRef<HTMLElement>>('area')

  /** @internal */
  readonly slides = contentChildren<HnCarouselSlide>(
    forwardRef(() => HnCarouselSlide),
  )

  /** What the slides are, such as "Photos of the library". Screen readers say it. */
  readonly label = input.required<string>({ alias: 'aria-label' })

  /**
   * The index of the slide at the start. The first one is 0. Use `[(selected)]` to follow it.
   */
  readonly selected = model(0)

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnCarouselTexts>>({})

  /** @internal */
  readonly allTexts = computed(() => ({
    ...this.sharedTexts(),
    ...this.texts(),
  }))

  // The slides that people see, measured after each change.
  protected readonly first = signal(0)
  protected readonly last = signal(0)

  private readonly scrollable = viewChild.required(HnScrollable)

  constructor() {
    afterRenderEffect(() => {
      this.selected()
      this.slides()
      untracked(() => {
        // Slides that come and go do not change the size of the area.
        this.scrollable().update()
        this.follow()
      })
    })

    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      const observer = new ResizeObserver(() => this.follow())
      const area = this.area().nativeElement
      observer.observe(area)
      if (area.firstElementChild) observer.observe(area.firstElementChild)
      destroyRef.onDestroy(() => observer.disconnect())
    })
  }

  /** Goes to the selected slide. While the area is hidden, that has to wait. */
  private follow() {
    if (this.selected() !== this.first()) this.scrollTo(this.selected())
    else this.update()
  }

  protected previous() {
    const count = this.last() - this.first() + 1
    this.scrollTo(Math.max(0, this.first() - count))
  }

  protected next() {
    this.scrollTo(Math.min(this.last() + 1, this.slides().length - 1))
  }

  /** People see a slide when at least half of it is in the area. */
  protected update() {
    const area = this.area().nativeElement.getBoundingClientRect()
    const visible = this.slides().flatMap(({ element }, index) => {
      const slide = element.getBoundingClientRect()
      const width =
        Math.min(area.right, slide.right) - Math.max(area.left, slide.left)
      return slide.width > 0 && width >= slide.width / 2 ? [index] : []
    })
    const [first] = visible
    if (first === undefined) return

    this.first.set(first)
    this.last.set(visible.at(-1) ?? first)
    this.selected.set(first)
  }

  private scrollTo(index: number) {
    const area = this.area().nativeElement
    const slide = this.slides()[index]?.element.getBoundingClientRect()
    if (!slide) {
      this.update()
      return
    }

    const box = area.getBoundingClientRect()
    const { direction, paddingInlineStart } = getComputedStyle(area)
    const padding = Number.parseFloat(paddingInlineStart) || 0
    area.scrollLeft +=
      direction === 'rtl'
        ? slide.right - (box.right - padding)
        : slide.left - (box.left + padding)
    // At the end, the area cannot scroll far enough, and there is no event if it did not move.
    this.update()
  }
}

/** One slide, directly inside an `hn-carousel`. */
@Component({
  selector: 'hn-carousel-slide',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-carousel-slide',
    role: 'group',
    '[attr.aria-label]': 'position()',
    '[attr.aria-roledescription]': 'carousel.allTexts().slide',
  },
})
export class HnCarouselSlide {
  protected readonly carousel = inject(HnCarousel)
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  protected readonly position = computed(() => {
    const slides = this.carousel.slides()
    const number = slides.indexOf(this) + 1
    return this.carousel.allTexts().position(number, number, slides.length)
  })
}
