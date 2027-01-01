import {
  DOCUMENT,
  DestroyRef,
  Service,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core'
import type { Brand } from '@property/api-contract'
import { receivePreviewBrand } from './brand-preview'
import { CurrentTenant } from '../tenant/current-tenant'
import { SessionStore } from '../session/session-store'

type Step = 'color' | 'colorDark' | 'colorMediumLight' | 'colorLight'

// The Primitive Tokens of the Brand. Every Role Token that shows the brand points to one of them.
const TOKENS: Record<string, Step> = {
  '--hn-color-brand': 'color',
  '--hn-color-brand-dark': 'colorDark',
  '--hn-color-brand-medium-light': 'colorMediumLight',
  '--hn-color-brand-light': 'colorLight',
}

/**
 * Shows the brand of the current company for as long as its pages are open. The tokens have to be
 * on the root element, because the Role Tokens get their value there.
 */
@Service({ autoProvided: false })
export class TenantBrand {
  private readonly tenant = inject(CurrentTenant).tenant
  private readonly session = inject(SessionStore)
  private readonly preview = signal<Brand | undefined>(undefined)

  readonly brand = computed(
    () =>
      this.preview() ??
      this.session.membershipOf(this.tenant.slug)?.tenant.brand ??
      this.tenant.brand,
  )

  constructor() {
    const document = inject(DOCUMENT)
    const { style } = document.documentElement
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    const defaultIcon = icon?.href

    effect(() => {
      const brand = this.brand()
      for (const [token, step] of Object.entries(TOKENS)) {
        style.setProperty(token, brand[step])
      }
      if (icon) icon.href = brand.logoUrl
    })

    const stopPreview = receivePreviewBrand((brand) => this.preview.set(brand))
    inject(DestroyRef).onDestroy(() => {
      stopPreview()
      for (const token of Object.keys(TOKENS)) style.removeProperty(token)
      if (icon && defaultIcon) icon.href = defaultIcon
    })
  }
}
