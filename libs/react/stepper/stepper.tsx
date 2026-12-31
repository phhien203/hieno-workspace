'use client'
import '@hieno/styles/stepper.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, useEffect, useRef } from 'react'
import { ScrollButtons, cx, useControllable, useScrollable } from '../shared'
import { type HnStepperTexts, useStepperTexts } from './stepper-texts'

/** How far people are with a step. They cannot open a disabled step. */
export type HnStepState =
  'available' | 'completed' | 'attention' | 'paused' | 'disabled'

/** One step of a process. */
export interface HnStep {
  readonly label: string
  /** `available` by default. */
  readonly state?: HnStepState
}

/** The size of a stepper. A small one shows no labels. */
export type HnStepperSize = 'small' | 'medium'

export interface HnStepperProps extends Omit<
  ComponentProps<'div'>,
  'children'
> {
  /** The steps, in their order. */
  steps: readonly HnStep[]
  /** The index of the step that is open, when the app decides. The first one is 0. */
  selected?: number
  /** The index of the step that is open at first, when the app does not decide. */
  defaultSelected?: number
  /** Runs when people open a step. */
  onSelectedChange?: (selected: number) => void
  /** The size. */
  size?: HnStepperSize
  /**
   * Whether the name of the open step is below the steps, as a heading. It takes focus when
   * another step opens, so that screen readers say it.
   */
  heading?: boolean
  /** The level of that heading, so that it fits the other headings of the page. */
  headingLevel?: number
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnStepperTexts>
}

/**
 * Shows the steps of a form or another process, and lets people go to them. The app shows the
 * content of the step that `selected` says.
 */
export function HnStepper({
  steps,
  selected: controlledSelected,
  defaultSelected = 0,
  onSelectedChange,
  size = 'medium',
  heading = false,
  headingLevel = 2,
  texts,
  className,
  ...props
}: HnStepperProps) {
  const allTexts = useStepperTexts(texts)
  const [selected, setSelected] = useControllable(
    controlledSelected,
    defaultSelected,
    onSelectedChange,
  )
  const area = useScrollable(false)
  const { reveal } = area
  const listRef = useRef<HTMLOListElement>(null)
  const headingRef = useRef<HTMLDivElement>(null)
  const previous = useRef(selected)

  useEffect(() => {
    const item = listRef.current?.children[selected]
    if (item) reveal(item as HTMLElement)
  }, [reveal, selected, steps.length])

  useEffect(() => {
    if (previous.current === selected) return
    previous.current = selected
    headingRef.current?.focus()
  }, [selected])

  const position = (index: number) => allTexts.position(index + 1, steps.length)
  const current = steps[selected]

  return (
    <div
      {...props}
      data-slot="stepper"
      data-size={size}
      className={cx('hn-stepper', className)}
    >
      <div className="hn-stepper-bar">
        <div className="hn-stepper-scroll" {...area.props}>
          <ol
            ref={listRef}
            className="hn-stepper-list"
            aria-label={allTexts.name}
          >
            {steps.map(({ label, state = 'available' }, index) => {
              const status =
                state === 'available' || state === 'disabled'
                  ? ''
                  : allTexts[state]
              return (
                <li key={index} className="hn-stepper-step" data-state={state}>
                  <button
                    className="hn-stepper-button"
                    type="button"
                    aria-current={index === selected ? 'step' : undefined}
                    aria-label={[label, position(index), status]
                      .filter(Boolean)
                      .join('. ')}
                    data-state={state}
                    disabled={state === 'disabled'}
                    onClick={() => {
                      if (index !== selected) setSelected(index)
                    }}
                  >
                    <span
                      className="hn-stepper-circle"
                      data-number={index + 1}
                    />
                    {size === 'medium' && (
                      <span className="hn-stepper-label">{label}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <ScrollButtons area={area} />
      </div>
      {heading && current && (
        <div
          ref={headingRef}
          className="hn-stepper-heading"
          role="heading"
          aria-level={headingLevel}
          tabIndex={-1}
        >
          {`${position(selected)}: ${current.label}`}
        </div>
      )}
    </div>
  )
}
