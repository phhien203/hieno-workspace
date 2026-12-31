import { Location } from '@angular/common'
import {
  Component,
  ElementRef,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core'
import { DomSanitizer } from '@angular/platform-browser'
import { Router } from '@angular/router'
import type { Brand } from '@property/api-contract'
import {
  CurrentTenant,
  sendPreviewBrand,
  wantsPreviewBrand,
} from '@property/tenancy'

/**
 * Shows the app itself with a brand that is not published. It is a frame, because the tokens of a
 * brand belong to a whole document. People can only look at it.
 */
@Component({
  selector: 'property-brand-preview-frame',
  template: `<iframe #frame inert title="Preview" [src]="address"></iframe>`,
  styles: `
    iframe {
      block-size: 34rem;
      border: var(--hn-divider-width) solid var(--hn-color-border);
      box-sizing: border-box;
      display: block;
      inline-size: 100%;
    }
  `,
  host: { '(window:message)': 'answer($event)' },
})
export class BrandPreviewFrame {
  readonly brand = input.required<Brand>()

  private readonly frame =
    viewChild.required<ElementRef<HTMLIFrameElement>>('frame')
  private readonly isListening = signal(false)

  // Our own address, not one that people give us.
  protected readonly address = inject(
    DomSanitizer,
  ).bypassSecurityTrustResourceUrl(
    inject(Location).prepareExternalUrl(
      inject(Router).serializeUrl(
        inject(Router).createUrlTree(inject(CurrentTenant).link('buildings')),
      ),
    ),
  )

  constructor() {
    effect(() => {
      const brand = this.brand()
      if (this.isListening()) sendPreviewBrand(this.window(), brand)
    })
  }

  protected answer(event: MessageEvent) {
    if (!wantsPreviewBrand(event, this.window())) return

    this.isListening.set(true)
    sendPreviewBrand(this.window(), this.brand())
  }

  private window(): Window | null {
    return this.frame().nativeElement.contentWindow
  }
}
