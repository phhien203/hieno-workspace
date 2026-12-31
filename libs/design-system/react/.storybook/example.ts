/**
 * The parameters of a story that shows a component from an `examples` directory. The file of
 * the component is the example code.
 */
export function example(code: string) {
  return { parameters: { docs: { source: { code, language: 'tsx' } } } }
}

/** The text that `aria-describedby` points to, in the order of the ids. */
export function description(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent?.trim())
    .join(' ')
}
