import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  input,
  model,
} from '@angular/core'
import { HnDialog, type HnDialogTexts } from '@hieno/angular/dialog'

/** How much of its height people have to drag a drawer down to close it. */
const CLOSE_DISTANCE = 0.25

/**
 * A dialog at the bottom of the window, which people can also close by dragging it down. Put
 * its buttons in an element with `hnDialogActions`.
 *
 * @import import { HnDrawer } from '@hieno/angular/drawer'
 */
@Component({
  selector: 'hn-drawer',
  imports: [HnDialog],
  template: `
    <hn-dialog
      [closesOutside]="true"
      panelClass="hn-drawer"
      [aria-describedby]="describedBy()"
      [dismissible]="dismissible()"
      [heading]="heading()"
      [texts]="texts()"
      [(open)]="open"
    >
      @if (dismissible()) {
        <div
          class="hn-drawer-handle"
          ngProjectAs="[hnDialogHandle]"
          (pointercancel)="letGo()"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
        ></div>
      }
      <ng-content />
      <ng-content select="[hnDialogActions]" ngProjectAs="[hnDialogActions]" />
    </hn-dialog>
  `,
  styles: [
    `
      @import '@hieno/tokens/tokens.css';
    `,
    `
      @import '@hieno/styles/drawer.css';
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The static attribute of the app would stay on this element, which describes nothing.
  host: { class: 'hn-drawer-host', '[attr.aria-describedby]': 'null' },
})
export class HnDrawer {
  /** The heading, which is also the name of the drawer. */
  readonly heading = input.required<string>()

  /** Whether the drawer is open. Use `[(open)]`, because people can close it too. */
  readonly open = model(false)

  /**
   * Whether people can close it with the button in the corner, with Escape, by dragging it
   * and with a press outside. If not, the actions have to close it.
   */
  readonly dismissible = input(true, { transform: booleanAttribute })

  /** The id of a short text in the drawer. Screen readers say it after the heading. */
  readonly describedBy = input<string | null>(null, {
    alias: 'aria-describedby',
  })

  /** Built-in texts to replace in this component. The others stay the same. */
  readonly texts = input<Partial<HnDialogTexts>>({})

  private drag?: { panel: HTMLElement; start: number }

  protected onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return

    const handle = event.currentTarget as HTMLElement
    const panel = handle.closest<HTMLElement>('.hn-dialog')
    if (!panel) return

    handle.setPointerCapture(event.pointerId)
    this.drag = { panel, start: event.clientY }
  }

  protected onPointerMove({ clientY }: PointerEvent) {
    if (!this.drag) return

    const distance = Math.max(0, clientY - this.drag.start)
    this.drag.panel.style.translate = `0 ${distance}px`
  }

  protected onPointerUp({ clientY }: PointerEvent) {
    if (!this.drag) return

    const { panel, start } = this.drag
    if (clientY - start > panel.offsetHeight * CLOSE_DISTANCE) {
      this.drag = undefined
      this.open.set(false)
    } else {
      this.letGo()
    }
  }

  protected letGo() {
    this.drag?.panel.style.removeProperty('translate')
    this.drag = undefined
  }
}
