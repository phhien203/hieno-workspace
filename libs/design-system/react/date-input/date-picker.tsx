'use client'
import { mergeProps } from '@base-ui/react/merge-props'
import { Popover } from '@base-ui/react/popover'
import '@hieno/styles/date-input.css'
import '@hieno/styles/input-button.css'
import '@hieno/styles/option-list.css'
import '@hieno/styles/overlay.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, type MouseEvent, useRef, useState } from 'react'
import { typeInto, useInputWithButtons } from '../input/input-with-buttons'
import {
  TextContextProvider,
  cx,
  useMergedRefs,
  useTextContext,
  useTextContextRef,
} from '../shared'
import { Calendar } from './calendar'
import { parseDate, writeDate } from './date'
import { type HnDatePickerTexts, useDatePickerTexts } from './date-picker-texts'
import { useDateSettings } from './date-settings'

export interface HnDatePickerProps extends ComponentProps<'div'> {
  /**
   * The first date that people can choose in the calendar, such as `2026-12-31`. They can
   * still type an earlier one, so the field needs a rule too.
   */
  min?: string
  /** The last date that people can choose in the calendar. The field needs a rule too. */
  max?: string
  /** Whether people cannot choose a date in the calendar. The field needs a rule too. */
  isDateDisabled?: (date: string) => boolean
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnDatePickerTexts>
}

/** Adds a button that opens a calendar to the `HnDateInput` inside it. */
export function HnDatePicker(props: HnDatePickerProps) {
  return (
    <TextContextProvider>
      <DatePicker {...props} />
    </TextContextProvider>
  )
}

function DatePicker({
  min = '',
  max = '',
  isDateDisabled,
  texts,
  className,
  children,
  ref,
  ...props
}: HnDatePickerProps) {
  const allTexts = useDatePickerTexts(texts)
  const settings = useDateSettings()
  const { dir, lang } = useTextContext()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const { hostRef, getInput, leave, hostProps, buttonProps } =
    useInputWithButtons({ panelRef })
  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState('')

  const close = () => {
    // First, so that it does not look as if people left the field.
    buttonRef.current?.focus()
    setIsOpen(false)
  }

  return (
    <Popover.Root
      open={isOpen}
      onOpenChange={(open, { event, reason }) => {
        if (open) {
          setValue(parseDate(getInput()?.value ?? '', settings.format) ?? '')
          setIsOpen(true)
        } else if (reason === 'outside-press' || reason === 'focus-out') {
          // Focus stays where people went. If it goes away with the calendar, nothing else
          // tells the field.
          const isInside = panelRef.current?.contains(document.activeElement)
          setIsOpen(false)
          if (isInside) leave(event.target)
        } else {
          close()
        }
      }}
    >
      <div
        {...mergeProps<'div'>(hostProps, props)}
        ref={useMergedRefs(hostRef, ref)}
        data-slot="date-picker"
        className={cx('hn-date-picker', className)}
      >
        {children}
        <Popover.Trigger
          {...buttonProps}
          ref={useMergedRefs(buttonRef, useTextContextRef())}
          data-icon="calendar"
          data-position="end"
          aria-label={allTexts.open}
        />
        <Popover.Portal>
          <Popover.Positioner
            ref={panelRef}
            className="hn-overlay-anchored"
            anchor={hostRef}
            align="end"
            collisionPadding={0}
            positionMethod="fixed"
            // A calendar is a little wider than the smallest screens.
            style={{
              maxBlockSize: 'var(--available-height)',
              maxInlineSize: 'var(--available-width)',
            }}
          >
            <div
              className="hn-popup"
              dir={dir}
              lang={lang}
              onMouseDown={keepFocus}
            >
              <Calendar
                value={value}
                min={min}
                max={max}
                isDateDisabled={isDateDisabled}
                settings={settings}
                texts={allTexts}
                onChoose={(date) => {
                  const input = getInput()
                  if (input) typeInto(input, writeDate(date, settings.format))
                  close()
                }}
              />
            </div>
          </Popover.Positioner>
        </Popover.Portal>
      </div>
    </Popover.Root>
  )
}

// A press on a text would take focus out of the panel, and Safari does not give focus to a
// button that people press. Both would look as if people left the field.
function keepFocus(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.closest('input, select')) return

  event.preventDefault()
  target.closest('button')?.focus()
}
