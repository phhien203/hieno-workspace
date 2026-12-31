import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  type OnInit,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  numberAttribute,
} from '@angular/core'
import { HnScrollable } from '@hieno/angular/shared'

/** Whether the panels are next to each other or below each other. */
export type HnResizableOrientation = 'horizontal' | 'vertical'

/** How far an arrow key moves the handle, in per cent. */
const STEP = 5

/** How far the pointer can move during a press, in pixels. */
const PRESS_DISTANCE = 3

let nextId = 0

/**
 * Two panels with a handle between them, which changes how they share the space.
 *
 * @import import { HnResizable, HnResizableEnd, HnResizableStart } from '@hieno/angular/resizable'
 */
@Component({
  selector: 'hn-resizable',
  imports: [HnScrollable],
  template: `
    <div class="hn-resizable-panel" hnScrollable [id]="id">
      <ng-content select="[hnResizableStart]" />
    </div>
    <div
      class="hn-resizable-handle"
      role="separator"
      tabindex="0"
      [attr.aria-controls]="id"
      [attr.aria-label]="label()"
      [attr.aria-orientation]="
        orientation() === 'horizontal' ? 'vertical' : 'horizontal'
      "
      [attr.aria-valuemax]="max()"
      [attr.aria-valuemin]="min()"
      [attr.aria-valuenow]="rounded()"
      (keydown)="onKeydown($event)"
      (pointercancel)="drag = undefined"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp()"
    ></div>
    <div class="hn-resizable-panel" hnScrollable>
      <ng-content select="[hnResizableEnd]" />
    </div>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/resizable.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'hn-resizable',
    '[attr.data-orientation]': 'orientation()',
    '[style.--hn-resizable-size]': 'current()',
  },
})
export class HnResizable implements OnInit {
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly id = `hn-resizable-${nextId++}`

  /** What the handle changes, such as "Width of the list". */
  readonly label = input.required<string>()

  /** The size of the first panel, in per cent. Use `[(size)]` to follow it. */
  readonly size = model(50)

  /** The smallest size of the first panel, in per cent. */
  readonly min = input(10, { transform: numberAttribute })

  /** The largest size of the first panel, in per cent. */
  readonly max = input(90, { transform: numberAttribute })

  /** Whether the panels are next to each other or below each other. */
  readonly orientation = input<HnResizableOrientation>('horizontal')

  protected readonly current = computed(() => this.limit(this.size()))
  protected readonly rounded = computed(() => Math.round(this.current()))

  private initial = 0
  protected drag?: { x: number; y: number; hasMoved: boolean }

  ngOnInit() {
    this.initial = this.current()
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return

    const forward = this.isRightToLeft() ? -STEP : STEP
    const steps: Partial<Record<string, number>> =
      this.orientation() === 'horizontal'
        ? { ArrowLeft: -forward, ArrowRight: forward }
        : { ArrowUp: -STEP, ArrowDown: STEP }
    const step = { ...steps, Home: -100, End: 100 }[event.key]
    if (step === undefined) return

    event.preventDefault()
    this.size.set(this.limit(this.current() + step))
  }

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return

    const handle = event.currentTarget as HTMLElement
    handle.setPointerCapture(event.pointerId)
    this.drag = { x: event.clientX, y: event.clientY, hasMoved: false }
  }

  protected onPointerMove({ clientX, clientY }: PointerEvent) {
    const { drag } = this
    if (!drag) return

    drag.hasMoved ||=
      Math.hypot(clientX - drag.x, clientY - drag.y) > PRESS_DISTANCE
    if (!drag.hasMoved) return

    const box = this.host.getBoundingClientRect()
    const isHorizontal = this.orientation() === 'horizontal'
    const share = isHorizontal
      ? (clientX - box.left) / box.width
      : (clientY - box.top) / box.height
    const isMirrored = isHorizontal && this.isRightToLeft()
    this.size.set(this.limit(100 * (isMirrored ? 1 - share : share)))
  }

  // Not everybody can drag. A press goes to the next of three sizes: the first one, the
  // largest and the smallest.
  protected onPointerUp() {
    const { drag } = this
    this.drag = undefined
    if (!drag || drag.hasMoved) return

    const sizes = [this.min(), this.initial, this.max()].sort((a, b) => a - b)
    this.size.set(sizes.find((size) => size > this.current() + 1) ?? this.min())
  }

  private limit(size: number) {
    return Math.min(this.max(), Math.max(this.min(), size))
  }

  private isRightToLeft() {
    return getComputedStyle(this.host).direction === 'rtl'
  }
}

/** The first panel. `size` is about this one. */
@Directive({ selector: '[hnResizableStart]' })
export class HnResizableStart {}

/** The second panel, which gets the rest of the space. */
@Directive({ selector: '[hnResizableEnd]' })
export class HnResizableEnd {}
