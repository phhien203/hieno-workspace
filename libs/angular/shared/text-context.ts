/**
 * The direction and language of the text around an element. A panel at the end of the page
 * needs them, because it does not inherit them. They are read again on every use, because no
 * signal says that an attribute of the page has changed.
 *
 * @internal
 */
export function hnTextContext(element: () => HTMLElement) {
  return {
    direction: () => getComputedStyle(element()).direction || null,
    language: () => element().closest('[lang]')?.getAttribute('lang') ?? null,
  }
}
