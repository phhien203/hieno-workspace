import { InjectionToken, type Provider } from '@angular/core'
import { hnProvideTexts } from '@hieno/angular/field'

/** The built-in texts of `hn-notification`. Only screen readers use them. */
export interface HnNotificationTexts {
  /** The name of the button that closes it. */
  readonly close: string
  /** The name of a notification without a label. */
  readonly name: string
  /** The meaning of each icon. */
  readonly info: string
  readonly success: string
  readonly alert: string
  readonly error: string
}

const ENGLISH: HnNotificationTexts = {
  close: 'Close',
  name: 'Notification',
  info: 'Information',
  success: 'Success',
  alert: 'Warning',
  error: 'Error',
}

export const HN_NOTIFICATION_TEXTS = new InjectionToken<
  () => HnNotificationTexts
>('HN_NOTIFICATION_TEXTS', { factory: () => () => ENGLISH })

/**
 * Replaces built-in texts of every `hn-notification` in an app, route or component. Texts
 * that are left out stay in English. Pass a function that reads a signal when the language
 * can change while the app runs.
 */
export function hnProvideNotificationTexts(
  texts: Partial<HnNotificationTexts> | (() => Partial<HnNotificationTexts>),
): Provider {
  return hnProvideTexts(HN_NOTIFICATION_TEXTS, ENGLISH, texts)
}
