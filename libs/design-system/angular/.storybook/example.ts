import type { Type } from '@angular/core'
import { moduleMetadata } from '@storybook/angular-vite'

/**
 * The parts of a story that shows a component from an `examples` directory. The file of
 * the component is the example code.
 */
export function example(component: Type<unknown>, code: string) {
  return {
    decorators: [moduleMetadata({ imports: [component] })],
    parameters: { docs: { source: { code, language: 'ts' } } },
  }
}

/** The text that `aria-describedby` points to, in the order of the ids. */
export function description(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent?.trim())
    .join(' ')
}
