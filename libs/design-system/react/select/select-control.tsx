'use client'
import '@hieno/styles/input.css'
import '@hieno/styles/option-list.css'
import '@hieno/styles/overlay.css'
import '@hieno/styles/select.css'
import '@hieno/tokens/tokens.css'
import {
  type ComponentProps,
  type FocusEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from 'react'
import { setFormValue } from '../field/validity'
import {
  TextContextProvider,
  cx,
  flag,
  useFormReset,
  useIsomorphicLayoutEffect,
  useMergedRefs,
  useTextContextRef,
} from '../shared'
import { FilterSelect } from './filter-select'
import { ListSelect, ReadOnlySelect } from './list-select'
import {
  type HnSelectOption,
  type SelectOptions,
  formValue,
} from './select-options'
import type { HnSelectTexts } from './select-texts'

/** What `HnSelect` and `HnMultiSelect` have in common: everything except their value. */
export interface SelectBaseProps<T> extends Omit<
  ComponentProps<'button'>,
  | 'children'
  | 'defaultValue'
  | 'onBlur'
  | 'onChange'
  | 'role'
  | 'type'
  | 'value'
  | `form${string}`
> {
  /** The options, or groups of options. */
  options: SelectOptions<T>
  /** The text while nothing is chosen. */
  placeholder?: string
  /** Adds an input to the list that filters the options. */
  filterable?: boolean
  /** Whether people have to choose before they submit the form. */
  required?: boolean
  /** Whether people can focus and read the choice, but not change it. */
  readOnly?: boolean
  /** The name in the data of a native form. */
  name?: string
  /** The id of the form, when the select is not inside it. */
  form?: string
  /** Helps the browser to fill in the choice, such as `country`. */
  autoComplete?: string
  /** Runs when people leave the select, its list and its tags. */
  onBlur?: (event: FocusEvent<HTMLElement>) => void
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnSelectTexts>
}

/** What the kinds of list get. */
export interface SelectControlProps {
  /** The attributes of the button. */
  readonly trigger: ComponentProps<'button'>
  readonly triggerRef: RefObject<HTMLButtonElement | null>
  /** The native input that a form reads. */
  readonly inputRef: RefObject<HTMLInputElement | null>
  readonly input: Pick<
    ComponentProps<'input'>,
    'autoComplete' | 'disabled' | 'form' | 'name' | 'readOnly' | 'required'
  >
  readonly options: SelectOptions<unknown>
  readonly chosen: readonly HnSelectOption<unknown>[]
  readonly multiple: boolean
  readonly onChoose: (options: readonly HnSelectOption<unknown>[]) => void
  readonly texts: HnSelectTexts
}

interface SelectProps
  extends
    Omit<SelectBaseProps<unknown>, 'texts'>,
    Pick<SelectControlProps, 'chosen' | 'multiple' | 'onChoose' | 'texts'> {
  /** Runs when the form is reset. */
  onReset: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
  /** What is after the button. */
  children?: ReactNode
}

/** The button, its list, and the native input for the form. */
export function SelectControl(props: SelectProps) {
  return (
    <TextContextProvider>
      <Control {...props} />
    </TextContextProvider>
  )
}

function Control({
  options,
  placeholder,
  filterable,
  required,
  readOnly,
  disabled,
  name,
  form,
  autoComplete,
  onBlur,
  onReset,
  texts,
  chosen,
  multiple,
  onChoose,
  triggerRef,
  children,
  className,
  ref,
  ...props
}: SelectProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const mergedRef = useMergedRefs(triggerRef, useTextContextRef(), ref)
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined)

  useFormReset(inputRef, onReset)
  useEffect(() => () => clearTimeout(leaving.current), [])

  // React changes the native input without an event, so the field and the form would not know.
  const sent = chosen.map(formValue).join('\n')
  const lastSent = useRef(sent)
  useIsomorphicLayoutEffect(() => {
    if (inputRef.current) setFormValue(inputRef.current, sent)
  }, [sent])
  useEffect(() => {
    if (lastSent.current === sent) return
    lastSent.current = sent
    inputRef.current?.dispatchEvent(new Event('input', { bubbles: true }))
  }, [sent])

  const text = chosen
    .map(({ label }) => label)
    .filter(Boolean)
    .join(', ')
  const Kind = readOnly
    ? ReadOnlySelect
    : filterable
      ? FilterSelect
      : ListSelect

  return (
    <div
      className="hn-select"
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        // The list is at the end of the page, but it is a part of this element for React. When
        // focus moves to it or back, the next event comes from there.
        clearTimeout(leaving.current)
        leaving.current = setTimeout(() => onBlur?.(event))
      }}
      onFocus={() => clearTimeout(leaving.current)}
    >
      <Kind
        trigger={{
          ...props,
          ref: mergedRef,
          disabled,
          className: cx('hn-select-trigger', className),
          children: (
            <span className="hn-select-value" data-placeholder={flag(!text)}>
              {text || placeholder}
            </span>
          ),
        }}
        triggerRef={triggerRef}
        inputRef={inputRef}
        input={{ autoComplete, disabled, form, name, readOnly, required }}
        options={options}
        chosen={chosen}
        multiple={multiple}
        onChoose={onChoose}
        texts={texts}
      />
      {children}
    </div>
  )
}
