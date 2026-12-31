/** One option of an `HnSelect` or `HnMultiSelect`. */
export interface HnSelectOption<T> {
  /** What the app and the form get. Two options cannot have the same value. */
  readonly value: T
  /** What people see, and what the filter searches. */
  readonly label: string
  readonly disabled?: boolean
}

/** Options that belong together under a label. */
export interface HnSelectGroup<T> {
  readonly label: string
  readonly options: readonly HnSelectOption<T>[]
}

/** @internal */
export type SelectOptions<T> =
  readonly HnSelectOption<T>[] | readonly HnSelectGroup<T>[]

/** @internal */
export function isGroups<T>(
  options: SelectOptions<T>,
): options is readonly HnSelectGroup<T>[] {
  const [first] = options
  return first !== undefined && 'options' in first
}

/** @internal */
export function allOptions<T>(
  options: SelectOptions<T>,
): readonly HnSelectOption<T>[] {
  return isGroups(options) ? options.flatMap((group) => group.options) : options
}

/**
 * The option of a value. Options can load later, so a value without one still has to be in the
 * form. It gets an option without a label, which people do not see. @internal
 */
export function optionOf<T>(
  options: readonly HnSelectOption<T>[],
  value: T,
): HnSelectOption<T> {
  return (
    options.find((option) => Object.is(option.value, value)) ?? {
      value,
      label: '',
    }
  )
}

/** What a native form sends for an option. @internal */
export function formValue({ value }: HnSelectOption<unknown>): string {
  if (value === null || value === undefined) return ''
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}
