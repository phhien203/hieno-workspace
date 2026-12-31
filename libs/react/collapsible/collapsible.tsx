'use client'
import { Collapsible } from '@base-ui/react/collapsible'
import '@hieno/styles/collapsible.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  createContext,
  use,
  useId,
  useMemo,
  useState,
} from 'react'
import {
  type PartProps,
  cx,
  useControllable,
  useIsomorphicLayoutEffect,
} from '../shared'

const ContentIdContext = createContext<{
  readonly id: string
  readonly setId: Dispatch<SetStateAction<string | undefined>>
}>({ id: '', setId: () => undefined })

export interface HnCollapsibleProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** Whether people see the content, when the app decides. */
  open?: boolean
  /** Whether people see the content at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when people show or hide it, also with the search of the browser. */
  onOpenChange?: (open: boolean) => void
  /** The parts. A function gets whether people see the content. */
  children?: ReactNode | ((open: boolean) => ReactNode)
}

/** Holds content that people show and hide, and the button for it. */
export function HnCollapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: HnCollapsibleProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const ownId = useId()
  const [appId, setId] = useState<string>()
  const context = useMemo(() => ({ id: appId ?? ownId, setId }), [appId, ownId])
  return (
    <ContentIdContext value={context}>
      <Collapsible.Root
        data-slot="collapsible"
        {...props}
        open={open}
        onOpenChange={(next) => setOpen(next)}
      >
        {typeof children === 'function' ? children(open) : children}
      </Collapsible.Root>
    </ContentIdContext>
  )
}

export type HnCollapsibleTriggerProps = PartProps<Collapsible.Trigger.Props>

/**
 * The button that shows and hides the content. It can be anywhere in the `HnCollapsible`. Use
 * `render` to give it an appearance.
 */
export function HnCollapsibleTrigger(props: HnCollapsibleTriggerProps) {
  const { id } = use(ContentIdContext)
  return (
    <Collapsible.Trigger
      data-slot="collapsible-trigger"
      {...props}
      aria-controls={id}
    />
  )
}

export type HnCollapsibleContentProps = ComponentProps<'div'>

/** The content. The search of the browser also finds it while it is hidden, and opens it. */
export function HnCollapsibleContent({
  id,
  className,
  ...props
}: HnCollapsibleContentProps) {
  const context = use(ContentIdContext)
  const { setId } = context
  useIsomorphicLayoutEffect(() => {
    setId(id)
    return () => setId(undefined)
  }, [id, setId])
  return (
    <Collapsible.Panel
      hiddenUntilFound
      {...props}
      id={id ?? context.id}
      data-slot="collapsible-content"
      className={cx('hn-collapsible', className)}
    />
  )
}
