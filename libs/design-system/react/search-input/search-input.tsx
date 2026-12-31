'use client'
import { Autocomplete } from '@base-ui/react/autocomplete'
import '@hieno/styles/input-button.css'
import '@hieno/styles/input.css'
import '@hieno/styles/option-list.css'
import '@hieno/styles/overlay.css'
import '@hieno/styles/search-input.css'
import '@hieno/tokens/tokens.css'
import {
  type CSSProperties,
  type ComponentProps,
  type FocusEvent,
  type MouseEvent,
  useRef,
  useState,
} from 'react'
import {
  TextContextProvider,
  createTexts,
  cx,
  useFormReset,
  useMergedRefs,
  useTextContext,
  useTextContextRef,
} from '../shared'

/** The built-in texts of `HnSearchInput`. */
export interface HnSearchInputTexts {
  /** The name of the button that searches. */
  readonly search: string
  /** The name of the button that removes the text. */
  readonly clear: string
  /** Screen readers say this when the suggestions change. */
  readonly suggestions: (count: number) => string
}

/** Replaces built-in texts of every `HnSearchInput` inside it. */
export const [HnSearchInputTextsProvider, useSearchInputTexts] =
  createTexts<HnSearchInputTexts>({
    search: 'Search',
    clear: 'Clear',
    suggestions: (count) =>
      count === 1 ? '1 suggestion' : `${count} suggestions`,
  })

export interface HnSearchInputProps extends Omit<
  ComponentProps<'input'>,
  'children' | 'defaultValue' | 'type' | 'value'
> {
  /** The text, when the app keeps it. */
  value?: string
  /** The text at first, when the input keeps it. */
  defaultValue?: string
  /** Runs when the text changes. */
  onValueChange?: (value: string) => void
  /**
   * Runs with the text when people press the button or Enter, or choose a suggestion. In a native
   * form, Enter submits the form too.
   */
  onSearch?: (value: string) => void
  /** Runs when people leave both the input and its buttons. */
  onBlur?: ComponentProps<'input'>['onBlur']
  /**
   * Texts that people can choose instead of typing them. Change them when the value changes.
   * Without this, the input is an ordinary search box.
   */
  suggestions?: readonly string[]
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnSearchInputTexts>
}

/**
 * A native search input with buttons that search and clear. It can suggest texts while people
 * type. Place it in an `HnField`.
 */
export function HnSearchInput(props: HnSearchInputProps) {
  return (
    <TextContextProvider>
      <SearchInput {...props} />
    </TextContextProvider>
  )
}

const NO_SUGGESTIONS: readonly string[] = []

// An ordinary search box has none of the attributes that the list needs.
const ORDINARY = {
  role: undefined,
  autoCapitalize: undefined,
  autoComplete: undefined,
  autoCorrect: undefined,
  spellCheck: undefined,
  'aria-autocomplete': undefined,
  'aria-expanded': undefined,
  'aria-haspopup': undefined,
}

