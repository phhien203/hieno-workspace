'use client'
import { Popover } from '@base-ui/react/popover'
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react'
import { FieldControl, type FieldControlProps } from '../field/field-control'
import { flag, useIsomorphicLayoutEffect, useTextContext } from '../shared'
import type { SelectControlProps } from './select-control'
import {
  type HnSelectOption,
  type SelectOptions,
  allOptions,
  formValue,
  isGroups,
} from './select-options'
import { POPUP_STYLE, POSITION } from './select-popup'

/** People who type continue the same word until they wait for this long. */
const TYPING_PAUSE = 700

/**
 * A select without a filter. Focus stays on the button, which points to the active option. The
 * Select of Base UI moves focus into the list instead, and in its Combobox the letters that people
 * type cannot move to an option.
 */
export function ListSelect({
  trigger: { onClick, onKeyDown, onKeyUp, ...trigger },
  triggerRef,
  inputRef,
  input,
  options,
  chosen,
  multiple,
  onChoose,
}: SelectControlProps) {
  const listId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState({ index: -1, reveals: false })
  const typed = useRef({ text: '', time: 0 })

  const all = allOptions(options)
  const optionId = (index: number) => `${listId}-${index}`
  const isChosen = (option: HnSelectOption<unknown>) =>
    chosen.some(({ value }) => Object.is(value, option.value))
  const moveTo = (index: number | undefined) => {
    if (index !== undefined) setActive({ index, reveals: true })
  }
  // The options that people can choose, from the first to the last.
  const enabled = all.flatMap((option, index) => (option.disabled ? [] : index))

  const open = () => {
    typed.current = { text: '', time: 0 }
    const current = all.findIndex(
      (option) => !option.disabled && isChosen(option),
    )
    moveTo(current < 0 ? enabled[0] : current)
    setIsOpen(true)
  }

  const choose = (index: number) => {
    const option = all[index]
    if (!option || option.disabled) return
    typed.current = { text: '', time: 0 }
    if (!multiple) {
      onChoose([option])
      setIsOpen(false)
    } else if (isChosen(option)) {
      onChoose(chosen.filter(({ value }) => !Object.is(value, option.value)))
    } else {
      onChoose([...chosen, option])
    }
  }

  const isTyping = (time: number) =>
    typed.current.text !== '' && time - typed.current.time < TYPING_PAUSE

  /** Goes to the next option that starts with what people typed. */
  const type = (letter: string, time: number) => {
    const text = (
      (isTyping(time) ? typed.current.text : '') + letter
    ).toLowerCase()
    typed.current = { text, time }
    // The same letter again goes to the next option with that letter.
    const isRepeated = [...text].every((other) => other === text[0])
    const query = isRepeated ? letter.toLowerCase() : text
    const start = active.index + (isRepeated ? 1 : 0)
    const next = [
      ...enabled.filter((index) => index >= start),
      ...enabled.filter((index) => index < start),
    ].find((index) => all[index]?.label.toLowerCase().startsWith(query))
    moveTo(next)
  }

  const handleKey = (event: KeyboardEvent): boolean => {
    const { key, timeStamp } = event
    if (event.ctrlKey || event.metaKey) return false

    const isLetter = key.length === 1 && (key !== ' ' || isTyping(timeStamp))
    if (!isOpen) {
      if (isLetter && !event.altKey) {
        open()
        type(key, timeStamp)
        return true
      }
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) return false
      open()
      return true
    }
    if (isLetter && !event.altKey) {
      type(key, timeStamp)
      return true
    }
    switch (key) {
      case 'ArrowDown':
        moveTo(enabled.find((index) => index > active.index))
        return true
      case 'ArrowUp':
        moveTo(enabled.filter((index) => index < active.index).at(-1))
        return true
      case 'Home':
        moveTo(enabled[0])
        return true
      case 'End':
        moveTo(enabled.at(-1))
        return true
      case 'Enter':
      case ' ':
        choose(active.index)
        return true
      case 'Escape':
        // Only the list closes, not a dialog around it.
        event.stopPropagation()
        setIsOpen(false)
        return true
      case 'Tab':
        setIsOpen(false)
    }
    return false
  }

  return (
    <>
      <SelectButton
        {...trigger}
        aria-required={input.required || trigger['aria-required']}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={
          isOpen && active.index >= 0 ? optionId(active.index) : undefined
        }
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          // Safari does not move focus to a button that people press.
          event.currentTarget.focus()
          if (isOpen) setIsOpen(false)
          else open()
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented && handleKey(event)) {
            event.preventDefault()
          }
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          // Firefox would press the button now.
          if (event.key === ' ') event.preventDefault()
        }}
        onBlur={() => setIsOpen(false)}
        list={(labels) => (
          <Popover.Root
            open={isOpen}
            onOpenChange={(next, { event }) => {
              // A press on the button closes the list by itself.
              if (!triggerRef.current?.contains(event.target as Node | null)) {
                setIsOpen(next)
              }
            }}
          >
            {isOpen && (
              <Popover.Portal>
                <Popover.Positioner {...POSITION} anchor={triggerRef}>
                  <OptionList
                    {...labels}
                    id={listId}
                    options={options}
                    multiple={multiple}
                    active={active}
                    optionId={optionId}
                    isChosen={isChosen}
                    onActive={(index, reveals) => setActive({ index, reveals })}
                    onChoose={choose}
                  />
                </Popover.Positioner>
              </Popover.Portal>
            )}
          </Popover.Root>
        )}
      />
      <FormInput
        input={input}
        inputRef={inputRef}
        triggerRef={triggerRef}
        options={all}
        chosen={chosen}
        multiple={multiple}
        onChoose={onChoose}
      />
    </>
  )
}

