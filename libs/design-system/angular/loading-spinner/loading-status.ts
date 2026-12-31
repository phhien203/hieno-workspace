import { DOCUMENT, Injectable, type OnDestroy, inject } from '@angular/core'

// The styles of the spinner go away with the last one, a moment before this region.
const HIDDEN: Partial<CSSStyleDeclaration> = {
  blockSize: '1px',
  clipPath: 'inset(50%)',
  inlineSize: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
}

/**
 * One live region for every spinner on the page. A spinner cannot have its own, because
 * screen readers say nothing about a region that goes away.
 */
@Injectable({ providedIn: 'root' })
export class HnLoadingStatus implements OnDestroy {
  private readonly document = inject(DOCUMENT)
  private region?: HTMLElement
  private timer?: ReturnType<typeof setTimeout>
  private spinners = 0

  start(text: string) {
    this.spinners++
    this.region ??= this.createRegion()
    this.say(text)
  }

  stop(text: string) {
    this.spinners--
    if (this.spinners > 0) return

    this.say(text, () => {
      this.timer = setTimeout(() => this.removeRegion(), 1000)
    })
  }

  ngOnDestroy() {
    this.removeRegion()
  }

  private removeRegion() {
    clearTimeout(this.timer)
    this.region?.remove()
    this.region = undefined
  }

  // Later, because screen readers notice a change only in a region that they know.
  private say(text: string, then?: () => void) {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      if (this.region) this.region.textContent = text
      then?.()
    }, 100)
  }

  private createRegion(): HTMLElement {
    const region = this.document.createElement('div')
    region.className = 'hn-loading-status'
    Object.assign(region.style, HIDDEN)
    region.setAttribute('role', 'status')
    // An open dialog hides everything around it, except elements with this attribute.
    region.setAttribute('aria-live', 'polite')
    this.document.body.append(region)
    return region
  }
}
