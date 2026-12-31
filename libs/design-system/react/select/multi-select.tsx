'use client'
import { useRef, useState } from 'react'
import { useFieldDisabled } from '../field/field'
import { SelectControl, type SelectBaseProps } from './select-control'
import {
  type HnSelectOption,
  allOptions,
  formValue,
  optionOf,
} from './select-options'
import { useSelectTexts } from './select-texts'

export interface HnMultiSelectProps<T> extends SelectBaseProps<T> {
  /** The values of the chosen options, when the app keeps them. */
  value?: readonly NoInfer<T>[] | null
  /** The values of the chosen options at first, when the select keeps them. */
  defaultValue?: readonly NoInfer<T>[]
  /** Runs with every chosen value, in the order of the options, when people change a choice. */
  onValueChange?: (value: T[]) => void
}

/**
 * Lets people choose several options from a list, and shows each choice as a tag that removes it.
 * Place it in an `HnField`. Native attributes go to its button.
 */
export function HnMultiSelect<T>({
  value,
  defaultValue = [],
  onValueChange,
  options,
  texts,
  disabled: ownDisabled,
  ...props
}: HnMultiSelectProps<T>) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const tagsRef = useRef<HTMLUListElement>(null)
  const [own, setOwn] = useState<readonly T[]>(defaultValue)
  const [status, setStatus] = useState('')
  const disabled = useFieldDisabled(ownDisabled)
  const allTexts = useSelectTexts(texts)
  const values = value === undefined ? own : (value ?? [])

  const all = allOptions(options)
  const isVisible = (option: T) =>
    all.some((one) => Object.is(one.value, option))
  // Options can load later, or depend on another field. Their values stay.
  const hidden = values.filter((one) => !isVisible(one))
  const chosen = all.filter((option) =>
    values.some((one) => Object.is(one, option.value)),
  )

  const change = (next: readonly HnSelectOption<unknown>[], said: string) => {
    const order = [
      ...hidden,
      ...all
        .filter((option) =>
          next.some((one) => Object.is(one.value, option.value)),
        )
        .map((option) => option.value),
    ]
    setStatus(said)
    setOwn(order)
    onValueChange?.(order)
  }

  const remove = (option: HnSelectOption<T>, index: number) => {
    // The button goes away, so focus has to move before that. Otherwise it would look as if
    // people left the field.
    const tags = tagsRef.current?.querySelectorAll('button')
    const next = tags?.[index + 1] ?? tags?.[index - 1] ?? triggerRef.current
    next?.focus()
    change(
      chosen.filter((one) => one !== option),
      allTexts.removed(option.label),
    )
  }

  return (
    <SelectControl
      {...props}
      disabled={disabled}
      options={options}
      texts={allTexts}
      triggerRef={triggerRef}
      multiple
      chosen={[...hidden.map((one) => optionOf(all, one)), ...chosen]}
      onChoose={(next) => change(next, '')}
      onReset={() => {
        setStatus('')
        setOwn(defaultValue)
      }}
    >
      {chosen.length > 0 && (
        <div className="hn-select-tags">
          <ul ref={tagsRef} className="hn-select-tag-list" role="list">
            {chosen.map((option, index) => (
              <li key={`${formValue(option)} ${option.label}`}>
                {props.readOnly ? (
                  <span className="hn-select-tag">{option.label}</span>
                ) : (
                  <button
                    className="hn-select-tag"
                    type="button"
                    aria-label={allTexts.remove(option.label)}
                    disabled={disabled}
                    onClick={() => remove(option, index)}
                  >
                    {option.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {chosen.length > 1 && !props.readOnly && (
            <button
              className="hn-select-clear"
              type="button"
              disabled={disabled}
              onClick={() => {
                triggerRef.current?.focus()
                change([], allTexts.removedAll)
              }}
            >
              {allTexts.removeAll}
            </button>
          )}
        </div>
      )}
      <span className="hn-select-status" aria-live="polite">
        {status}
      </span>
    </SelectControl>
  )
}
