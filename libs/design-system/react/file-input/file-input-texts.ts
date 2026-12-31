'use client'
import { createTexts } from '../shared'

/** The built-in texts of `HnFileInput`. */
export interface HnFileInputTexts {
  /** The visible button. Screen readers use the native input instead. */
  readonly choose: string
  /** The visible button when people can choose several files. */
  readonly chooseSeveral: string
  /** Above the button in a drop area. */
  readonly drop: string
  /** The name of the button that removes a file. */
  readonly remove: (name: string) => string
  /** Screen readers say this after people add files. `count` is the number in the list. */
  readonly chosen: (count: number) => string
  /** Screen readers say this after people remove a file. */
  readonly removed: (name: string) => string
  /** `accept` is the native attribute, such as `.pdf, image/*`. */
  readonly wrongType: (name: string, accept: string) => string
  /** `limit` is the largest size, such as `5 MB`. */
  readonly tooLarge: (name: string, limit: string) => string
}

/** Replaces built-in texts of every `HnFileInput` inside it. */
export const [HnFileInputTextsProvider, useFileInputTexts] =
  createTexts<HnFileInputTexts>({
    choose: 'Choose a file',
    chooseSeveral: 'Choose files',
    drop: 'Drop files here, or',
    remove: (name) => `Remove ${name}`,
    chosen: (count) =>
      count === 1 ? '1 file chosen' : `${count} files chosen`,
    removed: (name) => `${name} removed`,
    wrongType: (name, accept) =>
      `${name} was not added. Choose a file of the type ${accept}.`,
    tooLarge: (name, limit) =>
      `${name} was not added. The file can be at most ${limit}.`,
  })
