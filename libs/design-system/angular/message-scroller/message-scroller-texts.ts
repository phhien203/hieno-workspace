import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-message-scroller`. */
export interface HnMessageScrollerTexts {
  /** The name of the area, for screen readers. */
  readonly name: string
  /** The button that goes to the latest message. */
  readonly latest: string
}

const ENGLISH: HnMessageScrollerTexts = {
  name: 'Messages',
  latest: 'Latest message',
}

export const HN_MESSAGE_SCROLLER_TEXTS = new InjectionToken<
  () => HnMessageScrollerTexts
>('HN_MESSAGE_SCROLLER_TEXTS', { factory: () => () => ENGLISH })

/**
 * Replaces built-in texts of every `hn-message-scroller` in an app, route or component. Texts that are left
 * out stay in English. Pass a function that reads a signal when the language can change while
 * the app runs.
 */
export function hnProvideMessageScrollerTexts(
  texts:
    Partial<HnMessageScrollerTexts> | (() => Partial<HnMessageScrollerTexts>),
): Provider {
  return hnProvideTexts(HN_MESSAGE_SCROLLER_TEXTS, ENGLISH, texts)
}