function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  suggestions,
  texts,
  className,
  disabled,
  form,
  id,
  name,
  readOnly,
  ref,
  required,
  onBlur,
  onKeyDown,
  ...props
}: HnSearchInputProps) {
  const allTexts = useSearchInputTexts(texts)
  const { dir, lang } = useTextContext()
  const inputRef = useRef<HTMLInputElement>(null)
  const mergedRef = useMergedRefs(inputRef, useTextContextRef(), ref)
  const [ownText, setOwnText] = useState(defaultValue)
  const text = value ?? ownText
  const options = suggestions ?? NO_SUGGESTIONS

  // Whether people want suggestions: after they type, until they choose, close or leave.
  const [isWanted, setIsWanted] = useState(false)
  const isOpen = isWanted && text.trim() !== '' && options.length > 0
  const active = useRef<string>(undefined)

  useFormReset(inputRef, () => setOwnText(defaultValue))

  const search = (query: string) => {
    setIsWanted(false)
    onSearch?.(query)
  }

  // As if people typed it, so that `onChange`, the field and the form get to know.
  const write = (next: string) => {
    const input = inputRef.current
    if (!input) return
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set?.call(input, next)
    input.dispatchEvent(new Event('input', { bubbles: true }))
    // The first line goes past everything that watches this property, such as user-event.
    input.value = next
    setIsWanted(false)
  }

  return (
    <Autocomplete.Root
      id={id}
      name={name}
      form={form}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      items={options}
      // The app decides what to suggest.
      filter={null}
      value={text}
      onValueChange={(next) => {
        setOwnText(next)
        onValueChange?.(next)
      }}
      open={isOpen}
      onOpenChange={(open) => setIsWanted(open)}
      onItemHighlighted={(suggestion) => {
        active.current = suggestion
      }}
    >
      <Autocomplete.Input
        {...(!suggestions && ORDINARY)}
        {...props}
        ref={mergedRef}
        type="search"
        data-slot="search-input"
        className={cx('hn-input', className)}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.nativeEvent.isComposing) return

          if (event.key === 'Tab') setIsWanted(false)
          // Enter chooses the active suggestion, if there is one.
          if (
            event.key === 'Enter' &&
            !(isOpen && active.current !== undefined)
          ) {
            search(event.currentTarget.value)
          }
        }}
        render={(inputProps, state) => (
          <div
            className="hn-search-input"
            onBlur={(event) => {
              const { currentTarget, relatedTarget } = event
              if (currentTarget.contains(relatedTarget)) return
              setIsWanted(false)
              onBlur?.(event as FocusEvent<HTMLInputElement>)
            }}
          >
            <input {...inputProps} />
            {text !== '' && !state.disabled && (
              <button
                className="hn-input-button hn-search-input-clear"
                type="button"
                data-icon="x"
                data-position="end"
                aria-label={allTexts.clear}
                onMouseDown={focusButton}
                onClick={() => {
                  write('')
                  inputRef.current?.focus()
                }}
              />
            )}
            <button
              className="hn-input-button"
              type="button"
              data-icon="search"
              data-position="end"
              aria-label={allTexts.search}
              disabled={state.disabled}
              onMouseDown={focusButton}
              onClick={() => search(text)}
            />
            <span className="hn-search-input-status" aria-live="polite">
              {isOpen && allTexts.suggestions(options.length)}
            </span>
            {isOpen && (
              <Autocomplete.Portal>
                <Autocomplete.Positioner
                  className="hn-overlay-anchored"
                  align="start"
                  collisionPadding={0}
                  style={{ maxBlockSize: 'var(--available-height)' }}
                >
                  {/* Not a Popup of Base UI, which hides the buttons, and the rest of the page, from
                    screen readers while the list is open. */}
                  <div
                    className="hn-popup"
                    dir={dir}
                    lang={lang}
                    style={POPUP_STYLE}
                  >
                    <Autocomplete.List
                      className="hn-option-list"
                      aria-label={
                        inputProps['aria-labelledby']
                          ? undefined
                          : (inputProps['aria-label'] ??
                            allTexts.suggestions(options.length))
                      }
                      aria-labelledby={inputProps['aria-labelledby']}
                    >
                      {options.map((suggestion, index) => (
                        <Autocomplete.Item
                          key={index}
                          value={suggestion}
                          className="hn-option hn-suggestion"
                          onClick={(event) => {
                            event.preventBaseUIHandler()
                            write(suggestion)
                            search(suggestion)
                          }}
                          render={(itemProps, { highlighted }) => (
                            <div {...itemProps} aria-selected={highlighted} />
                          )}
                        >
                          {suggestion}
                        </Autocomplete.Item>
                      ))}
                    </Autocomplete.List>
                  </div>
                </Autocomplete.Positioner>
              </Autocomplete.Portal>
            )}
          </div>
        )}
      />
    </Autocomplete.Root>
  )
}

const POPUP_STYLE = {
  '--hn-popup-min-width': 'var(--anchor-width)',
} as CSSProperties

// Safari does not move focus to a button that people press, so it would look as if they left the
// field.
function focusButton(event: MouseEvent<HTMLButtonElement>) {
  event.preventDefault()
  event.currentTarget.focus()
}
