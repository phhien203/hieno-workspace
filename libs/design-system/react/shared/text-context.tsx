'use client'
import { DirectionProvider } from '@base-ui/react/direction-provider'
import {
  type ReactNode,
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
} from 'react'

interface TextContext {
  dir?: 'ltr' | 'rtl'
  lang?: string
}

const Context = createContext<{
  value: TextContext
  read: (element: Element | null) => void
}>({ value: {}, read: () => undefined })

/**
 * Knows the direction and language of the text around a control that opens a panel. The panel
 * is at the end of the page, so it does not inherit them. The arrow keys of Base UI follow the
 * direction too. Place it around the root of the Base UI component.
 *
 * @internal
 */
export function TextContextProvider({ children }: { children?: ReactNode }) {
  const [value, setValue] = useState<TextContext>({})

  const read = useCallback((element: Element | null) => {
    if (!element) return
    const dir = getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr'
    const lang = element.closest('[lang]')?.getAttribute('lang') ?? undefined
    setValue((last) =>
      last.dir === dir && last.lang === lang ? last : { dir, lang },
    )
  }, [])

  const context = useMemo(() => ({ value, read }), [value, read])
  return (
    <Context value={context}>
      <DirectionProvider direction={value.dir ?? 'ltr'}>
        {children}
      </DirectionProvider>
    </Context>
  )
}

/** The `dir` and `lang` for a panel at the end of the page. @internal */
export function useTextContext(): TextContext {
  return use(Context).value
}

/**
 * A ref for an element that is in the place of the control, such as the trigger or a
 * `TextContextMarker`. Use it with `useMergedRefs`, or as the `ref` of the element.
 *
 * @internal
 */
export function useTextContextRef() {
  return use(Context).read
}

/** Reads the context where a panel is in the code, for panels without a trigger. @internal */
export function TextContextMarker({ className }: { className?: string }) {
  return <span ref={useTextContextRef()} className={className} hidden />
}
