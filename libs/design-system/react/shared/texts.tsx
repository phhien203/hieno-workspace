'use client'
import { type ReactNode, createContext, use, useMemo } from 'react'

/** The props of a provider of built-in texts. */
export interface HnTextsProviderProps<Texts extends object> {
  /** The texts to replace. The others stay the same. */
  texts: Partial<Texts>
  children?: ReactNode
}

/**
 * The built-in texts of a component. An app replaces them for a part of the page with the
 * provider, and for one component with its `texts`.
 *
 * @internal
 */
export function createTexts<Texts extends object>(english: Texts) {
  const Context = createContext(english)

  function Provider({ texts, children }: HnTextsProviderProps<Texts>) {
    const outer = use(Context)
    const merged = useMemo(() => ({ ...outer, ...texts }), [outer, texts])
    return <Context value={merged}>{children}</Context>
  }

  function useTexts(own?: Partial<Texts>): Texts {
    const shared = use(Context)
    return own ? { ...shared, ...own } : shared
  }

  return [Provider, useTexts] as const
}
