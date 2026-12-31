'use client'
import { Collapsible } from '@base-ui/react/collapsible'
import '@hieno/styles/trace.css'
import '@hieno/styles/visually-hidden.css'
import '@hieno/tokens/tokens.css'
import { type ComponentProps, type ReactNode, createContext, use } from 'react'
import { type PartProps, cx } from '../shared'
import { type HnTraceTexts, useTraceTexts } from './trace-texts'

const TraceContext = createContext<Partial<HnTraceTexts> | undefined>(undefined)

export interface HnTraceProps extends Omit<
  PartProps<Collapsible.Root.Props>,
  'defaultOpen' | 'disabled' | 'onOpenChange' | 'open'
> {
  /** Whether people see the steps, when the app decides. */
  open?: boolean
  /** Whether people see the steps at first, when the app does not decide. */
  defaultOpen?: boolean
  /** Runs when people open or close it, or when the search of the browser opens it. */
  onOpenChange?: Collapsible.Root.Props['onOpenChange']
  /** Built-in texts to replace in this component. The others stay the same. */
  texts?: Partial<HnTraceTexts>
}

/**
 * What an assistant or another automatic process did, as a list of steps that people open when
 * they want to check it.
 */
export function HnTrace({ texts, className, ...props }: HnTraceProps) {
  return (
    <TraceContext value={texts}>
      <Collapsible.Root
        {...props}
        data-slot="trace"
        className={cx('hn-trace', className)}
      />
    </TraceContext>
  )
}

export type HnTraceTriggerProps = PartProps<Collapsible.Trigger.Props>

/** What happened, in a few words. People press it to see the steps. */
export function HnTraceTrigger({ className, ...props }: HnTraceTriggerProps) {
  return (
    <Collapsible.Trigger
      {...props}
      data-slot="trace-trigger"
      className={cx('hn-trace-button', className)}
    />
  )
}

export type HnTraceContentProps = ComponentProps<'div'>

/** Holds the steps, each an `HnTraceStep`. The search of the browser finds them while it is closed. */
export function HnTraceContent({
  className,
  children,
  ...props
}: HnTraceContentProps) {
  return (
    <Collapsible.Panel
      {...props}
      hiddenUntilFound
      data-slot="trace-content"
      className={cx('hn-trace-content', className)}
    >
      <div className="hn-trace-list" role="list">
        {children}
      </div>
    </Collapsible.Panel>
  )
}

/** How far a step is. */
export type HnTraceStepState = 'pending' | 'running' | 'done' | 'error'

export interface HnTraceStepProps extends ComponentProps<'div'> {
  /** What happens in the step. */
  label: ReactNode
  /** How far the step is. People see an icon, and screen readers say it. */
  state?: HnTraceStepState
  /** A short text after the label, such as how long the step took. */
  detail?: ReactNode
}

/** One step. Its children are below the label, such as what it found. */
export function HnTraceStep({
  label,
  state = 'done',
  detail,
  className,
  children,
  ...props
}: HnTraceStepProps) {
  const texts = useTraceTexts(use(TraceContext))
  return (
    <div
      {...props}
      role="listitem"
      data-slot="trace-step"
      data-state={state}
      className={cx('hn-trace-step', className)}
    >
      <span className="hn-trace-icon" aria-hidden="true" />
      <div className="hn-trace-text">
        <span className="hn-trace-label">{label}</span>{' '}
        <span
          className={cx(
            'hn-trace-state',
            state !== 'error' && 'hn-visually-hidden',
          )}
        >
          {texts[state]}
        </span>{' '}
        {detail != null && (
          <>
            <span className="hn-trace-detail">{detail}</span>{' '}
          </>
        )}
        <div className="hn-trace-result">{children}</div>
      </div>
    </div>
  )
}
