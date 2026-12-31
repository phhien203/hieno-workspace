'use client'
import '@hieno/styles/toggle-group.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, createContext, use, useMemo } from 'react'
import { cx, useControllable } from '../shared'
import { HnToggle, type HnToggleProps } from '../toggle'

interface ToggleGroup {
  readonly value: readonly string[]
  readonly isDisabled: boolean
  readonly press: (item: string) => void
}

const ToggleGroupContext = createContext<ToggleGroup | undefined>(undefined)

export interface HnToggleGroupProps extends Omit<
  ComponentProps<'div'>,
  'defaultValue'
> {
  /** The values of the toggles that are pressed. */
  value?: readonly string[]
  /** The values that are pressed at the start, when the app does not pass `value`. */
  defaultValue?: readonly string[]
  /** Runs when people press or release a toggle. */
  onValueChange?: (value: readonly string[]) => void
  /** Whether several toggles can be pressed. Otherwise, a press releases the others. */
  multiple?: boolean
  /** Whether people cannot release the last toggle that is pressed. */
  required?: boolean
  /** Whether people cannot press any of them. */
  disabled?: boolean
}

const NONE: readonly string[] = []

/**
 * Toggles that belong together, and remember which of them are pressed. Give it an
 * `aria-label` that says what they are for.
 */
export function HnToggleGroup({
  value: valueProp,
  defaultValue = NONE,
  onValueChange,
  multiple = false,
  required = false,
  disabled = false,
  className,
  children,
  ...props
}: HnToggleGroupProps) {
  const [value, setValue] = useControllable(
    valueProp,
    defaultValue,
    onValueChange,
  )
  const group = useMemo<ToggleGroup>(
    () => ({
      value,
      isDisabled: disabled,
      press(item) {
        if (!value.includes(item)) {
          setValue(multiple ? [...value, item] : [item])
        } else if (value.length > 1 || !required) {
          setValue(value.filter((other) => other !== item))
        }
      },
    }),
    [disabled, multiple, required, setValue, value],
  )
  return (
    <ToggleGroupContext value={group}>
      <div
        role="group"
        {...props}
        data-slot="toggle-group"
        className={cx('hn-toggle-group', className)}
      >
        {children}
      </div>
    </ToggleGroupContext>
  )
}

export interface HnToggleGroupItemProps extends Omit<
  HnToggleProps,
  'defaultPressed' | 'onPressedChange' | 'pressed'
> {
  /** What the `value` of the group holds while this toggle is pressed. */
  value: string
}

/** An `HnToggle` in a group, which decides whether it is pressed. */
export function HnToggleGroupItem({
  value,
  disabled = false,
  ...props
}: HnToggleGroupItemProps) {
  const group = use(ToggleGroupContext)
  if (!group) throw new Error('HnToggleGroupItem has to be in an HnToggleGroup')
  return (
    <HnToggle
      data-slot="toggle-group-item"
      {...props}
      disabled={disabled || group.isDisabled}
      pressed={group.value.includes(value)}
      onPressedChange={() => group.press(value)}
    />
  )
}
