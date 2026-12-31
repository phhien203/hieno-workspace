import { CdkContextMenuTrigger } from '@angular/cdk/menu'
import { Directive, ElementRef, forwardRef, inject } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import {
  HN_SURROUNDING_DIRECTION,
  HnMenuOrigin,
} from '@hieno/angular/dropdown-menu'

/**
 * Opens a menu where people press the right button of the mouse. Give it the
 * `<ng-template>` that holds the `hnMenu`. The same actions need a visible button too.
 *
 * @import import { HnContextMenuFor } from '@hieno/angular/context-menu'
 */
@Directive({
  selector: '[hnContextMenuFor]',
  hostDirectives: [
    {
      directive: CdkContextMenuTrigger,
      inputs: [
        'cdkContextMenuTriggerFor: hnContextMenuFor',
        'cdkContextMenuDisabled: disabled',
      ],
    },
  ],
  providers: [
    HN_SURROUNDING_DIRECTION,
    { provide: HnMenuOrigin, useExisting: forwardRef(() => HnContextMenuFor) },
  ],
})
export class HnContextMenuFor implements HnMenuOrigin {
  /** @internal */
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

  constructor() {
    const { ownerDocument } = this.element
    const trigger = inject(CdkContextMenuTrigger)
    let before: Element | null = null

    // The CDK gives focus back to a button, but does not know what had it here.
    trigger.opened.pipe(takeUntilDestroyed()).subscribe(() => {
      before = ownerDocument.activeElement
    })
    trigger.closed.pipe(takeUntilDestroyed()).subscribe(() => {
      if (ownerDocument.activeElement?.closest('[role=menu]')) {
        ;(before as HTMLElement | null)?.focus({ preventScroll: true })
      }
    })
  }

  /** @internal The text of the area is too long for a name. */
  menuName() {
    return null
  }
}
