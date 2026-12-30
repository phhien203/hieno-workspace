import { DOCUMENT, DestroyRef, Service, inject } from '@angular/core'
import type { Brand } from '@property/api-contract'
import { CurrentTenant } from './current-tenant'

// The Primitive Tokens of the Brand. Every Role Token that shows the brand points to one of them.
const TOKENS: Record<string, keyof Brand> = {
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
  constructor() {
    const { brand } = inject(CurrentTenant).tenant
    const document = inject(DOCUMENT)
    const { style } = document.documentElement
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    const defaultIcon = icon?.href

    for (const [token, step] of Object.entries(TOKENS)) {
      style.setProperty(token, brand[step])
    }
    if (icon) icon.href = brand.logoUrl

    inject(DestroyRef).onDestroy(() => {
      for (const token of Object.keys(TOKENS)) style.removeProperty(token)
      if (icon && defaultIcon) icon.href = defaultIcon
    })
  }
}
