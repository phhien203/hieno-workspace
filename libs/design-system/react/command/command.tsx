'use client'
import '@hieno/styles/command.css'
import '@hieno/styles/input.css'
import '@hieno/styles/option-list.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type KeyboardEvent,
  type Ref,
  createContext,
  use,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cx, flag, useIsomorphicLayoutEffect } from '../shared'
import { type HnCommandTexts, useCommandTexts } from './command-texts'

/** What the search found. Before the first search, everything is visible. */
interface Found {
  /** The ids of the commands and groups that people see. */
  readonly visible?: readonly string[]
  /** The number of commands that match. */
  readonly count: number
  /** The id of the command that Enter chooses. */
  readonly active?: string
}

const NOTHING: Found = { count: 0 }

interface CommandContextValue {
  readonly found: Found
  readonly setActive: (id: string) => void
  /** Starts again after people choose a command. */
  readonly finish: () => void
  /** Searches again, because an item changed. */
  readonly refresh: () => void
}

const CommandContext = createContext<CommandContextValue>({
  found: NOTHING,
  setActive: () => undefined,
  finish: () => undefined,
  refresh: () => undefined,
})

/** Without case and accents, so that people find a word without its special letters. */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const isDisabled = (item: Element) =>
  item.getAttribute('aria-disabled') === 'true'

const all = (list: Element, role: string) => [
  ...list.querySelectorAll<HTMLElement>(`[role=${role}]`),
]

/** The commands that match, in the order of the page. */
function matching(list: Element, search: string) {
  const words = simplify(search).split(/\s+/).filter(Boolean)
  return all(list, 'option').filter((item) => {
    const text = simplify(`${item.textContent} ${item.dataset['keywords']}`)
    return words.every((word) => text.includes(word))
  })
}

export interface HnCommandProps extends Omit<
  ComponentProps<'div'>,
  'placeholder'
> {
  /** The name of the search box and the list, such as "Commands". */
  label: string
  /** An example of what people can type. */
  placeholder?: string
  /** The search box, for example to give it focus when a dialog opens. */
  inputRef?: Ref<HTMLInputElement>
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnCommandTexts>
}

/**
 * A list of commands with a search box, for people who know what they want to do. Often it is in a
 * dialog.
 *
 * The Combobox of Base UI does not fit, because its arrow keys also stop on disabled commands, and
 * on those that the search hides. They have to stay on the page, because the search reads them.
 */
