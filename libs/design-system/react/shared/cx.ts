import type { CSSProperties } from 'react'

/** Joins class names, and leaves out those that are not there. @internal */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ')
}

/** An empty data attribute while something is true, and none otherwise. @internal */
export function flag(value: boolean | undefined): '' | undefined {
  return value ? '' : undefined
}

/**
 * The props of a part from Base UI. Its class and style are never functions, because the styles depend on
 * attributes and never on the state of Base UI. @internal
 */
export type PartProps<Props> = Omit<Props, 'className' | 'style'> & {
  className?: string
  style?: CSSProperties
}
