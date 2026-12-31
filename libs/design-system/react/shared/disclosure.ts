'use client'
import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
} from 'react'

/**
 * Closes a panel when people are done with it. The element holds the panel and its button,
 * which has `aria-expanded` and `aria-controls`. A panel that covers the page also closes when
 * people go somewhere else; the CSS decides whether it does.
 *
 * Spread the result on the element.
 *
 * @internal
 */
export function useDisclosure<Host extends HTMLElement = HTMLDivElement>(
  open: boolean,
  onClose: () => void,
  panelId: string,
) {
  const ref = useRef<Host>(null)
  const latest = useRef({ open, onClose, panelId })
  useEffect(() => {
    latest.current = { open, onClose, panelId }
  })

  const panel = () =>
    ref.current?.querySelector(`[id="${latest.current.panelId}"]`)

  const closeUnlessInside = (target: EventTarget | null) => {
    if (!latest.current.open || ref.current?.contains(target as Node | null)) {
      return
    }
    const element = panel()
    if (element && getComputedStyle(element).position === 'absolute') {
      latest.current.onClose()
    }
  }

  const close = () => {
    latest.current.onClose()
    // Focus would be lost with the panel.
    ref.current
      ?.querySelector<HTMLElement>(
        `[aria-controls="${latest.current.panelId}"]`,
      )
      ?.focus()
  }

  useEffect(() => {
    const onPointerDown = ({ target }: Event) => closeUnlessInside(target)
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
    // Everything that it reads is in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    ref,
    onClick({ target }: MouseEvent) {
      const choice = (target as Element).closest('a, [data-closes]')
      if (choice && open && panel()?.contains(choice)) close()
    },
    onBlur({ relatedTarget }: FocusEvent) {
      // Without a new target, the window lost focus or people pressed a text.
      if (relatedTarget) closeUnlessInside(relatedTarget)
    },
    onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !open) return
      // Escape closes only the innermost panel.
      event.stopPropagation()
      close()
    },
  }
}
