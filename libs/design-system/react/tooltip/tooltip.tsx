'use client'
import { Tooltip } from '@base-ui/react/tooltip'
import '@hieno/styles/overlay.css'
import '@hieno/styles/tooltip.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, type ReactNode, useRef, useState } from 'react'
import {
  TextContextProvider,
  cx,
  useMergedRefs,
  useTextContext,
  useTextContextRef,
} from '../shared'
import { type HnTooltipTexts, useTooltipTexts } from './tooltip-texts'

export interface HnTooltipProps extends Omit<
  ComponentProps<'span'>,
  'children'
> {
  /** The name of the button, such as "About the reference number". */
  label?: string
  /** The explanation. It is text only. */
  children: ReactNode
  /** Built-in texts to replace in this tooltip. */
  texts?: Partial<HnTooltipTexts>
}

/** A button with a question mark that shows a short explanation. The content is text only. */
export function HnTooltip(props: HnTooltipProps) {
  return (
    <TextContextProvider>
      <TooltipParts {...props} />
    </TextContextProvider>
  )
}

function TooltipParts({
  label,
  children,
  texts,
  className,
  ...props
}: HnTooltipProps) {
  const { open: openText } = useTooltipTexts(texts)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { dir, lang } = useTextContext()
  return (
    <span
      {...props}
      data-slot="tooltip"
      className={cx('hn-tooltip', className)}
    >
      <button
        ref={useMergedRefs(buttonRef, useTextContextRef())}
        className="hn-tooltip-button"
        type="button"
        aria-expanded={open}
        aria-label={label ?? openText}
        // Safari does not move focus to a button that people press, and then it cannot lose it.
        onMouseDown={(event) => {
          event.preventDefault()
          event.currentTarget.focus()
        }}
        onClick={() => setOpen(!open)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return
          // Escape closes only the tooltip, not a dialog around it.
          event.stopPropagation()
          setOpen(false)
        }}
      />
      {/* The popup is at the end of the page, where screen readers would not find it. The live
          region next to the button has the same text for them. */}
      <span className="hn-tooltip-status" role="status">
        {open && children}
      </span>
      {/* Without a trigger of Base UI, because that opens under the pointer. */}
      <Tooltip.Root
        open={open}
        onOpenChange={(next, details) => {
          const isOutside =
            details.reason === 'outside-press' &&
            !buttonRef.current?.contains(details.event.target as Node | null)
          if (isOutside || details.reason === 'escape-key') setOpen(next)
          else details.cancel()
        }}
      >
        <Tooltip.Portal>
          <Tooltip.Positioner
            className="hn-overlay-anchored"
            anchor={buttonRef}
            side="bottom"
            sideOffset={8}
            collisionPadding={0}
            positionMethod="fixed"
          >
            <Tooltip.Popup
              className="hn-tooltip-popup"
              aria-hidden="true"
              dir={dir}
              lang={lang}
              // Focus stays on the button, so that the tooltip stays open.
              onMouseDown={(event) => event.preventDefault()}
            >
              {children}
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
    </span>
  )
}