/** People can focus it and read the choice. The form still gets it. */
export function ReadOnlySelect({
  trigger,
  triggerRef,
  inputRef,
  input,
  chosen,
  multiple,
}: SelectControlProps) {
  return (
    <>
      <SelectButton
        {...trigger}
        aria-expanded={false}
        aria-readonly
        aria-required={input.required || trigger['aria-required']}
      />
      <FormInput
        input={input}
        inputRef={inputRef}
        triggerRef={triggerRef}
        chosen={chosen}
        multiple={multiple}
      />
    </>
  )
}

type Labels = Pick<ComponentProps<'div'>, 'aria-label' | 'aria-labelledby'>

/** The button of the field, and a list with the same name. */
function SelectButton({
  list,
  ...props
}: ComponentProps<'button'> & { list?: (labels: Labels) => ReactNode }) {
  return (
    <FieldControl
      {...(props as unknown as FieldControlProps)}
      render={(controlProps) => {
        const buttonProps = controlProps as ComponentProps<'button'>
        const label = props['aria-label']
        return (
          <>
            <button
              {...buttonProps}
              // These are for the native input after it.
              defaultValue={undefined}
              name={undefined}
              type="button"
              role="combobox"
              aria-haspopup="listbox"
              data-slot="select-trigger"
            />
            {list?.(
              label
                ? { 'aria-label': label }
                : { 'aria-labelledby': buttonProps['aria-labelledby'] },
            )}
          </>
        )
      }}
    />
  )
}

interface OptionListProps extends Labels {
  id: string
  options: SelectOptions<unknown>
  multiple: boolean
  active: { readonly index: number; readonly reveals: boolean }
  optionId: (index: number) => string
  isChosen: (option: HnSelectOption<unknown>) => boolean
  onActive: (index: number, reveals: boolean) => void
  onChoose: (index: number) => void
}

