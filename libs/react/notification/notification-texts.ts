'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnNotification`. Only screen readers use them. */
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

/** Replaces built-in texts of every notification inside it. */
export const [HnNotificationTextsProvider, useNotificationTexts] =
  createTexts<HnNotificationTexts>({
    close: 'Close',
    name: 'Notification',
    info: 'Information',
    success: 'Success',
    alert: 'Warning',
    error: 'Error',
  })
