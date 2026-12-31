'use client'
import { Combobox } from '@base-ui/react/combobox'
import { useState } from 'react'
import { flag, useTextContext } from '../shared'
import type { SelectControlProps } from './select-control'
import {
  type HnSelectOption,
  type SelectOptions,
  formValue,
  isGroups,
} from './select-options'
import { POPUP_STYLE, POSITION } from './select-popup'
import type { HnSelectTexts } from './select-texts'

type Option = HnSelectOption<unknown>

/** A select with an input above the options that filters them. The input has focus. */
export function FilterSelect({
  trigger: { onKeyDown, ...trigger },
  triggerRef,
  inputRef,
  input,
  options,
  chosen,
  multiple,
  onChoose,
  texts,
}: SelectControlProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { dir, lang } = useTextContext()

  return (
    <Combobox.Root<Option, boolean>
      {...input}
      id={trigger.id}
      inputRef={inputRef}
      items={
        isGroups(options)
          ? options.map((group) => ({
              label: group.label,
              items: group.options,
            }))
          : options
      }
      // Base UI takes some values, such as null, for no choice, but they can be a choice here.
      // So its values are the options themselves.
      isItemEqualToValue={(one, other) => Object.is(one.value, other.value)}
      itemToStringLabel={({ label }) => label}
      itemToStringValue={formValue}
      multiple={multiple}
      value={multiple ? [...chosen] : (chosen[0] ?? null)}
      onValueChange={(next: Option | Option[] | null) => {
        if (next) onChoose(Array.isArray(next) ? next : [next])
      }}
      autoHighlight
      open={isOpen}
      onOpenChange={(open) => setIsOpen(open)}
      onInputValueChange={(next) => setQuery(next)}
    >
      <Combobox.Trigger
        {...trigger}
        data-slot="select-trigger"
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // Letters would change the choice while the list is closed.
          if (event.key.length === 1 && event.key !== ' ') {
            event.preventBaseUIHandler()
          }
        }}
        render={(triggerProps) => {
          const label = trigger['aria-label']
          const labels = label
            ? { 'aria-label': label }
            : { 'aria-labelledby': triggerProps['aria-labelledby'] }
          return (
            <>
              <button {...triggerProps} />
              <Combobox.Portal>
                <Combobox.Positioner {...POSITION}>
                  <Combobox.Popup
                    {...labels}
                    className="hn-popup"
                    dir={dir}
                    lang={lang}
                    style={POPUP_STYLE}
                    onMouseDown={(event) => {
                      // A press on a text would take focus out of the input.
                      if (!(event.target as Element).closest('input')) {
                        event.preventDefault()
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== 'Tab' && event.key !== 'Escape') return
                      // The popup is at the end of the page, so Tab first goes back too. Only the
                      // list closes, not a dialog around it.
                      event.preventDefault()
                      event.stopPropagation()
                      setIsOpen(false)
                      triggerRef.current?.focus()
                    }}
                  >
                    <Combobox.Input
                      className="hn-input hn-select-filter"
                      aria-label={texts.filter}
                      aria-labelledby={undefined}
                    />
                    <Results query={query} texts={texts} />
                    <Combobox.List {...labels} className="hn-option-list">
                      <Options options={options} />
                    </Combobox.List>
                  </Combobox.Popup>
                </Combobox.Positioner>
              </Combobox.Portal>
            </>
          )
        }}
      />
    </Combobox.Root>
  )
}

/** Says how many options match, and is visible when none does. */
function Results({ query, texts }: { query: string; texts: HnSelectTexts }) {
  const items = Combobox.useFilteredItems<Option | { items: Option[] }>()
  const count = items.reduce(
    (sum, item) => sum + ('items' in item ? item.items.length : 1),
    0,
  )
  return (
    <p
      className="hn-select-results"
      role="status"
      data-empty={flag(count === 0)}
    >
      {query.trim() && texts.results(count)}
    </p>
  )
}

/** The options that match, in their groups. */
function Options({ options }: { options: SelectOptions<unknown> }) {
  if (!isGroups(options)) {
    return (
      <Combobox.Collection>
        {(option: Option, index) => <Item key={index} option={option} />}
      </Combobox.Collection>
    )
  }
  return (
    <Combobox.Collection>
      {(group: { label: string; items: Option[] }) => (
        <Combobox.Group
          key={group.label}
          items={group.items}
          className="hn-option-group"
        >
          <Combobox.GroupLabel className="hn-option-group-label">
            {group.label}
          </Combobox.GroupLabel>
          <Combobox.Collection>
            {(option: Option, index) => <Item key={index} option={option} />}
          </Combobox.Collection>
        </Combobox.Group>
      )}
    </Combobox.Collection>
  )
}

function Item({ option }: { option: Option }) {
  return (
    <Combobox.Item
      value={option}
      disabled={option.disabled}
      className="hn-option"
      // People may have pressed the visible part of it.
      onClick={({ currentTarget }) =>
        currentTarget.scrollIntoView({ block: 'nearest' })
      }
    >
      {option.label}
    </Combobox.Item>
  )
}
