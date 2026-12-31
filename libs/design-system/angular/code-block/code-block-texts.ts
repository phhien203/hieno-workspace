import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-code-block`. */
export interface HnCodeBlockTexts {
  /** The button that copies the code. */
  readonly copy: string
  /** The name of that button for screen readers. It has to contain `copy`. */
  readonly copyName: (label: string, copy: string) => string
  /** After the code is on the clipboard. */
  readonly copied: string
  /** When the browser does not allow it. */
  readonly failed: string
}

const ENGLISH: HnCodeBlockTexts = {
  copy: 'Copy',
  copyName: (label, copy) => `${copy} ${label}`,
  copied: 'Copied',
  failed: 'Could not copy',
}

export const HN_CODE_BLOCK_TEXTS = new InjectionToken<() => HnCodeBlockTexts>(
  'HN_CODE_BLOCK_TEXTS',
  { factory: () => () => ENGLISH },
)

/**
 * Replaces built-in texts of every `hn-code-block` in an app, route or component. Texts that
 * are left out stay in English. Pass a function that reads a signal when the language can
 * change while the app runs.
 */
export function hnProvideCodeBlockTexts(
  texts: Partial<HnCodeBlockTexts> | (() => Partial<HnCodeBlockTexts>),
): Provider {
  return hnProvideTexts(HN_CODE_BLOCK_TEXTS, ENGLISH, texts)
}
