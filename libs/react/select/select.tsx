'use client'
import { useRef, useState } from 'react'
import { SelectControl, type SelectBaseProps } from './select-control'
import { allOptions, optionOf } from './select-options'
import { useSelectTexts } from './select-texts'

export interface HnSelectProps<T> extends SelectBaseProps<T> {
  /** The value of the chosen option, when the app keeps it. `null` is no choice. */
  value?: NoInfer<T> | null
  /** The value of the chosen option at first, when the select keeps it. */
  defaultValue?: NoInfer<T> | null
  /** Runs when people choose an option. */
  onValueChange?: (value: T) => void
}

/**
 * Lets people choose one option from a list. Place it in an `HnField`. Native attributes go to
 * its button.
 */
export function HnSelect<T>({
  value,
  defaultValue = null,
  onValueChange,
  options,
  texts,
  ...props
}: HnSelectProps<T>) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [own, setOwn] = useState<T | null>(defaultValue)
  const current = value === undefined ? own : value

  const all = allOptions(options)
  // No choice, unless an option says that null is one.
  const isNone =
    current === null && !all.some((option) => option.value === null)

  return (
    <SelectControl
      {...props}
      options={options}
      texts={useSelectTexts(texts)}
      triggerRef={triggerRef}
      multiple={false}
      chosen={isNone ? [] : [optionOf<T | null>(all, current)]}
      onChoose={([option]) => {
        if (!option) return
        const next = option.value as T
        setOwn(next)
        onValueChange?.(next)
      }}
      onReset={() => setOwn(defaultValue)}
    />
  )
}
