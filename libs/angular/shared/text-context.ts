import { computed } from '@angular/core'

/**
 * The direction and language of the text around an element. A panel at the end of the page
 * needs them, because it does not inherit them.
 *
 * @internal
 */
export function hnTextContext(element: () => HTMLElement) {
  return {
    direction: computed(() => getComputedStyle(element()).direction || null),
    language: computed(
      () => element().closest('[lang]')?.getAttribute('lang') ?? null,
    ),
  }
}
