'use client'
import '@hieno/styles/tabs.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type KeyboardEvent,
  type RefObject,
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  ScrollButtons,
  cx,
  useControllable,
  useIsomorphicLayoutEffect,
  useMergedRefs,
  useScrollable,
} from '../shared'

// The tabs of Base UI are not used here. They hide the closed panels from the search of the
// browser, and have no native disabled state. ADR 0009 has the other reasons.

interface TabInfo {
  readonly value: string
  readonly disabled: boolean
  readonly element: HTMLElement
}

interface TabsContextValue {
  /** The value of the tab that is open. */
  readonly current: string | undefined
  readonly tabs: readonly TabInfo[]
  readonly open: (value: string) => void
  /** Adds a tab, and returns a function that removes it. */
  readonly register: (tab: TabInfo) => () => void
  readonly panelId: (value: string) => string
}

const TabsContext = createContext<TabsContextValue | undefined>(undefined)

function useTabs() {
  const context = use(TabsContext)
  if (!context) throw new Error('The parts of tabs need an HnTabs around them.')
  return context
}

const byPlace = (a: TabInfo, b: TabInfo) =>
  a.element.compareDocumentPosition(b.element) &
  Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1

/** The size of the tabs. */
export type HnTabsSize = 'small' | 'medium'

export interface HnTabsProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue'
> {
  /** The value of the tab that is open, when the app decides. */
  value?: string
  /**
   * The value of the tab that is open at first, when the app does not decide. Without it, the
   * first tab opens when the app starts in the browser.
   */
  defaultValue?: string
  /** Runs when people open a tab. */
  onValueChange?: (value: string) => void
  /** The size. */
  size?: HnTabsSize
}

/** Shows one of several contents, which people choose with a row of tabs. */
export function HnTabs({
  value: controlledValue,
  defaultValue,
  onValueChange,
  size = 'medium',
  className,
  ...props
}: HnTabsProps) {
  const id = useId()
  const [value, setValue] = useControllable<string | undefined>(
    controlledValue,
    defaultValue,
    onValueChange as (value: string | undefined) => void,
  )
  const [tabs, setTabs] = useState<readonly TabInfo[]>([])

  const register = useCallback((tab: TabInfo) => {
    setTabs((others) => [...others, tab].sort(byPlace))
    return () => setTabs((all) => all.filter((other) => other !== tab))
  }, [])

  // The first tab, when `value` is not a tab that people can open. The server does not know
  // the tabs, and trusts the value.
  const enabled = tabs.filter((tab) => !tab.disabled)
  const current =
    tabs.length === 0
      ? value
      : (enabled.find((tab) => tab.value === value) ?? enabled[0])?.value

  const context = useMemo(
    () => ({
      current,
      tabs,
      open: setValue,
      register,
      // An id cannot have a space, and a value can.
      panelId: (value: string) => `${id}-${encodeURIComponent(value)}`,
    }),
    [current, id, register, setValue, tabs],
  )

  return (
    <TabsContext value={context}>
      <div
        {...props}
        data-slot="tabs"
        data-size={size}
        className={cx('hn-tabs', className)}
      />
    </TabsContext>
  )
}

export type HnTabsListProps = ComponentProps<'div'>

/** The row of tabs. Give it an `aria-label`. It scrolls when the tabs do not fit. */
export function HnTabsList({
  className,
  onKeyDown,
  ref,
  ...props
}: HnTabsListProps) {
  const { current, tabs } = useTabs()
  const area = useScrollable(false)
  const { reveal } = area

  useEffect(() => {
    const tab = tabs.find(({ value }) => value === current)
    if (tab) reveal(tab.element)
  }, [current, reveal, tabs])

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

    const list = event.currentTarget
    const buttons = [
      ...list.querySelectorAll<HTMLButtonElement>('[role=tab]:not(:disabled)'),
    ]
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (index < 0) return
    // The direction of the text around the tabs, which can differ from that of the page.
    const forward = getComputedStyle(list).direction === 'rtl' ? -1 : 1
    const next = {
      ArrowRight: index + forward,
      ArrowLeft: index - forward,
      Home: 0,
      End: -1,
    }[event.key]
    if (next === undefined) return

    event.preventDefault()
    const button = buttons.at(next % buttons.length)
    button?.focus()
    button?.click()
  }

  return (
    <div className="hn-tabs-bar">
      <div className="hn-tabs-scroll" {...area.props}>
        <div
          {...props}
          ref={ref}
          data-slot="tabs-list"
          className={cx('hn-tabs-list', className)}
          role="tablist"
          onKeyDown={moveFocus}
        />
      </div>
      <ScrollButtons area={area} />
    </div>
  )
}

export interface HnTabsTabProps extends Omit<ComponentProps<'button'>, 'id'> {
  /** What `value` of the tabs is while this tab is open. */
  value: string
  /** Whether people cannot open the tab. */
  disabled?: boolean
}

/** A tab. Its panel has the same `value`. */
export function HnTabsTab({
  value,
  disabled = false,
  className,
  onClick,
  ref,
  ...props
}: HnTabsTabProps) {
  const { current, open, panelId, register } = useTabs()
  const element = useRef<HTMLButtonElement>(null)
  const isOpen = current === value

  useIsomorphicLayoutEffect(() => {
    if (!element.current) return
    return register({ value, disabled, element: element.current })
  }, [disabled, register, value])

  return (
    <button
      type="button"
      {...props}
      ref={useMergedRefs(element, ref)}
      data-slot="tabs-tab"
      className={cx('hn-tabs-tab', className)}
      role="tab"
      aria-controls={panelId(value)}
      aria-selected={isOpen}
      disabled={disabled}
      id={`${panelId(value)}-tab`}
      tabIndex={isOpen ? 0 : -1}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !isOpen) open(value)
      }}
    />
  )
}

/** Lets the browser find texts in a closed panel, and opens it when that happens. */
function useFindable(
  ref: RefObject<HTMLElement | null>,
  isFindable: boolean,
  onFound: () => void,
) {
  const latest = useRef(onFound)
  useEffect(() => {
    latest.current = onFound
  })
  useIsomorphicLayoutEffect(() => {
    const element = ref.current
    if (!element || !isFindable) return
    // React knows neither this value nor this event.
    element.setAttribute('hidden', 'until-found')
    const onMatch = () => latest.current()
    element.addEventListener('beforematch', onMatch)
    return () => {
      element.removeEventListener('beforematch', onMatch)
      if (element.hidden) element.setAttribute('hidden', '')
    }
  }, [isFindable, ref])
}

export interface HnTabsPanelProps extends Omit<ComponentProps<'div'>, 'id'> {
  /** The `value` of its tab. */
  value: string
}

/** The content of a tab. */
export function HnTabsPanel({
  value,
  className,
  ref,
  ...props
}: HnTabsPanelProps) {
  const { current, open, panelId, tabs } = useTabs()
  const element = useRef<HTMLDivElement>(null)
  const isOpen = current === value
  const isDisabled = tabs.some((tab) => tab.value === value && tab.disabled)
  useFindable(element, !isOpen && !isDisabled, () => open(value))

  // The browser still shows a closed panel to screen readers and the keyboard, but empty.
  const whileOpen = isOpen && {
    role: 'tabpanel',
    tabIndex: 0,
    'aria-labelledby': `${panelId(value)}-tab`,
  }
  return (
    <div
      {...props}
      {...whileOpen}
      ref={useMergedRefs(element, ref)}
      data-slot="tabs-panel"
      className={cx('hn-tabs-panel', className)}
      hidden={!isOpen}
      id={panelId(value)}
    />
  )
}