export function HnCommand({
  label,
  placeholder,
  inputRef,
  texts,
  className,
  children,
  ...props
}: HnCommandProps) {
  const { results } = useCommandTexts(texts)
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const [search, setSearch] = useState('')
  const [found, setFound] = useState(NOTHING)
  const lastSearch = useRef(search)

  const find = useCallback((query: string) => {
    const list = listRef.current
    if (!list) return
    const isNew = lastSearch.current !== query
    lastSearch.current = query
    const items = matching(list, query)
    const choices = items.filter((item) => !isDisabled(item))
    const groups = all(list, 'group').filter((group) =>
      items.some((item) => group.contains(item)),
    )
    setFound((last) => {
      const isKept = !isNew && choices.some((item) => item.id === last.active)
      const next: Found = {
        visible: [...items, ...groups].map(({ id }) => id),
        count: items.length,
        active: isKept ? last.active : choices[0]?.id,
      }
      return JSON.stringify(next) === JSON.stringify(last) ? last : next
    })
  }, [])

  // The commands can change with every render.
  useIsomorphicLayoutEffect(() => find(search))

  // Another search makes the first command active, so the list goes back to it.
  useIsomorphicLayoutEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0
  }, [search])

  const isWaiting = useRef(false)
  const refresh = useCallback(() => {
    if (isWaiting.current) return
    isWaiting.current = true
    queueMicrotask(() => {
      isWaiting.current = false
      find(lastSearch.current)
    })
  }, [find])

  const context = useMemo<CommandContextValue>(
    () => ({
      found,
      refresh,
      setActive: (active) => setFound((last) => ({ ...last, active })),
      finish: () => setSearch(''),
    }),
    [found, refresh],
  )

  const onKeyDown = (event: KeyboardEvent) => {
    const list = listRef.current
    if (event.nativeEvent.isComposing || !list) return

    // Without a match, Enter would send a form around it.
    if (event.key === 'Enter') event.preventDefault()
    const choices = matching(list, search).filter((item) => !isDisabled(item))
    const index = choices.findIndex((item) => item.id === found.active)
    const active = choices[index]
    if (!active) return

    if (event.key === 'Enter') {
      active.click()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = choices.at((index + step) % choices.length)
      if (!next) return
      context.setActive(next.id)
      next.scrollIntoView({ block: 'nearest' })
    }
  }

  return (
    <CommandContext value={context}>
      <div
        {...props}
        data-slot="command"
        className={cx('hn-command', className)}
      >
        <input
          ref={inputRef}
          className="hn-input hn-command-input"
          type="text"
          role="combobox"
          aria-activedescendant={found.active}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded="true"
          aria-label={label}
          autoComplete="off"
          placeholder={placeholder}
          spellCheck={false}
          value={search}
          onChange={({ target }) => setSearch(target.value)}
          onKeyDown={onKeyDown}
        />
        <p className="hn-command-results" role="status">
          {search.trim() && results(found.count)}
        </p>
        <div
          ref={listRef}
          id={listId}
          className="hn-option-list"
          role="listbox"
          aria-label={label}
          // Focus stays in the search box, which points to the active command.
          onMouseDown={(event) => event.preventDefault()}
        >
          {children}
        </div>
      </div>
    </CommandContext>
  )
}

export interface HnCommandItemProps extends Omit<ComponentProps<'div'>, 'id'> {
  /** Runs when people choose it. */
  onChoose?: () => void
  /** Other words that find it, such as "profile" for "Settings". */
  keywords?: string
  /** Whether people cannot choose it. */
  disabled?: boolean
}

/** Something that people can do. A shortcut in a `<kbd>` goes to its end. */
export function HnCommandItem({
  onChoose,
  keywords = '',
  disabled = false,
  className,
  onClick,
  onMouseMove,
  ...props
}: HnCommandItemProps) {
  const id = useId()
  const { found, setActive, finish, refresh } = use(CommandContext)
  const isActive = found.active === id

  // What people read can change without a render of the command around it.
  useIsomorphicLayoutEffect(() => {
    refresh()
    return refresh
  })

  return (
    <div
      {...props}
      id={id}
      data-slot="command-item"
      // It looks like a suggestion, which is never a chosen option.
      className={cx('hn-option hn-suggestion hn-command-item', className)}
      role="option"
      aria-disabled={disabled || undefined}
      aria-selected={isActive}
      data-hidden={flag(found.visible && !found.visible.includes(id))}
      data-highlighted={flag(isActive)}
      data-keywords={keywords}
      onClick={(event) => {
        if (disabled) return
        onClick?.(event)
        finish()
        onChoose?.()
      }}
      // Not when the list scrolls under a pointer that does not move.
      onMouseMove={(event) => {
        onMouseMove?.(event)
        if (!disabled && !isActive) setActive(id)
      }}
    />
  )
}

export interface HnCommandGroupProps extends Omit<ComponentProps<'div'>, 'id'> {
  /** What the commands have in common. */
  label: string
}

/** Commands that belong together under a label. It is hidden when none of them matches. */
export function HnCommandGroup({
  label,
  className,
  children,
  ...props
}: HnCommandGroupProps) {
  const id = useId()
  const { found } = use(CommandContext)
  return (
    <div
      {...props}
      id={id}
      data-slot="command-group"
      className={cx('hn-option-group hn-command-group', className)}
      role="group"
      aria-labelledby={`${id}-label`}
      data-hidden={flag(found.visible && !found.visible.includes(id))}
    >
      <div id={`${id}-label`} className="hn-option-group-label">
        {label}
      </div>
      {children}
    </div>
  )
}
