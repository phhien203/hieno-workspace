'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnMessageScroller`. */
export interface HnMessageScrollerTexts {
  /** The name of the area, for screen readers. */
  readonly name: string
  /** The button that goes to the latest message. */
  readonly latest: string
}

/** Replaces built-in texts of every `HnMessageScroller` inside it. */
export const [HnMessageScrollerTextsProvider, useMessageScrollerTexts] =
  createTexts<HnMessageScrollerTexts>({
    name: 'Messages',
    latest: 'Latest message',
  })
