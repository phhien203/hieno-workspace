'use client'
import type { Dialog } from '@base-ui/react/dialog'
import '@hieno/styles/drawer.css'
import '@hieno/tokens/tokens.css'
import {
  type PointerEvent,
  type RefObject,
  createContext,
  use,
  useMemo,
  useRef,
} from 'react'
import {
  DialogPanel,
  DialogRoot,
  type HnDialogContentProps,
  type HnDialogProps,
} from '../dialog/dialog'
import { cx } from '../shared'

/** How much of its height people have to drag a drawer down to close it. */
const CLOSE_DISTANCE = 0.25

interface DrawerContextValue {
  readonly dismissible: boolean
  readonly actionsRef: RefObject<Dialog.Root.Actions | null>
}

const DrawerContext = createContext<DrawerContextValue>({
  dismissible: true,
  actionsRef: { current: null },
})

export interface HnDrawerProps extends HnDialogProps {
  /**
   * Whether people can close it with the button in the corner, with Escape, by dragging it
   * and with a press outside. If not, the actions have to close it.
   */
  dismissible?: boolean
}

/**
 * A dialog at the bottom of the window, which people can also close by dragging it down. Its
 * other parts are those of `HnDialog`.
 */
export function HnDrawer({ dismissible = true, ...props }: HnDrawerProps) {
  const actionsRef = useRef<Dialog.Root.Actions>(null)
  const context = useMemo(() => ({ dismissible, actionsRef }), [dismissible])
  return (
    <DrawerContext value={context}>
      <DialogRoot
        {...props}
        actionsRef={actionsRef}
        closesOutside
        dismissible={dismissible}
      />
    </DrawerContext>
  )
}

export type HnDrawerContentProps = Omit<HnDialogContentProps, 'variant'>

/** The panel. It holds a header, a body and actions of `HnDialog`. */
export function HnDrawerContent({
  className,
  children,
  ...props
}: HnDrawerContentProps) {
  const { dismissible } = use(DrawerContext)
  return (
    <DialogPanel
      {...props}
      side="bottom"
      className={cx('hn-drawer', className)}
    >
      {dismissible && <Handle />}
      {children}
    </DialogPanel>
  )
}

function Handle() {
  const { actionsRef } = use(DrawerContext)
  const drag = useRef<{ panel: HTMLElement; start: number }>(null)

  const letGo = () => {
    drag.current?.panel.style.removeProperty('translate')
    drag.current = null
  }

  return (
    <div
      className="hn-drawer-handle"
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        const handle = event.currentTarget
        const panel = handle.closest<HTMLElement>('.hn-drawer')
        if (event.button !== 0 || !panel) return
        handle.setPointerCapture(event.pointerId)
        drag.current = { panel, start: event.clientY }
      }}
      onPointerMove={({ clientY }) => {
        if (!drag.current) return
        const { panel, start } = drag.current
        panel.style.translate = `0 ${Math.max(0, clientY - start)}px`
      }}
      onPointerUp={({ clientY }) => {
        if (!drag.current) return
        const { panel, start } = drag.current
        const isFar = clientY - start > panel.offsetHeight * CLOSE_DISTANCE
        letGo()
        if (isFar) actionsRef.current?.close()
      }}
      onPointerCancel={letGo}
    />
  )
}