function OptionList({
  id,
  options,
  multiple,
  active,
  optionId,
  isChosen,
  onActive,
  onChoose,
  ...labels
}: OptionListProps) {
  const ref = useRef<HTMLDivElement>(null)
  const labelId = useId()
  const { dir, lang } = useTextContext()

  // Scrolls only the list, because the popup may not have its place yet.
  useIsomorphicLayoutEffect(() => {
    const list = ref.current
    const option = list?.querySelector('[data-highlighted]')
    if (!list || !option || !active.reveals) return
    const area = list.getBoundingClientRect()
    const box = option.getBoundingClientRect()
    if (box.top < area.top) list.scrollTop -= area.top - box.top
    else if (box.bottom > area.bottom) {
      list.scrollTop += box.bottom - area.bottom
    }
  }, [active])

  const all = allOptions(options)
  const render = (option: HnSelectOption<unknown>) => {
    const index = all.indexOf(option)
    return (
      <div
        key={index}
        id={optionId(index)}
        className="hn-option"
        role="option"
        aria-selected={isChosen(option)}
        aria-disabled={option.disabled || undefined}
        data-highlighted={flag(index === active.index)}
        // Not when the list scrolls under a pointer that does not move.
        onMouseMove={() => {
          if (!option.disabled && index !== active.index) onActive(index, false)
        }}
        onClick={() => {
          if (option.disabled) return
          onActive(index, true)
          onChoose(index)
        }}
      >
        {option.label}
      </div>
    )
  }

  return (
    <div
      className="hn-popup"
      dir={dir}
      lang={lang}
      style={POPUP_STYLE}
      // Focus stays on the button.
      onMouseDown={(event) => event.preventDefault()}
    >
      <div
        {...labels}
        ref={ref}
        id={id}
        className="hn-option-list"
        role="listbox"
        aria-multiselectable={multiple || undefined}
      >
        {isGroups(options)
          ? options.map((group, index) => (
              <div
                key={index}
                className="hn-option-group"
                role="group"
                aria-labelledby={`${labelId}-${index}`}
              >
                <div
                  id={`${labelId}-${index}`}
                  className="hn-option-group-label"
                >
                  {group.label}
                </div>
                {group.options.map(render)}
              </div>
            ))
          : options.map(render)}
      </div>
    </div>
  )
}

const VISUALLY_HIDDEN: CSSProperties = {
  blockSize: 1,
  border: 0,
  clipPath: 'inset(50%)',
  inlineSize: 1,
  insetBlockStart: 0,
  insetInlineStart: 0,
  margin: 0,
  overflow: 'hidden',
  padding: 0,
  position: 'fixed',
}

/**
 * What a native form reads and checks, as Base UI has in its own controls. The browser can also
 * fill it in.
 */
function FormInput({
  input: { name, ...input },
  inputRef,
  triggerRef,
  options = [],
  chosen,
  multiple,
  onChoose,
}: Pick<
  SelectControlProps,
  'chosen' | 'input' | 'inputRef' | 'multiple' | 'triggerRef'
> & {
  options?: readonly HnSelectOption<unknown>[]
  onChoose?: SelectControlProps['onChoose']
}) {
  const [first] = chosen
  return (
    <>
      <input
        {...input}
        ref={inputRef}
        name={multiple ? undefined : name}
        value={!multiple && first ? formValue(first) : ''}
        required={input.required && !(multiple && first)}
        style={VISUALLY_HIDDEN}
        tabIndex={-1}
        aria-hidden="true"
        onFocus={() => triggerRef.current?.focus()}
        onChange={({ target: { value } }) => {
          const option = options.find(
            (other) =>
              !other.disabled &&
              [formValue(other), other.label].some(
                (text) => text.toLowerCase() === value.toLowerCase(),
              ),
          )
          if (option && !multiple) onChoose?.([option])
        }}
      />
      {multiple &&
        name &&
        chosen.map((option, index) => (
          <input
            key={index}
            type="hidden"
            name={name}
            form={input.form}
            disabled={input.disabled}
            value={formValue(option)}
          />
        ))}
    </>
  )
}
